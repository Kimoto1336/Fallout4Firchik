"""Browser smoke test for the published build at desktop and mobile widths."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect
import re

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=root / "dist"))
Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/"
routes = ["home", "cheats", "map", "items", "weapons", "armor", "ammo", "collectibles",
          "companions", "builds", "settlements", "factions", "bats"]
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True)
        for width, height in [(1440, 900), (390, 844)]:
            context = browser.new_context(viewport={"width": width, "height": height},
                                          is_mobile=width < 700, has_touch=width < 700,
                                          device_scale_factor=1, accept_downloads=True)
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            context.route("**/*", lambda route: route.continue_() if route.request.url.startswith(url) else route.abort())
            for route in routes:
                page.goto(url + "?test=" + route + "#" + route)
                heading = page.locator("#app h1").first
                expect(heading).to_be_visible(timeout=15000)
                expect(page.locator("body")).to_have_attribute("data-background", route)
                expect(page.locator(f'[data-nav="{route}"]')).to_have_class(re.compile(r"\bactive\b"))
                assert page.locator(".topbar").evaluate("(e) => getComputedStyle(e).backgroundImage.includes('linear-gradient')")
                assert page.locator("body").evaluate("(e) => getComputedStyle(e).fontFamily.toLowerCase().includes('tahoma')")
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 3"), f"horizontal overflow: {route} ({width})"
                if route == "home":
                    expect(page.locator(".hero .luna-titlebar")).to_be_visible()
                    primary = page.locator(".hero-actions .button-primary")
                    assert primary.evaluate("(e) => getComputedStyle(e).backgroundImage.includes('linear-gradient')")
                    normal = primary.evaluate("(e) => getComputedStyle(e).backgroundImage")
                    if width > 700:
                        primary.hover()
                        assert primary.evaluate("(e) => getComputedStyle(e).backgroundImage") != normal
                        page.mouse.down()
                        assert "inset" in primary.evaluate("(e) => getComputedStyle(e).boxShadow")
                        page.mouse.move(1, 1)
                        page.mouse.up()
                    else:
                        page.locator("#mobile-menu-button").click()
                        expect(page.locator("#sidebar")).to_be_visible()
                        page.locator('[data-nav="items"]').click()
                        expect(page.locator("#all-search")).to_be_visible()
                        expect(page.locator("#sidebar")).to_be_hidden()
                elif route == "items":
                    search = page.locator("#all-search")
                    search.fill("00023736")
                    expect(page.locator("#all-count")).to_contain_text("1 из 1")
                    expect(page.locator("#all-results")).to_contain_text("Стимулятор")
                    assert search.evaluate("(e) => getComputedStyle(e).boxShadow.includes('inset')")
                    page.locator("#all-reset").click()
                    expect(page.locator("#all-count")).to_contain_text("2962")
                elif route == "settlements":
                    field = page.locator("#pt-set-population")
                    field.fill("23")
                    expect(page.locator("#pt-set-result")).to_contain_text("из 23 жителей")
                    page.locator("#pt-set-form button[type=reset]").click()
                    expect(field).not_to_have_value("23")
                elif route == "factions":
                    page.locator("#pt-spoilers").check()
                    expect(page.locator(".pt-ending-overview")).to_be_visible()
                    page.locator("#pt-spoilers").uncheck()
                    expect(page.locator(".pt-ending-overview")).to_have_count(0)
                elif route == "bats":
                    expect(page.locator("#pt-batch-download")).to_be_disabled()
                    page.locator("#pt-batch-search").fill("00004822")
                    page.locator("#pt-batch-qty").fill("3")
                    page.locator("#pt-batch-add").click()
                    expect(page.locator("#pt-batch-preview")).to_have_value(re.compile(r"player\.additem 00004822 3"))
                    expect(page.locator("#pt-batch-download")).to_be_enabled()
                print(f"LUNA_BROWSER_OK {width}x{height} {route}")
            assert not errors, errors
            context.close()
        browser.close()
finally:
    server.shutdown()
