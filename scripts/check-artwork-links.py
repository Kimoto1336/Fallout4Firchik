#!/usr/bin/env python3
"""On-demand verification of remote images; never blocks the static site deployment."""
import json
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
path = ROOT / 'data/art-overrides.json'
manifest = json.loads(path.read_text(encoding='utf-8'))
rows = manifest['assets']
urls = sorted({row[key] for row in rows for key in ('display_image_url', 'display_detail_url') if row.get(key)})

def check(url):
    try:
        result = subprocess.run(['curl', '--fail', '--silent', '--show-error', '--location',
                                 '--proto', '=https', '--max-time', '20', '--max-filesize', '10000000',
                                 url], capture_output=True, check=True)
        with Image.open(BytesIO(result.stdout)) as image:
            if image.width < 30 or image.height < 25:
                raise ValueError('image too small')
            image.load()
            width,height = image.size
            box = image.convert('RGBA').getchannel('A').getbbox()
            if not box: raise ValueError('fully transparent')
            x,y,right,bottom = box
            x,y = max(0,x-2),max(0,y-2)
            right,bottom = min(width,right+2),min(height,bottom+2)
            w,h = right-x,bottom-y
            bounds = [width,height,x,y,w,h] if w/width < .88 or h/height < .88 else None
        return url, True, str(len(result.stdout)) + ' bytes', bounds
    except (OSError, ValueError, subprocess.CalledProcessError) as exc:
        return url, False, str(exc), None

with ThreadPoolExecutor(max_workers=12) as pool:
    results = list(pool.map(check, urls))
for url, ok, note, bounds in results:
    print(('OK' if ok else 'FAIL'), note, url)
failed = sum(not ok for _, ok, _, _ in results)
print(f'{len(results) - failed}/{len(results)} external images verified')
if '--update-framing' in sys.argv:
    checked = {url: bounds for url,ok,_,bounds in results if ok}
    for row in rows:
        for source, field in [('display_image_url','display_bounds'),('display_detail_url','display_detail_bounds')]:
            if row.get(source) in checked:
                bounds = checked[row[source]]
                if bounds: row[field] = bounds
                else: row.pop(field,None)
    path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
raise SystemExit(bool(failed))
