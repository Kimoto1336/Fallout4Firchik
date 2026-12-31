#!/usr/bin/env python3
"""Generate a static English edition. UI is reviewed; catalogue prose uses cached translation.

Translation never runs in the browser. IDs, numeric fields, commands, URLs,
resource paths, route slugs and the original Russian data remain unchanged.
"""
import argparse
import hashlib
import json
import re
import subprocess
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / 'dist'
UI_PATH = ROOT / 'data/locales/en-ui.json'
CACHE = ROOT / '.i18n-cache/en-data.json'
MODEL = 'Helsinki-NLP/opus-mt-ru-en'
CYR = re.compile(r'[А-Яа-яЁё]')
SPLIT = re.compile(r'([<>"\'\x60{}\\\r\n]+)')
NUM = re.compile(r'(?<![A-Za-z0-9])(?:[0-9A-F]{8}|\d+(?:[.,]\d+)?%?)(?![A-Za-z0-9])')
URL = re.compile(r'^(?:https?://|\./assets/|#)')
COMMAND = re.compile(r'^(?:player\.|help |bat |setstage |setav |modav |set )', re.I)
FILES = ['db.json','guide-data.json','builds.json','factions.json','settlements.json','image-sources.json',
         'art-weapons.json','art-armor.json','art-ammo.json']
UI = json.loads(UI_PATH.read_text(encoding='utf-8'))
dictionary = dict(UI)
if CACHE.exists():
    dictionary.update(json.loads(CACHE.read_text(encoding='utf-8')))
# Versioned translations take precedence over transient model cache.
for path in sorted((ROOT/'data/locales').glob('en-data-*.json')):
    dictionary.update(json.loads(path.read_text(encoding='utf-8')))
review = ROOT/'data/locales/en-review.json'
if review.exists(): dictionary.update(json.loads(review.read_text(encoding='utf-8')))
dictionary.update(UI)
pending = set()
fallbacks = set()
english_index = json.loads((DIST / 'data/all-items.json').read_text(encoding='utf-8'))['records']
names_by_id = {code: name for cat,name,code,source in english_index if code and cat in ('bobblehead','magazine','note and holodisk')}
DB = json.loads((DIST/'data/db.json').read_text(encoding='utf-8'))
weapons_by_id = {item['id']:item['name'] for section in ('weapons','armor','ammo') for item in DB[section]}

def load(path):
    return json.loads(path.read_text(encoding='utf-8'))

def write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(',',':'))+'\n', encoding='utf-8')

def canonical(text):
    # Explicit, deterministic translation of safety-critical console explanations.
    match = re.fullmatch(r'Стандартный Form ID для чистой установки со всеми официальными DLC: ([0-9A-F]{8})\. Если установлен Creation Club или моды, меняющие порядок плагинов, проверь точный код в игре: (help ".*" 4)\.',text)
    if match:
        return f'Standard Form ID for a clean installation with all official DLC: {match[1]}. If Creation Club or mods change your plugin order, verify the exact code in your game: {match[2]}.'
    match = re.fullmatch(r'Код использует диапазон FE лёгкого плагина и зависит от конкретного Creation Club / ESL-модуля\. Найди точный ID в игре: (help ".*" 4)\.',text)
    if match:
        return f'This code uses the FE light-plugin range and depends on the specific Creation Club / ESL module. Find the exact ID in your game: {match[1]}.'
    if COMMAND.match(text):
        return text.replace('[количество]','[quantity]').replace('[уровень]','[level]').replace('[значение]','[value]').replace('[очки]','[points]').replace('[параметр]','[stat]').replace('[число]','[number]').replace('[название предмета]','[item name]')
    return None

def translate(text, collecting=False):
    if not CYR.search(text) or URL.match(text): return text
    if text in dictionary:
        result=dictionary[text]
        if CYR.search(result) and not collecting: fallbacks.add(text)
        return result
    fixed = canonical(text)
    if fixed is not None and not CYR.search(fixed): return fixed
    if collecting:
        pending.add(text)
        return text
    if text not in dictionary:
        fallbacks.add(text)
        return text
    return dictionary[text]

def tree(value, collecting=False):
    if isinstance(value, dict):
        return {translate(k,collecting):tree(v,collecting) for k,v in value.items()}
    if isinstance(value,list): return [tree(v,collecting) for v in value]
    if isinstance(value,str): return translate(value,collecting)
    return value

def english_original(value):
    return isinstance(value,str) and value and not CYR.search(value)

def prepare(name, data):
    # Prefer identifiers and original game names over re-translating them.
    if name=='db.json':
        for section in ('weapons','armor','ammo','ammoExtras'):
            for item in data.get(section,[]):
                if 'nameRu' in item: item['nameRu']=item['name']
                if 'questNameRu' in item:
                    quest=item.get('questNameOriginal') or item.get('questName')
                    if english_original(quest): item['questNameRu']=quest
    elif name=='guide-data.json':
        for item in data['companions']:
            if english_original(item.get('originalName')): item['name']=item['originalName']
        for item in data['collectibles']:
            original=item.get('originalName')
            canonical_name=names_by_id.get(item.get('itemId'))
            if canonical_name:
                item['name']=canonical_name
                item['originalName']=canonical_name
            elif english_original(original):
                item['name']=original
    elif name=='factions.json':
        for faction in data['factions']:
            faction['name']=faction['english']
            for quest in faction['quests']:
                quest['name']=quest['english']
    elif name=='builds.json':
        for build in data['builds']:
            for perk in build['perks']:
                match=re.search(r'\(([A-Za-z][^()]*)\)$',perk[0])
                if match: perk[0]=match[1]
            for gear in build['gear']:
                if gear[1] in weapons_by_id: gear[2]=weapons_by_id[gear[1]]
    return data

def markup(text, collecting=False):
    parts=SPLIT.split(text)
    for i,part in enumerate(parts):
        key=part.strip()
        if not CYR.search(key): continue
        if key not in UI:
            raise SystemExit(f'Missing reviewed UI translation: {key}')
        parts[i]=part[:len(part)-len(part.lstrip())]+UI[key]+part[len(part.rstrip()):]
    return ''.join(parts)

def machine_translate(tasks):
    """Translate only previously unseen prose, in small batches on CPU.

    The model is public and downloaded only in CI when the translation
    cache has gaps. Ordinal, quantity and ID tokens are never modified.
    """
    import torch
    from transformers import MarianMTModel, MarianTokenizer
    torch.set_num_threads(2)
    tokenizer = MarianTokenizer.from_pretrained(MODEL)
    model = MarianMTModel.from_pretrained(MODEL)
    model.eval()
    def batches(values):
        result={}
        for i in range(0,len(values),24):
            group=values[i:i+24]
            encoded=tokenizer(group,return_tensors='pt',padding=True,truncation=True,max_length=512)
            with torch.inference_mode():
                outputs=model.generate(**encoded,num_beams=1,max_new_tokens=256)
            for original,translated in zip(group,tokenizer.batch_decode(outputs,skip_special_tokens=True)):
                result[original]=translated.strip()
            if i%120==0: print(f'TRANSLATE {i+len(group)}/{len(values)}',flush=True)
        return result
    tasks=sorted(tasks,key=len)
    translated=batches(tasks)
    # A model occasionally changes a digit or Form ID. Translate prose
    # fragments around such tokens instead, leaving the original tokens exact.
    retry={}
    for text,result in translated.items():
        if Counter(NUM.findall(text))!=Counter(NUM.findall(result)):
            retry[text]=NUM.split(text)
    pieces=sorted({piece.strip() for parts in retry.values() for piece in parts if CYR.search(piece)},key=len)
    split_translation=batches(pieces) if pieces else {}
    for text in retry:
        parts=re.split(r'('+NUM.pattern+r')',text)
        translated[text]=''.join(part[:len(part)-len(part.lstrip())]+split_translation.get(part.strip(),part.strip())+part[len(part.rstrip()):] if CYR.search(part) else part for part in parts)
    for text,result in translated.items():
        if not result or Counter(NUM.findall(text))!=Counter(NUM.findall(result)):
            # Do not publish a machine-translated statement with changed game data.
            fallbacks.add(text)
            dictionary[text]=text
        else: dictionary[text]=result
    write(CACHE,{key:value for key,value in dictionary.items() if key not in UI})

def check_invariants(a, b, where=''):
    """All structural values, identifiers, links and resource paths stay unchanged."""
    if isinstance(a, dict):
        if where.endswith('/cost'):
            if sorted(a.values()) != sorted(b.values()): raise ValueError(f'Changed material costs: {where}')
            return
        if a.keys()!=b.keys(): raise ValueError(f'Changed schema: {where}')
        for k,v in a.items():check_invariants(v,b[k],where+'/'+k)
    elif isinstance(a,list):
        if len(a)!=len(b):raise ValueError(f'Changed list length: {where}')
        for i,(v,w) in enumerate(zip(a,b)):check_invariants(v,w,where+'/'+str(i))
    elif not isinstance(a,str) or where.endswith(('/id','/itemId','/sourceUrl','/source','/imagePath','/url','/ammoLinkId','/requiresAmmoId')) or URL.match(a):
        if a!=b:raise ValueError(f'Changed identifier or resource: {where}')

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--translate',action='store_true',help='fill missing data translations using the local CPU model')
    parser.add_argument('--preview',action='store_true',help='allow Russian prose in local preview; never used in deployment')
    parser.add_argument('--needs-model',action='store_true',help='print yes if uncached translations exist')
    args=parser.parse_args()
    data={name:prepare(name,load(DIST/'data'/name)) for name in FILES}
    for value in data.values():tree(value,True)
    if args.needs_model:
        print('yes' if pending else 'no');return
    if pending and args.translate:machine_translate(pending)
    elif pending and not args.preview:
        raise SystemExit(f'Missing {len(pending)} data translations. Use --translate or restore the CI cache.')
    # The reviewed UI dictionary has no runtime dependence on the model.
    dictionary_path=DIST/'data/en/dictionary.json'
    write(dictionary_path,dictionary)
    subprocess.run(['node','--expose-internals',str(ROOT/'scripts/localize-js.cjs'),'render',str(DIST),str(dictionary_path)],check=True)
    dictionary_path.unlink()
    for name,value in data.items():
        localized=tree(value)
        check_invariants(value,localized,name)
        write(DIST/'data/en'/name,localized)
    meta=(DIST/'data/site-meta.js').read_text(encoding='utf-8')
    (DIST/'data/en/site-meta.js').write_text(meta,encoding='utf-8')
    for js in (DIST/'assets/js/en').glob('*.js'):
        text=js.read_text(encoding='utf-8').replace('./assets/maps/wasteland-regions.svg','./assets/maps/wasteland-regions.en.svg')
        js.write_text(text,encoding='utf-8')
        subprocess.run(['node','--check',str(js)],check=True)
    map_path=DIST/'assets/maps/wasteland-regions.svg'
    map_path.with_name('wasteland-regions.en.svg').write_text(markup(map_path.read_text(encoding='utf-8')),encoding='utf-8')
    html=markup((DIST/'index.html').read_text(encoding='utf-8'))
    html=html.replace('<html lang="ru">','<html lang="en">')
    html=html.replace('aria-label="Switch to English" title="Switch to English" lang="en">EN','aria-label="Switch to Russian" title="Switch to Russian" lang="ru">RU')
    html=re.sub(r'(?<=src=")\./assets/js/(?!ui-language\.js)', './assets/js/en/',html)
    html=html.replace('./data/site-meta.js','./data/en/site-meta.js')
    html=html.replace('<div id="sources-list"', '<p class="sources-caveat">English descriptions include machine translation. For precise game terminology, check the linked reference or Russian edition.</p><div id="sources-list"',1)
    # Version localized assets independently so a changed translation cannot
    # leave cached English files while the Russian edition is unchanged.
    dig=hashlib.sha256(html.encode())
    for directory in (DIST/'assets/js/en',DIST/'data/en'):
        for p in sorted(directory.glob('*')):
            dig.update(p.name.encode());dig.update(p.read_bytes())
    version=dig.hexdigest()[:12]
    html=re.sub(r'(name="site-version" content=")[^"]+',r'\g<1>'+version,html)
    html=re.sub(r'\?v=[a-f0-9]{12}', '?v='+version,html)
    (DIST/'index.en.html').write_text(html,encoding='utf-8')
    print(f'ENGLISH_BUILD_OK UI={len(UI)} data_cache={len(dictionary)-len(UI)} untranslated={len(fallbacks)} version={version}')
    if fallbacks and not args.preview:
        # Keep the original text if an unsafe numeric translation was detected.
        raise SystemExit(f'English translation review needed: {len(fallbacks)} original text entries retained to preserve game data.')
    if args.preview: print('LOCAL PREVIEW ONLY: untranslated catalogue data is possible.')

if __name__=='__main__':main()
