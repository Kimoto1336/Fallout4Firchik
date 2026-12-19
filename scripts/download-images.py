#!/usr/bin/env python3
"""Download catalog images from data/image-sources.json and mirror them as WebP."""
from __future__ import annotations
import json, re, sys, time
from io import BytesIO
from pathlib import Path
import requests
from PIL import Image, ImageFile

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "data" / "image-sources.json"
OUT = ROOT / "assets" / "images"
MAX_SIDE = 640
MAX_TOTAL_SECONDS = 90
started_at = time.monotonic()
QUALITY = 78
ImageFile.LOAD_TRUNCATED_IMAGES = False
session = requests.Session()
session.headers.update({
    "User-Agent": "Fallout4Firchik-AssetMirror/1.0 (Fallout 4 fan database)",
    "Accept": "image/avif,image/webp,image/png,image/jpeg,*/*;q=0.8"
})

def slug(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-") or "item"

def main() -> int:
    data = json.loads(MANIFEST.read_text(encoding="utf-8"))
    ok = failed = skipped = 0
    assets = data.get("assets", [])
    for index, row in enumerate(assets, 1):
        if time.monotonic() - started_at > MAX_TOTAL_SECONDS:
            print(f'Time budget reached after {index-1}/{len(assets)} entries; remaining entries keep fallback icons.', flush=True)
            break
        sources = row.get("sources") or []
        if not sources:
            skipped += 1
            row["local"] = None
            continue
        target = OUT / row["type"] / (slug(row["name"]) + ".webp")
        target.parent.mkdir(parents=True, exist_ok=True)
        if target.exists() and target.stat().st_size > 80:
            row["local"] = "./assets/images/" + row["type"] + "/" + target.name
            ok += 1
            continue
        last_error = None
        for url in sources[:1]:
            try:
                response = session.get(url, timeout=(3, 5), allow_redirects=True)
                response.raise_for_status()
                mime = response.headers.get("Content-Type", "").split(";")[0].lower()
                if not mime.startswith("image/"):
                    raise ValueError("response is not an image: " + mime)
                if len(response.content) > 15 * 1024 * 1024:
                    raise ValueError("source exceeds 15 MB")
                with Image.open(BytesIO(response.content)) as source:
                    source.load()
                    if source.width < 48 or source.height < 48:
                        raise ValueError("source is too small")
                    source.thumbnail((MAX_SIDE, MAX_SIDE), Image.Resampling.LANCZOS)
                    if source.mode in ("RGBA", "LA") or (source.mode == "P" and "transparency" in source.info):
                        output = source.convert("RGBA")
                    else:
                        output = source.convert("RGB")
                    output.save(target, "WEBP", quality=QUALITY, method=6)
                    width, height = output.size
                if target.stat().st_size < 80:
                    target.unlink(missing_ok=True)
                    raise ValueError("encoded WebP is unexpectedly small")
                row["local"] = "./assets/images/" + row["type"] + "/" + target.name
                row["width"], row["height"] = width, height
                row["bytes"] = target.stat().st_size
                row["source_used"] = url
                row.pop("download_error", None)
                ok += 1
                last_error = None
                break
            except Exception as error:
                last_error = type(error).__name__ + ": " + str(error)
        if last_error:
            row["local"] = None
            row["download_error"] = last_error[:220]
            failed += 1
        if index % 10 == 0 or index == len(assets):
            print(f"[{index}/{len(assets)}] converted={ok} failed={failed} no-source={skipped}", flush=True)
        time.sleep(0)
    MANIFEST.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    remaining = sum(1 for row in assets if not row.get('local'))
    print(f"WEBP_IMPORT converted={ok} failed={failed} no-source={skipped} remaining-fallback={remaining}")
    return 0 if ok else 2

if __name__ == "__main__":
    raise SystemExit(main())
