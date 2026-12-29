#!/usr/bin/env python3
"""Validate the data graph and assemble static assets with a content-based version."""
import hashlib
import json
import re
import shutil
import sys
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlparse
from importlib import import_module
artwork = import_module("audit-artwork")

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'data'
DIST = ROOT / 'dist'

def read(name):
    return json.loads((DATA / name).read_text(encoding='utf-8'))

def compact(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))

def fail(message):
    raise SystemExit(message)

DISPLAY_FIELDS = ('display_image_url', 'display_detail_url', 'display_source_page',
                  'display_credit', 'display_kind', 'display_note', 'local_kind', 'local_note', 'local_bounds', 'local_hide', 'display_bounds', 'display_detail_bounds', 'local_focus', 'display_focus')

def merge_art(manifest):
    rows = {(row['type'],row['name']): row for row in manifest['assets']}
    seen = set()
    for art in read('art-overrides.json')['assets']:
        key = (art['type'], art['name'])
        if key in seen or key not in rows or key[0] not in ('weapons', 'armor', 'ammo'):
            fail(f'Unknown or duplicate artwork override: {key}')
        seen.add(key)
        if art.get('local_kind') and art['local_kind'] not in ('set', 'analogue'):
            fail(f'Invalid local artwork classification: {key}')
        if art.get('local_kind') and not art.get('local_note'):
            fail(f'Missing local artwork description: {key}')
        for field in ('local_focus', 'display_focus'):
            if field in art:
                frame = art[field]
                if not isinstance(frame,list) or len(frame)!=6 or not all(isinstance(v,int) for v in frame):
                    fail(f'Invalid manual subject frame: {key}/{field}')
                w,h,x,y,bw,bh = frame
                if min(w,h,bw,bh)<=0 or min(x,y)<0 or x+bw>w or y+bh>h:
                    fail(f'Out of bounds subject frame: {key}/{field}')
        if not art.get('display_image_url'):
            if not art.get('local_kind') and not art.get('local_hide') and not art.get('local_focus'):
                fail(f'Artwork override has no display change: {key}')
            rows[key].update({field: art[field] for field in DISPLAY_FIELDS if art.get(field)})
            continue
        if art.get('display_kind') not in ('exact', 'set', 'analogue'):
            fail(f'Invalid artwork classification: {key}')
        for field in ('display_image_url','display_source_page','display_detail_url'):
            if field == 'display_detail_url' and not art.get(field): continue
            url = urlparse(art.get(field,''))
            if url.scheme != 'https' or not url.hostname or url.username or url.password:
                fail(f'Invalid artwork URL: {key}/{field}')
        for field in ('display_bounds','display_detail_bounds'):
            if field in art:
                frame = art[field]
                if not isinstance(frame,list) or len(frame)!=6 or not all(isinstance(v,int) for v in frame):
                    fail(f'Invalid artwork framing: {key}/{field}')
                w,h,x,y,bw,bh = frame
                if min(w,h,bw,bh)<=0 or min(x,y)<0 or x+bw>w or y+bh>h:
                    fail(f'Out of bounds artwork framing: {key}/{field}')
        if not art.get('display_credit') or not art.get('display_note'):
            fail(f'Missing attribution or description: {key}')
        rows[key].update({field: art[field] for field in DISPLAY_FIELDS if art.get(field)})
    bounds = artwork.framing(manifest)
    for key, frame in bounds.items(): rows[key]['local_bounds'] = frame
    print(f'ART_OVERRIDES_OK: {len(seen)}; FRAMED: {len(bounds)}')

def summary(db, guide):
    counts = {key: len(db[key]) for key in ('weapons', 'armor', 'ammo', 'commands')}
    counts.update({key: len(guide[key]) for key in ('collectibles', 'companions')})
    counts['map'] = sum(bool(item.get('locationMap')) for key in ('weapons', 'armor') for item in db[key])
    counts['bats'] = len([p for p in (ROOT / 'downloads/console-batches').glob('*.txt') if p.name != 'README_RU.txt'])
    return {'counts': counts, 'officialDlc': db['meta']['officialDlc']}

def validate(db, guide, manifest):
    for key, source in [(k, db) for k in ('weapons','armor','ammo')] + [(k, guide) for k in ('collectibles','companions')]:
        ids = [item.get('id') for item in source[key]]
        if len(ids) != len(set(ids)) or not all(isinstance(i,str) and re.fullmatch(r'[a-z0-9][a-z0-9-]*', i) for i in ids):
            fail(f'{key}: duplicate or invalid IDs')
    ammo = {i['id'] for i in db['ammo']}
    for key, field in [('weapons','ammoLinkId'),('armor','requiresAmmoId')]:
        for item in db[key]:
            if item.get(field) and item[field] not in ammo:
                fail(f'{key}/{item["id"]}: broken {field}')
    # Every weapon must declare whether it uses reusable ammo, consumes itself,
    # or needs none. Also validate the special text-only reference table.
    extra_ammo = db.get('ammoExtras', [])
    extra_ids = [i['id'] for i in extra_ammo]
    if len(extra_ids) != len(set(extra_ids)) or ammo.intersection(extra_ids):
        fail('Duplicate ammunition reference ID')
    ammo_records = {i['id']: i for i in db['ammo'] + extra_ammo}
    for item in extra_ammo:
        if not re.fullmatch(r'[a-z0-9][a-z0-9-]*', item['id']) or not item.get('nameRu'):
            fail(f'Invalid extra ammo name/ID: {item["id"]}')
        if not re.fullmatch(r'[0-9A-F]{8}', item.get('itemId', '')) or item['itemId'] == '00000000' or item['itemId'].startswith('FF'):
            fail(f'Invalid extra ammo Form ID: {item["id"]}')
        if urlparse(item.get('sourceUrl', '')).scheme != 'https':
            fail(f'Missing ammo source: {item["id"]}')
    non_ranged = {'melee_one', 'melee_two', 'unarmed'}
    consumable = {'grenade', 'mine'}
    for weapon in db['weapons']:
        profile = weapon.get('ammoProfile', {})
        mode = profile.get('mode')
        expected = 'none' if weapon['weaponClass'] in non_ranged else 'self' if weapon['weaponClass'] in consumable else 'ammo'
        if mode != expected:
            fail(f'Weapon ammo mode mismatch: {weapon["id"]}')
        primary = profile.get('primary', [])
        alternatives = profile.get('alternatives', [])
        if mode == 'ammo' and (not primary or urlparse(profile.get('sourceUrl', '')).scheme != 'https'):
            fail(f'Missing ammo data/source: {weapon["id"]}')
        if mode != 'ammo' and (primary or alternatives or not profile.get('note')):
            fail(f'Incorrect ammo options on non-ammo weapon: {weapon["id"]}')
        seen = set()
        for option in primary + alternatives:
            aid = option['id']
            if aid in seen or aid not in ammo_records or not option.get('condition'):
                fail(f'Invalid/duplicate ammo option: {weapon["id"]}/{aid}')
            seen.add(aid)
            form_id = ammo_records[aid].get('itemId') or ''
            if not re.fullmatch(r'[0-9A-F]{8}', form_id) or form_id == '00000000' or form_id.startswith('FF'):
                fail(f'Unconfirmed ammo command: {weapon["id"]}/{aid}')
    print(f'WEAPON_AMMO_OK: {len(db["weapons"])} profiles; {len(extra_ammo)} supplemental codes')
    rows = {(row['type'],row['name']): row for row in manifest['assets']}
    for key in ('collectibles','companions'):
        for item in guide[key]:
            name = item['id'] if key == 'collectibles' else (item.get('originalName') or item['name'])
            if rows.get((key,name),{}).get('local') != item.get('imagePath') or not item.get('imagePath'):
                fail(f'{key}/{item["id"]}: guide image differs from manifest')
    for row in manifest['assets']:
        path = row.get('local','')
        if not path.startswith('./assets/images/') or not (ROOT / path).is_file() or not (ROOT / path).resolve().is_relative_to(ROOT / 'assets/images'):
            fail(f'Invalid local image path: {path}')
    batch_script = (ROOT/'assets/js/console-batches.js').read_text(encoding='utf-8')
    match = re.search(r'const groups=(\[.*?\]);', batch_script, re.S)
    groups = json.loads(match.group(1))
    names = [f['name'] for group in groups for f in group['files']]
    actual = {p.name for p in (ROOT/'downloads/console-batches').glob('*.txt') if p.name != 'README_RU.txt'}
    if set(names) != actual or len(names) != len(set(names)):
        fail('Batch renderer does not match the downloadable files')
    return rows

class LocalLinks(HTMLParser):
    def handle_starttag(self, tag, attrs):
        for name,value in attrs:
            if name in ('src','href') and value and value.startswith('./'):
                path = value.split('?',1)[0]
                if not (DIST / path).is_file(): fail(f'Missing published resource: {path}')

def main():
    db, guide, manifest = (read(name) for name in ('db.json','guide-data.json','image-sources.json'))
    validate(db,guide,manifest)
    merge_art(manifest)
    meta = 'window.F4_SITE_META = ' + compact(summary(db,guide)) + ';\n'
    if '--update-meta' in sys.argv:
        (DATA/'site-meta.js').write_text(meta,encoding='utf-8')
        return
    # The deployed summary is always derived from the current inputs.
    if DIST.exists(): shutil.rmtree(DIST)
    DIST.mkdir()
    shutil.copytree(ROOT/'assets',DIST/'assets')
    shutil.copytree(ROOT/'downloads',DIST/'downloads')
    (DIST/'data').mkdir()
    for name, value in [('db.json',db),('guide-data.json',guide),('image-sources.json',manifest),('builds.json',read('builds.json')),('settlements.json',read('settlements.json')),('factions.json',read('factions.json')),('all-items.json',read('all-items.json'))]:
        (DIST/'data'/name).write_text(compact(value),encoding='utf-8')
    for section in ('weapons','armor','ammo'):
        fields = ('type','name','local','source_page','reference_image_url','reference_source_page','reference_creator','reference_license','reference_note','source_reference_pages') + DISPLAY_FIELDS
        rows = [{key: row[key] for key in fields if row.get(key)} for row in manifest['assets'] if row['type']==section]
        (DIST/'data'/f'art-{section}.json').write_text(compact({'assets':rows}),encoding='utf-8')
    (DIST/'data'/'site-meta.js').write_text(meta,encoding='utf-8')
    for obsolete in ('card-image-fix.js','translation-refinements.js'):
        (DIST/'assets/js'/obsolete).unlink(missing_ok=True)
    html = (ROOT/'index.html').read_text(encoding='utf-8')
    digest = hashlib.sha256(html.encode())
    for path in sorted(DIST.rglob('*')):
        if path.is_file(): digest.update(str(path.relative_to(DIST)).encode()); digest.update(path.read_bytes())
    version = digest.hexdigest()[:12]
    html = html.replace('name="site-version" content="dev"',f'name="site-version" content="{version}"')
    html = re.sub(r'((?:src|href)="\./[^"?]+\.(?:css|js|svg|png))"',r'\1?v='+version+'"',html)
    (DIST/'index.html').write_text(html,encoding='utf-8')
    (DIST/'.nojekyll').touch()
    LocalLinks().feed(html)
    print(f'BUILD_OK version={version}; counts={summary(db,guide)["counts"]}')
    for path in sorted((DIST/'data').iterdir()): print(path.name,path.stat().st_size)

if __name__ == '__main__': main()
