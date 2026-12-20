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
