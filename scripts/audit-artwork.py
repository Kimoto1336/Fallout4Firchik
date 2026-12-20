#!/usr/bin/env python3
"""Measure actual visible content; keep transparent margins from shrinking item previews."""
import json
from collections import Counter, defaultdict
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
TYPES = ('weapons', 'armor', 'ammo')

def framing(manifest):
    result = {}
    for row in manifest['assets']:
        if row['type'] not in TYPES or not row['local'].endswith('.webp'):
            continue
        with Image.open(ROOT / row['local']) as image:
            width, height = image.size
            box = image.convert('RGBA').getchannel('A').getbbox()
        if not box:
            raise ValueError(f'Fully transparent image: {row["local"]}')
        left, top, right, bottom = box
        # Include every nontransparent pixel and a small safety margin.
        left, top = max(0,left-2), max(0,top-2)
        right, bottom = min(width,right+2), min(height,bottom+2)
        w, h = right-left, bottom-top
        if w/width < .88 or h/height < .88:
            result[row['type'],row['name']] = [width,height,left,top,w,h]
    return result

def main():
    manifest = json.loads((ROOT/'data/image-sources.json').read_text())
    overrides = json.loads((ROOT/'data/art-overrides.json').read_text())['assets']
    by_key = {(r['type'],r['name']):r for r in overrides}
    bounds = framing(manifest)
    for kind in TYPES:
        counts = Counter()
        shared = defaultdict(list)
        for row in manifest['assets']:
            if row['type'] != kind: continue
            key = (kind,row['name'])
            override = by_key.get(key,{})
            counts['total'] += 1
            counts['framed'] += key in bounds
            counts['schematic'] += row['local'].endswith('.svg') and not override.get('display_image_url')
            counts['external'] += bool(override.get('display_image_url'))
            counts['hidden_incorrect'] += bool(override.get('local_hide')) and not override.get('display_image_url')
            counts['remote_framed'] += bool(override.get('display_bounds'))
            counts['manual_focus'] += bool(override.get('local_focus') or override.get('display_focus'))
            counts['set_or_analogue'] += override.get('display_kind',override.get('local_kind')) in ('set','analogue')
            if not override.get('display_image_url') and row.get('source_used'):
                shared[row['source_used']].append(row['name'])
        counts['shared_source_groups'] = sum(len(names)>1 for names in shared.values())
        print(kind, dict(counts))
    print('ART_AUDIT_OK')
if __name__ == '__main__': main()
