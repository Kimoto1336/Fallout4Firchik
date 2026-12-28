#!/usr/bin/env python3
"""Verify catalog coverage and local WebP/SVG artwork."""
import json, sys
from pathlib import Path
from xml.etree import ElementTree as ET
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
db=json.loads((ROOT/"data/db.json").read_text(encoding="utf-8"))
guide=json.loads((ROOT/"data/guide-data.json").read_text(encoding="utf-8"))
manifest=json.loads((ROOT/"data/image-sources.json").read_text(encoding="utf-8"))
expected={kind:len(db[kind]) for kind in ("weapons","armor","ammo")}
expected.update({kind:len(guide[kind]) for kind in ("companions","collectibles")})
catalog_names={kind:{item["name"] for item in db[kind]} for kind in ("weapons","armor","ammo")}
catalog_names["companions"]={item.get("originalName") or item["name"] for item in guide.get("companions",[])}
catalog_names["collectibles"]={item["id"] for item in guide.get("collectibles",[])}
rows=manifest.get("assets",[])
counts={kind:sum(1 for row in rows if row.get("type")==kind) for kind in expected}
errors=[]
if counts != expected: errors.append(f"Catalog coverage counts differ: {counts}, expected {expected}")
keys=[row.get("type","")+":"+row.get("name","") for row in rows]
if len(keys)!=len(set(keys)): errors.append("Duplicate type/name rows in image manifest")
for kind in expected:
    db_names=catalog_names[kind]
    manifest_names={row["name"] for row in rows if row.get("type")==kind}
    if db_names!=manifest_names: errors.append(f"{kind}: missing={sorted(db_names-manifest_names)[:12]}, extra={sorted(manifest_names-db_names)[:12]}")
guide_images={item["id"]:item.get("imagePath") for item in guide.get("collectibles",[])}
manifest_collectibles={row["name"]:row.get("local") for row in rows if row.get("type")=="collectibles"}
for item_id, rel in manifest_collectibles.items():
    if guide_images.get(item_id) != rel:
        errors.append(f"collectibles:{item_id}: guide imagePath={guide_images.get(item_id)!r} differs from manifest local={rel!r}")
webp=svg=remote=0
for row in rows:
    rel=row.get("local")
    if not rel:
        if row.get("sources"): remote+=1
        errors.append(f"{row['type']}:{row['name']}: no local illustration")
        continue
    if not rel.startswith("./assets/images/"):
        errors.append(f"{row['type']}:{row['name']}: invalid local path {rel}")
        continue
    path=ROOT/rel[2:]
    try:
        if rel.endswith(".webp"):
            with Image.open(path) as im: im.verify()
            with Image.open(path) as im:
                im.load()
                if im.format!="WEBP" or im.width<1 or im.height<1: raise ValueError("invalid WebP")
            webp+=1
        elif rel.endswith(".svg"):
            root=ET.parse(path).getroot()
            if root.tag.split("}")[-1]!="svg": raise ValueError("root is not svg")
            if row.get("artwork_type")!="original_vector": raise ValueError("missing original_vector metadata")
            for element in root.iter():
                tag=element.tag.split("}")[-1].lower()
                if tag in {"script","foreignobject","iframe","object","embed"}: raise ValueError("unsafe SVG element: "+tag)
                for key,value in element.attrib.items():
                    if key.lower().endswith("href") and (value.startswith("http:") or value.startswith("https:") or value.startswith("//")): raise ValueError("external SVG reference")
            svg+=1
        else: raise ValueError("unsupported artwork format")
    except Exception as exc: errors.append(f"{row['type']}:{row['name']}: {exc}")
print(f"LOCAL_ARTWORK webp={webp}; original_svg={svg}; total={webp+svg}; source-unresolved={remote}; manifest-records={len(rows)}")
if errors:
    print(*errors[:60],sep="\n",file=sys.stderr)
    sys.exit(1)
if webp+svg != len(rows): sys.exit("Not every record has a local illustration")

# Route backgrounds are decorative, local, bounded-size WebP assets.
import re
background_css = (ROOT / 'assets/css/backgrounds.css').read_text(encoding='utf-8')
router = (ROOT / 'assets/js/app.js').read_text(encoding='utf-8')
routes = set(re.findall(r"'([a-z]+)'", re.search(r'const supported = \[(.*?)\];', router).group(1)))
backgrounds = dict(re.findall(r'body\[data-background="([a-z]+)"\]\s*\{[^}]*?url\(\x27\.\./images/backgrounds/([a-z]+\.webp)\x27\)', background_css))
if set(backgrounds) != routes or len(set(backgrounds.values())) != len(routes):
    sys.exit('Every supported route must have one unique background')
if "document.body.setAttribute('data-background', route.page)" not in router:
    sys.exit('Missing route background switching')
if 'assets/css/backgrounds.css' not in (ROOT / 'index.html').read_text(encoding='utf-8'):
    sys.exit('Background stylesheet is not linked')
total = 0
for route, filename in backgrounds.items():
    path = ROOT / 'assets/images/backgrounds' / filename
    with Image.open(path) as im:
        im.load()
        if im.format != 'WEBP' or im.width < 1000 or im.height < 500 or im.width > 1400:
            sys.exit(f'{route}: invalid background format or size')
    size = path.stat().st_size
    if size > 130 * 1024:
        sys.exit(f'{route}: background exceeds 130 KiB')
    total += size
print(f'BACKGROUNDS_OK: {len(backgrounds)} local WebP; {total} bytes total')

# Header and browser use the same original emblem; raster sizes are fallbacks.
index_html = (ROOT / 'index.html').read_text(encoding='utf-8')
if '<img class="brand-mark" src="./assets/favicon.svg"' not in index_html or '<link rel="icon" href="./assets/favicon.svg"' not in index_html:
    sys.exit('Header and favicon must use the same SVG mark')
if '<span class="brand-mark">' in index_html:
    sys.exit('Obsolete text-based brand mark')
icon = ET.parse(ROOT / 'assets/favicon.svg').getroot()
if icon.tag.split('}')[-1] != 'svg' or icon.get('viewBox') != '0 0 64 64':
    sys.exit('Invalid SVG favicon')
for filename, size in [('favicon.png', 32), ('apple-touch-icon.png', 180)]:
    with Image.open(ROOT / 'assets' / filename) as im:
        im.load()
        if im.format != 'PNG' or im.size != (size, size):
            sys.exit(f'Invalid raster icon: {filename}')
    if f'./assets/{filename}' not in index_html:
        sys.exit(f'Unlinked raster icon: {filename}')
print('FAVICON_OK: shared SVG mark, 32px favicon and 180px touch icon')
