#!/usr/bin/env python3
"""Verify all WebP manifest paths are safe and every local file is a valid WebP."""
import json, sys
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
db=json.loads((ROOT/"data/db.json").read_text(encoding="utf-8"))
manifest=json.loads((ROOT/"data/image-sources.json").read_text(encoding="utf-8"))
expected={"weapons":159,"armor":232,"ammo":36}
rows=manifest.get("assets",[])
counts={key:sum(1 for row in rows if row.get("type")==key) for key in expected}
errors=[]
if counts != expected: errors.append(f"Catalog mapping counts differ: {counts}, expected {expected}")
keys=[row.get("type","")+":"+row.get("name","") for row in rows]
if len(keys) != len(set(keys)): errors.append("Manifest has duplicate type/name keys")
for kind in expected:
    dbkeys={item["name"] for item in db[kind]}
    rowkeys={row["name"] for row in rows if row.get("type")==kind}
    if dbkeys != rowkeys:
        errors.append(f"{kind}: manifest/database name mismatch; missing={sorted(dbkeys-rowkeys)[:10]}, extra={sorted(rowkeys-dbkeys)[:10]}")
valid=0; remote=0
for row in rows:
    rel=row.get("local")
    if not rel:
        if row.get("sources"): remote+=1
        continue
    if not rel.startswith("./assets/images/") or not rel.endswith(".webp"):
        errors.append(f"{row['type']}:{row['name']}: unsafe or non-WebP path {rel}")
        continue
    path=ROOT/rel[2:]
    try:
        with Image.open(path) as image: image.verify()
        with Image.open(path) as image:
            image.load()
            if image.format!="WEBP" or image.width<1 or image.height<1: raise ValueError("invalid WebP")
        valid+=1
    except Exception as exc:
        errors.append(f"{row['type']}:{row['name']}: {exc}")
print(f"LOCAL_WEBP valid={valid}; unresolved remote={remote}; catalog coverage rows={len(rows)}")
if errors:
    print("\n".join(errors[:60]),file=sys.stderr)
    sys.exit(1)
if not valid:
    print("No local WebP files are available.",file=sys.stderr)
    sys.exit(1)
