#!/usr/bin/env python3
"""Sync downloaded collectible artwork paths into the public guide data."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GUIDE = ROOT / "data" / "guide-data.json"
MANIFEST = ROOT / "data" / "image-sources.json"

def main():
    guide = json.loads(GUIDE.read_text(encoding="utf-8"))
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    rows = {row["name"]: row for row in manifest.get("assets", []) if row.get("type") == "collectibles"}
    missing = []
    for item in guide.get("collectibles", []):
        row = rows.get(item["id"])
        if not row or not row.get("local"):
            missing.append(item["id"])
            continue
        item["imagePath"] = row["local"]
        item["imageSourcePage"] = row.get("source_page") or row.get("reference_page") or "https://fallout-wiki.com/Magazines_de_Fallout_4"
        item["imageArtworkType"] = "game_artwork" if row["local"].endswith(".webp") else "original_vector_fallback"
        item["description"] = item.get("bonus") or item.get("effect") or "Коллекционный предмет Fallout 4."
    GUIDE.write_text(json.dumps(guide, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"SYNCED_COLLECTIBLE_IMAGES={len(guide.get('collectibles', [])) - len(missing)}/{len(guide.get('collectibles', []))}")
    if missing:
        raise SystemExit("Missing collectible artwork: " + ", ".join(missing[:30]))

if __name__ == "__main__":
    main()
