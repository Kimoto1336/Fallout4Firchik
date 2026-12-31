#!/usr/bin/env python3
"""Report generated image assets not referenced by the live catalog or UI."""
from pathlib import Path
import json
import re
root=Path(__file__).resolve().parents[1]
manifest=json.loads((root/'data/image-sources.json').read_text(encoding='utf-8'))
used={x['local'].removeprefix('./') for x in manifest['assets']}
for f in (root/'assets/css').glob('*.css'):
 for path in re.findall(r"url\(['\"]?\.\./images/([^)'\"]+)",f.read_text(encoding='utf-8')):
  used.add('assets/images/'+path)
actual={str(p.relative_to(root)) for p in (root/'assets/images').rglob('*') if p.is_file()}
unused=sorted(actual-used)
print(f'UNUSED_IMAGE_AUDIT: {len(unused)} unreferenced of {len(actual)} images')
for path in unused: print(path)
# Report candidates, not automatically delete files: some may be intended
# for upcoming items or a future re-import.
