#!/usr/bin/env python3
"""On-demand verification of remote images; never blocks the static site deployment."""
import json
import subprocess
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
rows = json.loads((ROOT / 'data/art-overrides.json').read_text(encoding='utf-8'))['assets']
urls = sorted({row[key] for row in rows for key in ('display_image_url', 'display_detail_url') if row.get(key)})

def check(url):
    try:
        result = subprocess.run(['curl', '--fail', '--silent', '--show-error', '--location',
                                 '--proto', '=https', '--max-time', '20', '--max-filesize', '10000000',
                                 url], capture_output=True, check=True)
        with Image.open(BytesIO(result.stdout)) as image:
            if image.width < 30 or image.height < 25:
                raise ValueError('image too small')
            image.verify()
        return url, True, str(len(result.stdout)) + ' bytes'
    except (OSError, ValueError, subprocess.CalledProcessError) as exc:
        return url, False, str(exc)

with ThreadPoolExecutor(max_workers=8) as pool:
    results = list(pool.map(check, urls))
for url, ok, note in results:
    print(('OK' if ok else 'FAIL'), note, url)
failed = sum(not ok for _, ok, _ in results)
print(f'{len(results) - failed}/{len(results)} external images verified')
raise SystemExit(bool(failed))
