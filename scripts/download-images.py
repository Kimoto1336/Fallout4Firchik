#!/usr/bin/env python3
"""Mirror Fallout 4 catalog artwork into optimized, local WebP files."""
from __future__ import annotations
import concurrent.futures
import json
import re
import sys
from io import BytesIO
from pathlib import Path
from threading import local

import requests
from PIL import Image, ImageFile

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "data" / "image-sources.json"
OUT = ROOT / "assets" / "images"
MAX_SIDE = 640
QUALITY = 78
WORKERS = 8
ImageFile.LOAD_TRUNCATED_IMAGES = False
thread_state = local()

def slug(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-") or "item"

def client() -> requests.Session:
    if not hasattr(thread_state, "session"):
        thread_state.session = requests.Session()
        thread_state.session.headers.update({
            "User-Agent": "Fallout4Firchik-AssetMirror/1.0 (Fallout 4 fan database)",
            "Accept": "image/avif,image/webp,image/png,image/jpeg,*/*;q=0.8"
        })
    return thread_state.session

def import_one(row: dict) -> tuple[dict, str]:
    # Preserve original local schematics; they are not remote files to re-import.
    local_path = row.get("local") or ""
    if row.get("artwork_type") == "original_vector" and local_path.endswith(".svg"):
        target_svg = ROOT / local_path[2:] if local_path.startswith("./") else None
        if target_svg and target_svg.is_file() and target_svg.stat().st_size > 80:
            return row, "cached"
        row["local"] = None
    sources = row.get("sources") or []
    # Gamer Guides terms (updated 2026-07-05) prohibit systematic downloading/republication without written permission.
    prohibited = [url for url in sources if any(domain in url.lower() for domain in ("gamerguides.com", "gamersdecide.com"))]
    if prohibited:
        preserved = [url for url in prohibited if "gamerguides.com" in url.lower()]
        row["source_reference_urls"] = sorted(set([url for url in (row.get("source_reference_urls") or []) if "gamersdecide.com" not in url.lower()] + preserved))
        sources = [url for url in sources if not any(domain in url.lower() for domain in ("gamerguides.com", "gamersdecide.com"))]
        row["sources"] = sources
        old_local = row.get("local")
        if old_local and old_local.startswith("./assets/images/"):
            (ROOT / old_local[2:]).unlink(missing_ok=True)
        row["local"] = None
        row["reuse_status"] = "reference_only_terms" if any("gamerguides.com" in url.lower() for url in prohibited) else "excluded_by_source_terms"
    if not sources:
        row["local"] = None
        return row, "no-source"
    target = OUT / row["type"] / (slug(row["name"]) + ".webp")
    target.parent.mkdir(parents=True, exist_ok=True)
    if target.exists() and target.stat().st_size > 80:
        try:
            with Image.open(target) as im:
                im.verify()
            row["local"] = "./assets/images/" + row["type"] + "/" + target.name
            return row, "cached"
        except Exception:
            target.unlink(missing_ok=True)
    last_error = None
    for url in sources[:2]:
        try:
            response = client().get(url, timeout=(4, 10), allow_redirects=True)
            response.raise_for_status()
            mime = response.headers.get("Content-Type", "").split(";")[0].lower()
            if not mime.startswith("image/"):
                raise ValueError("not an image response: " + mime)
            if len(response.content) > 15 * 1024 * 1024:
                raise ValueError("source exceeds 15 MB")
            with Image.open(BytesIO(response.content)) as original:
                original.load()
                if original.width < 48 or original.height < 48:
                    raise ValueError("source is too small")
                original.thumbnail((MAX_SIDE, MAX_SIDE), Image.Resampling.LANCZOS)
                if original.mode in ("RGBA", "LA") or (original.mode == "P" and "transparency" in original.info):
                    optimized = original.convert("RGBA")
                else:
                    optimized = original.convert("RGB")
                optimized.save(target, "WEBP", quality=QUALITY, method=6)
                width, height = optimized.size
            if target.stat().st_size < 80:
                target.unlink(missing_ok=True)
                raise ValueError("invalid encoded WebP")
            row["local"] = "./assets/images/" + row["type"] + "/" + target.name
            row["width"], row["height"] = width, height
            row["bytes"] = target.stat().st_size
            row["source_used"] = url
            row.pop("download_error", None)
            return row, "downloaded"
        except Exception as error:
            last_error = type(error).__name__ + ": " + str(error)
    row["local"] = None
    row["download_error"] = (last_error or "No usable source")[:220]
    return row, "failed"

def main() -> int:
    data = json.loads(MANIFEST.read_text(encoding="utf-8"))
    assets = data.get("assets", [])
    counts = {"downloaded": 0, "cached": 0, "failed": 0, "no-source": 0}
    with concurrent.futures.ThreadPoolExecutor(max_workers=WORKERS) as pool:
        futures = {pool.submit(import_one, row): index for index, row in enumerate(assets, 1)}
        completed = 0
        for future in concurrent.futures.as_completed(futures):
            row, state = future.result()
            counts[state] += 1
            completed += 1
            if completed % 20 == 0 or completed == len(assets):
                print(f"[{completed}/{len(assets)}] downloaded={counts['downloaded']} cached={counts['cached']} failed={counts['failed']} no-source={counts['no-source']}", flush=True)
    MANIFEST.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    total_local = sum(1 for row in assets if row.get("local"))
    total_bytes = sum((ROOT / row["local"][2:]).stat().st_size for row in assets if row.get("local"))
    print(f"WEBP_IMPORT local={total_local}/{len(assets)} downloaded={counts['downloaded']} cached={counts['cached']} failed={counts['failed']} no-source={counts['no-source']} bytes={total_bytes}", flush=True)
    return 0 if total_local else 2

if __name__ == "__main__":
    raise SystemExit(main())
