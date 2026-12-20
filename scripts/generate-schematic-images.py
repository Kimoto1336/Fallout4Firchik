#!/usr/bin/env python3
"""Generate original, clearly labelled schematic SVG illustrations for missing catalog records."""
from __future__ import annotations
import json, re, unicodedata
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
MANIFEST=ROOT/"data"/"image-sources.json"
OUT=ROOT/"assets"/"images"

def slug(value):
    value=unicodedata.normalize("NFKD",value)
    value="".join(ch for ch in value if not unicodedata.combining(ch))
    return re.sub(r"[^a-z0-9]+","-",value.lower()).strip("-") or "item"

def kind_for(row):
    n=row["name"].lower(); t=row["type"]
    if t=="collectibles":
        if n.startswith("bobble-"): return "vault-boy"
        if n=="holotape-red-menace": return "holotape"
        if n=="mag-098": return "book"
        return "magazine"
    if t=="weapons":
        if n=="hub's alien blaster": return "alien"
        if n=="thirst zapper": return "water"
        if "rifle" in n or n in {"december's child","reba"}: return "rifle"
        if n=="justice": return "shotgun"
        if n in {"flamer","sergeant ash"}: return "flamer"
        if "harpoon" in n: return "harpoon"
        if n in {"partystarter","death from above"}: return "launcher"
        if n=="broadsider": return "cannon"
        if n=="aeternus": return "gatling"
        if "grenade" in n: return "grenade"
        if n in {"reckoning","the harvester"}: return "ripper"
        if n=="shishkebab": return "sword"
        if n=="swatter": return "bat"
        return "pistol"
    if t=="armor":
        if "yao-guai" in n: return "necklace"
        if "pip-boy" in n: return "glove"
        if "bandage" in n: return "bandage"
        if "t-51" in n or "x-01" in n:
            if "helm" in n: return "power-helmet"
            if "chest" in n or "torso" in n: return "power-chest"
            if "arm" in n: return "power-arm"
            if "leg" in n: return "power-leg"
        if n in {"acadia's shield","atom's bulwark"}: return "marine-chest"
        if "robes" in n: return "robes"
        if "baseball cap" in n: return "cap"
        if "dress" in n: return "dress"
        if "pajamas" in n: return "pajamas"
        if "shirt and jeans" in n: return "shirt-jeans"
        if "uniform" in n: return "uniform"
        if "rags" in n: return "rags"
        return "clothing"
    if "40mm" in n or "grenade" in n: return "grenade"
    if ".45-70" in n: return "cartridge"
    if "gamma" in n: return "gamma"
    if n=="junk": return "scrap"
    if "syringer" in n: return "syringe"
    if n=="harpoon": return "harpoon-ammo"
    if "bowling" in n: return "bowling"
    if "paintball" in n: return "paintball"
    return "cartridge"

def art(k,row):
    x01="x-01" in row["name"].lower()
    main='<g class="main">'
    accent='<g class="accent">'
    m={
    "magazine":'<path d="M26 12h61v92H26zM35 22h43v51H35zM35 82h43M43 32h27M43 43h27M43 54h18M43 91h27"/><path d="M20 18v88h61"/>',
    "book":'<path d="M18 20q18-8 46 3 24-11 46-3v82q-22-9-46 2-28-11-46-2zM64 23v80M28 34q15-5 27 2M28 47q15-5 27 2M100 34q-15-5-27 2M100 47q-15-5-27 2"/>',
    "holotape":'<rect x="14" y="22" width="100" height="74" rx="8"/><rect x="24" y="32" width="80" height="34" rx="3"/><circle cx="43" cy="79" r="7"/><circle cx="85" cy="79" r="7"/><path d="M52 79h24M42 16h44"/>',
    "vault-boy":'<circle cx="64" cy="34" r="22"/><path d="M44 28q4-23 20-17 17-7 21 17M56 34h4m12 0h4M57 46q7 8 14 0M45 58l-15 19 12 8 22-17 22 17 12-8-15-19M50 63l-8 38h44l-8-38M55 101l-5 14h-9m27-14 5 14h9"/>',
    "pistol":'<path d="M19 46h75l11 8-7 10H67l-5 10H44l-4-12H19zM47 62l-7 31h19l8-31M66 72q13-2 14 8v5M23 42h65"/>',
    "alien":'<path d="M20 54q6-15 23-15h26q16 0 19 15l15 8-10 9H70l-7 13H43l4-14H26zM46 69l-6 25h21l8-25"/><circle cx="68" cy="53" r="11"/>',
    "water":'<path d="M22 50h62l14 8-8 10H63l-6 12H39l3-18H22zM44 65l-4 28h19l7-28M70 44v-9h22v9"/>',
    "rifle":'<path d="M8 50h84l24-6v13l-24-2H8zM20 58l-8 13 28 8 10-16M48 48V37h26v11M56 36v-6h12v6M80 52v-8h10v8"/>',
    "shotgun":'<path d="M9 45h91l20 5-2 14-19-5H9zM23 58l-12 13 29 9 12-17M48 45v-9h32v9M65 61l-2 15h14l4-15"/>',
    "flamer":'<path d="M13 52h73l24 8-9 12H70l-8 9H44l3-16H13zM35 24h26v32H35zM40 24v-7h16v7M44 83l-3 13h19l7-13"/>',
    "harpoon":'<path d="M8 55h98l14-5v10l-14 3H8zM19 61L10 77l27 9 10-20M50 51V39h25v12"/><circle cx="85" cy="46" r="12"/>',
    "launcher":'<rect x="14" y="37" width="90" height="26" rx="12"/><path d="M104 40l17 10-17 10M23 63l-10 18 26 7 12-24M60 63l-4 18h18l7-18M24 37v-8h57v8"/>',
    "cannon":'<path d="M22 38h80l14 12-7 15H22zM41 65l-9 28h52l-9-28M23 84h73M55 38V27h30v11"/><ellipse cx="105" cy="51" rx="11" ry="12"/>',
    "gatling":'<path d="M23 49h78v25H23zM101 48l17-8v43l-17-8M38 74l-4 20h19l6-20M69 74l-1 20h18l4-20M27 49V32h61v17"/>',
    "grenade":'<path d="M39 33h50l11 16-7 57H35l-7-57zM51 33V20h26v13M64 20V11h16M36 57h57M45 79h37"/>',
    "ripper":'<path d="M13 47h83l17 10-17 12H13zM24 47V31h35v16M34 69l-6 26h22l8-26M89 69l-1 19h16l5-19"/><circle cx="76" cy="59" r="17"/>',
    "sword":'<path d="M31 89 87 24 74 82 41 98zM39 84l-13-12-9 8 18 18M33 91l-12 9M46 82l20 17-8 8-20-19"/>',
    "bat":'<path d="M27 100 18 91 89 19q5-5 11 1l8 8q5 6-1 11L36 109zM25 91l12 12M84 26l18 18"/>',
    "power-helmet":('<path d="M30 47l5-22 20-12 27 5 13 23-5 29-20 22H41L24 72zM26 54h78l-8 24H35zM42 90h36"/>' if x01 else '<path d="M28 43l8-21 28-9 26 18 9 34-19 27H43L23 70zM26 54h78l-8 24H35zM42 90h36"/>'),
    "power-chest":('<path d="M25 31l24-15h31l24 18-8 61-32 18-32-18zM29 34l35 16 35-16M38 94l26-12 26 12M64 50v32"/>' if x01 else '<path d="M28 28l36-16 36 16-7 70-29 18-29-18zM29 34l35 16 35-16M38 94l26-12 26 12M64 50v32"/>'),
    "power-arm":'<path d="M37 15l30 4 12 28-9 20-4 38H38l-9-42 8-17zM34 31l36 9M30 58l43 5M38 88h34"/>',
    "power-leg":'<path d="M39 12h43l-5 30-9 18 2 35 18 13v10H29v-11l14-12 1-35-10-19zM36 44h47M43 62h34M42 91h39M30 112h70"/>',
    "marine-chest":'<path d="M25 29l39-17 39 17-8 69-31 16-31-16zM25 36l39 19 39-19M36 93l28-13 28 13M64 55v25"/>',
    "necklace":'<path d="M25 20q3 65 39 69 36-4 39-69"/><circle cx="64" cy="88" r="13"/><path d="M64 76v-8M57 88q7-14 14 0l-7 11"/>',
    "glove":'<path d="M37 104 25 75l4-35q1-8 8-5l5 22 1-38q0-8 8-8 7 0 7 8v31l3-34q1-8 8-7 7 1 6 9l-2 33 6-25q2-8 9-5 6 2 4 10l-6 36-7 32zM32 76l28 10 26-9"/>',
    "bandage":'<path d="M20 53 68 18q11-8 20 3l21 29q7 10-4 18L57 103q-11 8-20-3L16 71q-7-10 4-18zM30 77l59-44M39 90l59-44"/>',
    "robes":'<path d="M45 14h38l14 17-9 20 19 61H21l19-61-9-20zM45 14q-1 24 19 28 20-4 19-28M64 42v70"/>',
    "cap":'<path d="M25 72q-2-39 39-48 39 7 40 44l-34 6zM20 72q36-13 98 0-8 16-47 15-40 0-51-15zM61 26v35"/>',
    "dress":'<path d="M49 15h30l9 27-12 13 25 52H27l25-52-12-13zM52 15q0 17 12 22 12-5 12-22M64 37v28"/>',
    "pajamas":'<path d="M43 15h42l10 22-12 11 8 61H60l-3-40-4 40H27l8-61-12-11 10-22zM43 15q21 17 42 0M64 33v32"/>',
    "shirt-jeans":'<path d="M20 29l25-13 19 14 19-14 25 13-13 33-15-6v47H43V56l-15 6zM64 30v62M43 63h42"/>',
    "uniform":'<path d="M31 25l24-11h18l24 11 12 35-21 8-5-17v56H45V51l-5 17-21-8zM55 14v39h18V14M45 55h38M64 53v58"/>',
    "rags":'<path d="M31 28l22-13 11 14 12-14 22 13 9 35-19 8-6-14-3 51H43l-3-51-8 14-19-8zM43 57l-8 18 11 4-3 15M82 59l8 15-10 7 5 13"/>',
    "clothing":'<path d="M30 27l24-13 10 12 10-12 24 13 14 37-20 8-8-18v57H44V54l-8 18-20-8zM54 14q10 17 20 0M64 27v84"/>',
    "cartridge":'<path d="M44 18h40l-4 20-2 61-9 14H59l-9-14-2-61zM48 38h32M50 92h28"/>',
    "gamma":'<path d="M46 18h36l8 18v64l-9 12H47l-9-12V36zM38 47h52M43 88h43"/>',
    "scrap":'<path d="M23 33l27-15 12 20-14 18-22-4zM72 21l31 9-6 24-26 2zM30 74l20-15 22 13-9 29-29 1zM80 69l24-3 8 29-23 10-16-17z"/>',
    "syringe":'<path d="M25 88l52-52 18 18-52 52zM70 27l13-13 31 31-13 13M25 88l-10 25 25-10M45 67l18 18M55 57l18 18"/>',
    "harpoon-ammo":'<path d="M64 12v89M64 12l-20 23 20-6 20 6zM64 101l-11 15M64 101l11 15M64 34l-13 13M64 34l13 13"/>',
    "bowling":'<circle cx="64" cy="65" r="43"/>',
    "paintball":'<circle cx="64" cy="64" r="35" fill="#d9bf65" fill-opacity=".18"/><path d="M64 20q32 0 43 30M95 83q-31 30-59 8"/>'
    }
    accents={
    "alien":'<circle cx="68" cy="53" r="4" class="solid"/><path d="M95 37l7 7-7 7"/>',
    "water":'<path d="M93 36q11-8 18 0M99 27q7-6 13 0"/>',
    "rifle":'<path d="M26 44h42M32 39v10M42 39v10M80 52v-8"/>',
    "flamer":'<path d="M102 33q-8 10 0 17 10-8 0-17zM37 34h22M37 44h22"/>',
    "harpoon":'<path d="M8 42l16-10 12 10M87 64q16 7 23-2"/>',
    "launcher":'<path d="M25 50h63M93 43v14M38 29v-8h29v8"/>',
    "cannon":'<circle cx="31" cy="24" r="8"/><path d="M31 16v16M23 24h16"/>',
    "gatling":'<circle cx="61" cy="60" r="8"/><circle cx="61" cy="60" r="3" class="solid"/>',
    "grenade":'<circle cx="64" cy="72" r="12"/><path d="M64 60v24M52 72h24"/>',
    "ripper":'<circle cx="76" cy="59" r="7"/><path d="M67 39l5-7 5 8 8-3-1 9 8 4"/>',
    "sword":'<path d="M77 27q-9-17 4-25 1 14 12 14-1 13-16 20"/>',
    "bat":'<path d="M31 82l15 15M40 73l15 15M49 64l15 15"/>',
    "power-helmet":'<rect x="45" y="58" width="38" height="14" rx="6"/><path d="M55 58v14M73 58v14"/>',
    "power-chest":'<circle cx="64" cy="65" r="13"/><path d="M64 53v24M52 65h24"/>',
    "power-arm":'<circle cx="53" cy="60" r="7"/><path d="M48 80h20"/>',
    "power-leg":'<circle cx="61" cy="56" r="8"/><path d="M45 98h34"/>',
    "marine-chest":'<path d="M64 39l7 14 15 2-11 10 3 15-14-7-14 7 3-15-11-10 15-2z"/>',
    "necklace":'<circle cx="25" cy="20" r="4"/><circle cx="103" cy="20" r="4"/>',
    "glove":'<rect x="35" y="20" width="49" height="18" rx="5"/><circle cx="60" cy="29" r="5"/>',
    "bandage":'<path d="M57 47h14v14H57zM64 40v28M50 54h28"/>',
    "robes":'<circle cx="64" cy="76" r="12"/><path d="M64 64v24M52 76h24"/>',
    "cap":'<path d="M49 48h30"/>',
    "dress":'<path d="M48 57h32"/>',
    "pajamas":'<circle cx="64" cy="42" r="4"/>',
    "shirt-jeans":'<path d="M46 17l18 16 18-16"/>',
    "uniform":'<path d="M52 31h24M52 40h24"/>',
    "rags":'<path d="M51 37l8 8-7 8M76 36l-7 9 8 8"/>',
    "clothing":'<path d="M45 62h38"/>',
    "gamma":'<circle cx="64" cy="65" r="17"/><path d="M64 48v34M47 65h34M52 53l24 24M76 53L52 77"/>',
    "syringe":'<path d="M23 94l11 11M92 16l20 20"/>',
    "harpoon-ammo":'<path d="M42 54h44"/>',
    "bowling":'<circle cx="52" cy="45" r="5"/><circle cx="77" cy="44" r="5"/><circle cx="67" cy="63" r="5"/>'
    }
    if k=="vault-boy":
        return '<circle cx="64" cy="34" r="22" fill="#e7c28d" stroke="#d4b36b" stroke-width="3"/><path d="M43 28q4-23 21-17 17-7 21 17" fill="#e1b94f" stroke="#d4b36b" stroke-width="3"/><circle cx="56" cy="35" r="2.5" fill="#17211c"/><circle cx="72" cy="35" r="2.5" fill="#17211c"/><path d="M56 46q8 8 16 0M45 61l-15 20 12 8 22-17 22 17 12-8-15-20M50 65l-8 36h44l-8-36M55 101l-5 14h-9m27-14 5 14h9" fill="none" stroke="#d4b36b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M49 65h30" stroke="#85bba5" stroke-width="4"/>'
    if k=="paintball":
        n=row["name"].lower()
        color=next((v for key,v in {"blue":"#5ca7d4","green":"#86bf79","red":"#d66c63","orange":"#dc9658","glow":"#b8e08e","white":"#e1e1d4","yellow":"#d9bf65"}.items() if key in n),"#d9bf65")
        return f'<g class="main"><circle cx="64" cy="64" r="35" fill="{color}" fill-opacity=".18"/><path d="M64 20q32 0 43 30M95 83q-31 30-59 8"/></g><g fill="{color}" stroke="{color}"><circle cx="37" cy="32" r="7"/><circle cx="96" cy="37" r="5"/><circle cx="87" cy="98" r="6"/><circle cx="27" cy="79" r="4"/></g><g class="accent"><path d="M48 64h32M64 48v32"/></g>'
    return main+ m.get(k,m["pistol"]) + '</g>' + accent + accents.get(k,'<circle cx="64" cy="64" r="8"/>') + '</g>'

def render(row,index):
    name=(row["name"].replace("&","&amp;").replace("<","&lt;").replace(">","&gt;").replace('"',"&quot;"))
    body=art(kind_for(row),row)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" role="img" aria-labelledby="title desc">
<title id="title">{name}</title>
<desc id="desc">Original schematic vector illustration for Fallout4Firchik; not a game screenshot or official artwork.</desc>
<style>.main{{fill:none;stroke:#d4b36b;stroke-width:4;stroke-linecap:round;stroke-linejoin:round}}.accent{{fill:none;stroke:#85bba5;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}}.solid{{fill:#85bba5;stroke:#85bba5}}</style>
<circle cx="64" cy="64" r="57" fill="none" stroke="#53685d" stroke-width="1.5" stroke-dasharray="3 7" opacity=".55"/>
<path d="M64 4v8M64 116v8M4 64h8M116 64h8" stroke="#53685d" stroke-width="2" opacity=".7"/>
{body}</svg>'''

def main():
    data=json.loads(MANIFEST.read_text(encoding="utf-8"))
    rows=data.get("assets",[])
    generated=0
    for index,row in enumerate(rows):
        if row.get("local"): continue
        if row.get("type") not in {"weapons","armor","ammo","collectibles"}: continue
        target=OUT/row["type"]/(slug(row["name"])+"-original.svg")
        target.parent.mkdir(parents=True,exist_ok=True)
        target.write_text(render(row,index),encoding="utf-8")
        row["local"]="./assets/images/"+row["type"]+"/"+target.name
        row["artwork_type"]="original_vector"
        row["artwork_note"]="Оригинальная схематичная иллюстрация Fallout4Firchik; не скриншот, не игровая модель и не официальный арт."
        row["artwork_author"]="Fallout4Firchik"
        row.pop("download_error",None)
        generated+=1
    data["description"]="One row per Fallout 4 catalog record. Includes source WebP artwork and original schematic SVG illustrations for records without reusable exact artwork."
    MANIFEST.write_text(json.dumps(data,ensure_ascii=False,indent=2), encoding="utf-8")
    total=sum(1 for row in rows if row.get("local"))
    print(f"ORIGINAL_SVG_GENERATED={generated}; LOCAL_ARTWORK={total}/{len(rows)}")
    if total != len(rows): raise SystemExit("Some catalog records still lack local artwork")

if __name__=="__main__": main()
