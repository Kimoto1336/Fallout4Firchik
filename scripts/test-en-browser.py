"""Language switches, localized routes, detail views, controls and saved theme."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect
import re
import shutil

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=root/"dist"))
Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/"
routes = ["home","cheats","map","items","weapons","armor","ammo","collectibles","companions","builds","settlements","factions","bats"]
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True, executable_path=None if Path(pw.chromium.executable_path).exists() else shutil.which("chromium"))
        for width,height,theme in [(1440,900,"light"),(390,844,"dark")]:
            context=browser.new_context(viewport={"width":width,"height":height},is_mobile=width<700,has_touch=width<700,device_scale_factor=1,accept_downloads=True)
            context.route("**/*",lambda route:route.continue_() if route.request.url.startswith(url) else route.abort())
            page=context.new_page()
            errors=[]
            failed=[]
            page.on("pageerror",lambda e:errors.append(str(e)))
            page.on("response",lambda r:failed.append(r.url) if r.url.startswith(url) and r.status>=400 else None)
            page.goto(url+"#items")
            expect(page.locator("#all-search")).to_be_visible(timeout=15000)
            if theme=="dark":page.locator("#theme-toggle").click()
            page.locator("#language-toggle").click()
            expect(page.locator("html")).to_have_attribute("lang","en")
            expect(page.locator("html")).to_have_attribute("data-theme",theme)
            expect(page.locator("#all-search")).to_be_visible(timeout=15000)
            assert page.url.endswith("#items")
            for route in routes:
                page.goto(url+"index.en.html?lang=en#"+route)
                heading=page.locator("#app h1").first
                expect(heading).to_be_visible(timeout=15000)
                expect(page.locator("body")).to_have_attribute("data-background",route)
                expect(page.locator("html")).to_have_attribute("lang","en")
                expect(page.locator("html")).to_have_attribute("data-theme",theme)
                expect(page.locator(f'[data-nav="{route}"]')).to_have_class(re.compile(r"\bactive\b"))
                assert not re.search(r"[А-Яа-яЁё]",heading.inner_text()),heading.inner_text()
                assert not re.search(r"[А-Яа-яЁё]",page.locator(".main-nav").inner_text())
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 3"),f"horizontal overflow: {route} ({width})"
                for control in ("#language-toggle","#theme-toggle"):
                    assert page.locator(control).evaluate("(e) => e.getBoundingClientRect().right <= innerWidth"),f"Clipped {control}"
                if route=="home":
                    expect(heading).to_contain_text("Welcome")
                    if width<700:
                        page.locator("#mobile-menu-button").click()
                        expect(page.locator("#sidebar")).to_be_visible()
                        page.locator('[data-nav="items"]').click()
                        expect(page.locator("#all-search")).to_be_visible()
                        expect(page.locator("#sidebar")).to_be_hidden()
                elif route=="items":
                    page.locator("#all-search").fill("00023736")
                    expect(page.locator("#all-results")).to_contain_text("Stimpak")
                    expect(page.locator("#all-count")).to_contain_text("1 of 1")
                    page.locator("#all-reset").click()
                elif route=="weapons":
                    page.goto(url+"index.en.html?lang=en#weapons/44-pistol")
                    expect(page.locator("#app h1")).to_contain_text(".44 Pistol")
                    expect(page.locator("#app")).to_contain_text("000CE97D")
                elif route=="settlements":
                    field=page.locator("#pt-set-population")
                    field.fill("23")
                    expect(page.locator("#pt-set-result")).to_contain_text("Construction plan")
                    expect(page.locator("#pt-set-result")).to_contain_text("of 23 settlers")
                    page.locator("#pt-set-form button[type=reset]").click()
                    expect(field).not_to_have_value("23")
                elif route=="factions":
                    expect(page.locator("#pt-spoilers")).not_to_be_checked()
                    expect(page.locator(".pt-ending-overview")).to_have_count(0)
                    page.locator("#pt-spoilers").check()
                    expect(page.locator(".pt-ending-overview")).to_be_visible()
                    page.locator("#pt-spoilers").uncheck()
                    expect(page.locator(".pt-ending-overview")).to_have_count(0)
                elif route=="bats":
                    expect(page.locator("#pt-batch-download")).to_be_disabled()
                    page.locator("#pt-batch-search").fill("00004822")
                    page.locator("#pt-batch-qty").fill("3")
                    page.locator("#pt-batch-add").click()
                    expect(page.locator("#pt-batch-preview")).to_have_value(re.compile(r"player\.additem 00004822 3"))
                    expect(page.locator("#pt-batch-download")).to_be_enabled()
                print(f"EN_BROWSER_OK {width}x{height} {theme} {route}",flush=True)
            page.reload()
            expect(page.locator("html")).to_have_attribute("lang","en")
            page.goto(url+"#home")
            expect(page.locator("html")).to_have_attribute("lang","en")
            page.locator("#language-toggle").click()
            expect(page.locator("html")).to_have_attribute("lang","ru")
            expect(page.locator("html")).to_have_attribute("data-theme",theme)
            expect(page.locator("#app h1")).to_contain_text("Добро пожаловать")
            assert not errors,errors
            assert not failed,failed
            context.close()
        browser.close()
finally:
    server.shutdown()
