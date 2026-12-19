#!/usr/bin/env python3
"""Fail on any manifest path that is not a valid, decodable local WebP."""
import json, sys
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
manifest=json.loads((ROOT/"data/image-sources.json").read_text(encoding="utf-8"))
errors=[]; valid=0; remote=0
for row in manifest.get("assets", []):
    rel=row.get("local")
    if not rel:
        if row.get("sources"): remote += 1
        continue
    if not rel.startswith("./assets/images/") or not rel.endswith(".webp"):
        errors.append(f"{row['type']}:{row['name']}: invalid path {rel}")
        continue
    path=ROOT/rel[2:]
    try:
        with Image.open(path) as im:
            im.verify()
        with Image.open(path) as im:
            im.load()
            if im.format != "WEBP" or im.width < 1 or im.height < 1:
                raise ValueError("invalid WebP dimensions or format")
        valid += 1
    except Exception as exc:
        errors.append(f"{row['type']}:{row['name']}: {exc}")
print(f"LOCAL_WEBP valid={valid} remote-fallback={remote} total={len(manifest.get('assets', []))}")
if errors:
    print("\n".join(errors[:50]), file=sys.stderr)
    sys.exit(1)
if valid == 0:
    print("No local WebP assets were imported.", file=sys.stderr)
    sys.exit(1)
