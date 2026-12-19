#!/usr/bin/env python3
"""Verify the image manifest exactly matches the catalog and every local path is a valid WebP."""
import json, sys
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
db=json.loads((ROOT/"data/db.json").read_text(encoding="utf-8"))
manifest=json.loads((ROOT/"data/image-sources.json").read_text(encoding="utf-8"))
expected={"weapons":159,"armor":232,"ammo":36}
rows=manifest.get("assets",[])
counts={kind:sum(1 for row in rows if row.get("type")==kind) for kind in expected}
errors=[]
if counts != expected: errors.append(f"Catalog coverage counts differ: {counts}, expected {expected}")
keys=[row.get("type","")+":"+row.get("name","") for row in rows]
if len(keys)!=len(set(keys)): errors.append("Duplicate type/name rows in image manifest")
for kind in expected:
    db_names={item["name"] for item in db[kind]}
    manifest_names={row["name"] for row in rows if row.get("type")==kind}
    if db_names!=manifest_names:
        errors.append(f"{kind}: missing={sorted(db_names-manifest_names)[:12]}, extra={sorted(manifest_names-db_names)[:12]}")
valid=remote=0
for row in rows:
    rel=row.get("local")
    if not rel:
        if row.get("sources"): remote+=1
        continue
    if not rel.startswith("./assets/images/") or not rel.endswith(".webp"):
        errors.append(f"{row['type']}:{row['name']}: invalid path {rel}")
        continue
    path=ROOT/rel[2:]
    try:
        with Image.open(path) as image: image.verify()
        with Image.open(path) as image:
            image.load()
            if image.format!="WEBP" or image.width<1 or image.height<1: raise ValueError("invalid WebP image")
        valid+=1
    except Exception as exc:
        errors.append(f"{row['type']}:{row['name']}: {exc}")
print(f"LOCAL_WEBP valid={valid}; source-unresolved={remote}; manifest-records={len(rows)}")
if errors:
    print("\n".join(errors[:60]),file=sys.stderr)
    sys.exit(1)
if valid==0:
    print("No local WebP files are available.",file=sys.stderr)
    sys.exit(1)
