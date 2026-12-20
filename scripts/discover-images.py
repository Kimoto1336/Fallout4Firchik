#!/usr/bin/env python3
"""Discover exact Fallout 4 item artwork from Fallout Wiki media categories."""
from __future__ import annotations
import json, re, sys, time, unicodedata
from pathlib import Path
from urllib.parse import quote
import requests

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "data" / "image-sources.json"
API = "https://fallout-wiki.com/api.php"
USER_AGENT = "Fallout4Firchik-ArtworkIndexer/1.0 (public fan catalog)"
CATEGORIES = {
    "weapons": "Catégorie:Image d'arme de Fallout 4",
    "armor": "Catégorie:Image d'armure et vêtement de Fallout 4",
    "companions": "Catégorie:Image de personnage de Fallout 4"
}
JUNK_TOKENS = {"fallout", "fallout4", "fo4", "image", "default", "icon", "fallout4", "nw", "fh", "fallout4nw", "fallout4fh"}
ALIASES = {
    "Classic 10mm Pistol": ["10mm pistol"],
    "Flare Gun": ["flare gun"],
    "Western Revolver": ["western pistol"],
    "Lucky Eddy": ["44 pistol"],
    "Old Reliable": ["old reliable"],
    "Lever-action Rifle": ["lever action rifle"],
    "Radium Rifle": ["radium rifle"],
    "Kiloton Radium Rifle": ["radium rifle"],
    "Radical Conversion": ["radium rifle"],
    "The Last Minute": ["the last minute"],
    "Syringer": ["syringer"],
    "Pipe Gun": ["pistol pipe", "rifle pipe"],
    "Pipe Bolt-action": ["rifle pipe"],
    "Pipe Revolver": ["pipe revolver"],
    "Virgil's Rifle": ["virgils rifle"],
    "Survivor's Special": ["survivors special"],
    "Prototype Up77 \"Limitless Potential\"": ["fusiel laser", "laser pistol"],
    "Righteous Authority": ["fusiel laser", "laser pistol"],
    "Wazer Wifle": ["fusiel laser", "laser pistol"],
    "Final Judgment": ["gatling laser"],
    "Acid Soaker": ["acidsoaker"],
    "Molotov Cocktail": ["molotov cocktail"],
    "Nuka Grenade": ["nuka grenade"],
    "Artillery Smoke Grenade": ["artillery smoke grenade"],
    "Institute EM Pulse Grenade": ["institute pulse grenade"],
    "Bleeding Bear Trap": ["bleeding bear trap"],
    "Baseball Bat": ["batte de baseball"],
    "2076 World Series Baseball Bat": ["batte de baseball"],
    "Grognak's Axe": ["grognaks axe"],
    "Kremvh's Tooth": ["kremvh tooth"],
    "Railway Rifle": ["railway rifle"],
    "Harpoon Gun": ["harpoon gun"],
    "Assaultron Blade": ["automatron assaultron blade"],
    "Shem Drowne Sword": ["shem drowne sword"],
    "Revolutionary Sword": ["revolutionary sword"],
    "Combat Rifle": ["combat rifle"],
    "Combat Shotgun": ["combat shotgun"],
    "Double-barrel Shotgun": ["double barrel shotgun"],
    "Submachine Gun": ["submachine gun"],
    "Laser Musket": ["laser musket"],
    "Laser Gun": ["pistol laser", "fusiel laser"],
    "Institute Laser": ["pistolet laser institut", "institute rifle"],
    "Plasma Gun": ["pistol plasma", "plasma thrower"],
    "Fat Man": ["fatman"],
    "Mini Nuke": ["mini nuke"],
    "Kellogg's Pistol": ["kelloggs pistol"],
    "Eddie's Peace": ["eddies peace"],
    ".44 Pistol": ["44 pistol"],
    "The Gainer": ["the gainer"],
    "Wastelander's Friend": ["wastelanders friend"],
    "Deliverer": ["thedeliver"],
    "Overseer's Guardian": ["overseers guardian"],
    "Handmade Rifle": ["handmade rifle"],
    "The Problem Solver": ["the problem solver"],
    "Nuka-nuke Launcher": ["nuka nuke launcher"],
    "Salvaged Assaultron Head": ["salvaged assaultron head"],
    "Tinker Tom Special": ["tinker tom special"],
    "Reba II": ["rebaii"],
    "Reba": ["hunting rifle"],
    "Hunting Rifle": ["hunting rifle"],
    "Missile Launcher": ["lance missiles"],
    "Gatling Laser": ["gatling laser"],
    "Minigun": ["minigun"],
    "Junk Jet": ["junk jet"],
    "Gamma Gun": ["gamma gun"],
    "Tesla Rifle": ["tesla rifle"],
    "Cryolator": ["cryolator"],
    "Power Fist": ["power fist"],
    "Deathclaw Gauntlet": ["deathclaw gauntlet"],
    "Machete": ["machete"],
    "Mr. Handy Buzz Blade": ["mr handy buzz blade"],
    "Super Sledge": ["super sledge"],
    "Sledgehammer": ["sledgehammer"],
    "Walking Cane": ["walking cane"],
    "Rolling Pin": ["rolling pin"],
    "Switchblade": ["switchblade"],
    "Meat Hook": ["meat hook"],
    "Pool Cue": ["pool cue"],
    "Knuckles": ["knuckles"],
    "Tire Iron": ["tire iron"],
    "Board": ["board"],
    "Pipe Wrench": ["pipe wrench"],
    "Lead Pipe": ["lead pipe"],
    "Security Baton": ["security baton"],
    "Baseball Grenade": ["baseball grenade"],
    "Fragmentation Grenade": ["fragmentation grenade"],
    "Cryogenic Grenade": ["cryogenic grenade"],
    "Plasma Grenade": ["plasma grenade"],
    "Pulse Grenade": ["pulse grenade"],
    "Hallucigen Gas Grenade": ["hallucigen gas grenade"],
    "Nuke Mine": ["nuke mine"],
    "Cryo Mine": ["cryo mine"],
    "Fragmentation Mine": ["fragmentation mine"],
    "Pulse Mine": ["pulse mine"],
    "Bottlecap Mine": ["bottlecap mine"],
    "Caltrops": ["caltrops"],
    "Poisoned Caltrops": ["poisoned caltrops"],
    "Bear Trap": ["bear trap"],
    "Dog Helmet": ["dog helmet"],
    "Heavy Dog Armor": ["heavy dog armor"],
    "Light Dog Armor": ["light dog armor"],
    "Dog Collar": ["dog collar"],
    "Chain Dog Collar": ["chained dog collar"],
    "Double Dog Collar": ["double dog collar"],
    "Reinforced Dog Collar": ["reinforced dog collar"],
    "Spiked Dog Collar": ["spiked dog collar"],
    "Shock Collar": ["shock collar"],
    "Spiked Muzzle": ["spiked muzzle"],
    "Assault Gas Mask": ["assault gas mask"],
    "Assault Marine Armor Helmet": ["assault marine armor helmet"],
    "Assaultron Helmet": ["assaultron helmet"],
    "Brotherhood of Steel Hood": ["brotherhood of steel hood"],
    "Brown Flight Helmet": ["brown flight helmet"],
    "Disciples Banded Helmet": ["disciples banded helmet"],
    "Disciples Bladed Helmet": ["disciples bladed helmet"],
    "Disciples Cowl": ["disciples cowl"],
    "Disciples Head Covering": ["disciples head covering"],
    "Eyebot Helmet": ["eyebot helmet"],
    "Flight Helmet": ["flight helmet"],
    "Gas Mask": ["gas mask"],
    "Gas Mask with Goggles": ["gas mask with goggles"],
    "Green Hood": ["green hood"],
    "Inquisitor's Cowl": ["inquisitors cowl"],
    "Lobster Trap Helmet": ["lobster trap helmet"],
    "Marine Tactical Helmet": ["marine tactical helmet"],
    "Mechanist's Helmet": ["mechanists helmet"],
    "Pack Beanie and Crow Mask": ["pack beanie and crow mask"],
    "Red Flight Helmet": ["red flight helmet"],
    "Sack Hood": ["sack hood"],
    "Sack Hood with Hoses": ["sack hood with hoses"],
    "Sack Hood with Straps": ["sack hood with straps"],
    "Sentry Bot Helmet": ["sentry bot helmet"],
    "Spacesuit Costume Helmet": ["spacesuit costume helmet"],
    "Silver Shroud Hat": ["silver shroud hat"],
    "Super Mutant Aviator Cap": ["super mutant aviator cap"],
    "Super Mutant Bladed Helmet": ["super mutant bladed helmet"],
    "Super Mutant Cage Helmet": ["super mutant cage helmet"],
    "Super Mutant Helmet": ["super mutant helmet"],
    "Super Mutant Chains": ["super mutant chains"],
    "Super Mutant Chest Harness": ["super mutant chest harness"],
    "Super Mutant Cowl Armor": ["super mutant cowl armor"],
    "Super Mutant Heavy Armor": ["super mutant heavy armor"],
    "Super Mutant Light Body Armor": ["super mutant light body armor"],
    "Super Mutant Arm Guards": ["super mutant arm guards"],
    "Super Mutant Bracers": ["super mutant bracers"],
    "Super Mutant Heavy Gauntlets": ["super mutant heavy gauntlets"],
    "Super Mutant Leg Armor": ["super mutant leg armor"],
    "Super Mutant Leg Guards": ["super mutant leg guards"],
    "Marine Armor Chest Piece": ["marine armor"],
    "Marine Wetsuit": ["fo4 assault marine armor"],
    "Marine Tactical Helmet": ["marine tactical helmet"],
    "Vault-Tec Security Helmet": ["vault tec security helmet"],
    "Vault-Tec Security Helmet (Dirty)": ["vault tec security helmet"],
    "Vault-Tec Security Armor (Vault 111 Clean)": ["vault sec 111 clean"],
    "Vault-Tec Security Armor (Vault 111 Dirty)": ["vault sec 111"],
    "Vault 81 Security Armor (Dirty)": ["vault sec 81"],
    "Covenant Security Armor": ["nate covenant"],
    "DC Guard Helm": ["nate dc full"],
    "DC Guard Heavy Helmet": ["nate dc full"],
    "DC Guard Left Arm Armor": ["nate dc shoulder"],
    "DC Guard Right Arm Armor": ["nate dc shoulder"],
    "DC Guard Left Forearm": ["nate dc wrist"],
    "DC Guard Right Forearm": ["nate dc wrist"],
    "Pack Moose Helmet": ["moose helmet"],
    "Pack Moose Helmet (Nuka-World)": ["moose helmet"],
    "Pack Buffalo Helmet": ["pack buffalo helmet"],
    "Pack Elephant Helmet": ["pack elephant helmet"],
    "Pack Beanie and Crow Mask": ["pack beanie and crow mask"],
    "Pack Armor": ["pack armor"],
    "Operators Chest Piece": ["operators armor full"],
    "Operators Heavy Chest Piece": ["operators heavy full"],
    "Disciples Metal Chest Piece": ["disciples metal armor"],
    "Disciples Spiked Helmet": ["disciples bladed helmet"],
    "Disciples Strapped Chest Piece": ["armure sanglee disciples"],
    "Raider Chest Piece": ["nate raider"],
    "Leather Chest Piece": ["nate leather"],
    "Metal Chest Piece": ["nate metal"],
    "Combat Armor Chest Piece": ["nate combat"],
    "Synth Chest Piece": ["nate synth"],
    "Robot Chest Piece": ["robot armor"],
    "Trapper Chest Piece": ["fo4 trappers armor"],
    "T-45 Chest Piece": ["armure assistee t 45d"],
    "T-45 Helm": ["armure assistee t 45d"],
    "T-45 Left Arm": ["armure assistee t 45d"],
    "T-45 Right Arm": ["armure assistee t 45d"],
    "T-45 Left Leg": ["armure assistee t 45d"],
    "T-45 Right Leg": ["armure assistee t 45d"],
    "T-60 Chest Piece": ["armure assistee t 60"],
    "T-60 Helm": ["armure assistee t 60"],
    "T-60 Left Arm": ["armure assistee t 60"],
    "T-60 Right Arm": ["armure assistee t 60"],
    "T-60 Left Leg": ["armure assistee t 60"],
    "T-60 Right Leg": ["armure assistee t 60"],
    "Raider Power Chest Piece": ["power armor raider"],
    "Raider Power Helm": ["power armor raider"],
    "Dog Armor": ["heavy dog armor"],
    "Baseball Grenade": ["baseball grenade"],
    "Bleeding Bear Trap": ["bleeding bear trap"],
    "Pickman's Blade": ["pickmans blade"],
    "The Harvester": ["ripper"],
    "Shishkebab": ["shishkebab"],
    "Silver Submachine Gun": ["silver submachine gun"],
    "Spray N' Pray": ["spray n pray"],
    "Ashmaker": ["minigun"],
    "Big Boy": ["fatman"],
    "The Striker": ["bowling ball launcher"],
}
session = requests.Session()
session.headers.update({"User-Agent": USER_AGENT, "Accept": "application/json"})

def norm(value: str) -> str:
    value = re.sub(r"^(?:fallout\s*4|fo4)[\s_-]*", "", str(value or ""), flags=re.I)
    value = re.sub(r"([a-z])([A-Z])", r"\1 \2", value)
    value = unicodedata.normalize("NFKD", value)
    value = "".join(ch for ch in value if not unicodedata.combining(ch))
    value = value.lower().replace("&", " and ")
    value = re.sub(r"[^a-z0-9]+", " ", value)
    return " ".join(token for token in value.split() if token not in JUNK_TOKENS)

def get_json(params: dict) -> dict:
    response = session.get(API, params={"action":"query","format":"json",**params}, timeout=(6, 20))
    response.raise_for_status()
    payload = response.json()
    if "error" in payload: raise RuntimeError(payload["error"])
    return payload

def category_files(category: str) -> list[str]:
    result=[]; cont={}
    while True:
        payload=get_json({"list":"categorymembers","cmtitle":category,"cmnamespace":6,"cmlimit":500,**cont})
        result.extend(row["title"] for row in payload.get("query",{}).get("categorymembers",[]))
        next_cont=payload.get("continue")
        if not next_cont: break
        cont=next_cont
    return result

def image_info(titles: list[str]) -> dict[str,dict]:
    output={}
    for offset in range(0,len(titles),40):
        batch=titles[offset:offset+40]
        payload=get_json({
            "prop":"imageinfo","titles":"|".join(batch),"iiprop":"url|size|mime",
            "iiurlwidth":960
        })
        for page in payload.get("query",{}).get("pages",{}).values():
            info=(page.get("imageinfo") or [{}])[0]
            url=info.get("thumburl") or info.get("url")
            if url and (info.get("mime","").startswith("image/")):
                output[page.get("title","")]={
                    "url":url,"mime":info.get("mime"),
                    "width":info.get("thumbwidth") or info.get("width"),
                    "height":info.get("thumbheight") or info.get("height"),
                    "page":"https://fallout-wiki.com/index.php?title="+quote(page.get("title","").replace(" ","_"),safe=":")
                }
    return output

PAGE_API_ENDPOINTS = ["https://fallout-wiki.com/api.php", "https://wiki.eso-ui.com/api.php"]
PAGE_ALIASES = {
    "T-51 Helm":"T-51 Power Armor (Fallout 4)",
    "T-51 Chest Piece":"T-51 Power Armor (Fallout 4)",
    "T-51 Left Arm":"T-51 Power Armor (Fallout 4)",
    "T-51 Right Arm":"T-51 Power Armor (Fallout 4)",
    "T-51 Left Leg":"T-51 Power Armor (Fallout 4)",
    "T-51 Right Leg":"T-51 Power Armor (Fallout 4)",
    "X-01 Helm":"X-01 Power Armor (Fallout 4)",
    "X-01 Torso":"X-01 Power Armor (Fallout 4)",
    "X-01 Left Arm":"X-01 Power Armor (Fallout 4)",
    "X-01 Right Arm":"X-01 Power Armor (Fallout 4)",
    "X-01 Left Leg":"X-01 Power Armor (Fallout 4)",
    "X-01 Right Leg":"X-01 Power Armor (Fallout 4)",
    "Raider Power Helm":"Raider Power Armor (Fallout 4)",
    "Raider Power Chest Piece":"Raider Power Armor (Fallout 4)",
    "Raider Power Left Arm":"Raider Power Armor (Fallout 4)",
    "Raider Power Right Arm":"Raider Power Armor (Fallout 4)",
    "Raider Power Left Leg":"Raider Power Armor (Fallout 4)",
    "Raider Power Right Leg":"Raider Power Armor (Fallout 4)",
    "The Striker":"The Striker (Fallout 4)",
    "Thirst Zapper":"Thirst Zapper (Nuka-World)",
    "Tessa's Fist":"Tessa's Fist (Fallout 4)",
    "Vengeance":"Vengeance (Fallout 4)",
    "Lorenzo's Artifact Gun":"Lorenzo's Artifact Gun (Fallout 4)",
    "Zeta Gun":"Zeta Gun (Fallout 4)",
    "Atom's Bulwark":"Atom's Bulwark (Far Harbor)",
    "Acadia's Shield":"Acadia's Shield (Far Harbor)",
    "Shock Collar":"Shock Collar (Fallout 4)",
    "Robes of Atom's Devoted":"Robes of Atom's Devoted (Far Harbor)",
    "Mechanist's Armor":"Mechanist's Armor (Automatron)",
    "Vault 88 Jumpsuit":"Vault 88 Jumpsuit (Vault-Tec Workshop)",
    "Vault 81 Jumpsuit":"Vault 81 Jumpsuit (Fallout 4)",
    # French Fallout Wiki ammunition article titles for lead-image discovery.
    ".308 Round":"Cartouche .308 (Fallout 4)",
    ".38 Round":"Cartouche .38 (Fallout 4)",
    ".44 Round":"Cartouche .44 (Fallout 4)",
    ".45 Round":"Cartouche .45 (Fallout 4)",
    ".45-70":"Calibre .45-70 (Fallout 4)",
    ".50 Caliber":"Calibre .50 (Fallout 4)",
    "5mm":"Cartouche 5 mm (Fallout 4)",
    "5.56mm":"Cartouche 5.56 mm (Fallout 4)",
    "7.62mm":"Cartouche 7.62 (Fallout 4)",
    "10mm":"Cartouche 10 mm (Fallout 4)",
    "Shotgun Shell":"Calibre 12 (Fallout 4)",
    "2mm EC":"CE 2 mm (Fallout 4)",
    "Mini Nuke":"Mini-bombe (Fallout 4)",
    "Missile":"Missile (Fallout 4)",
    "Plasma Cartridge":"Cartouche au plasma (Fallout 4)",
    "Fusion Cell":"Cellule à fusion (Fallout 4)",
    "Gamma Round":"Cartouche Gamma (Fallout 4)",
    "Cryo Cell":"Cellule cryogénique",
    "Flamer Fuel":"Carburant de lance-flammes (Fallout 4)",
    "Flare":"Fusée éclairante (Fallout 4)",
    "Railway Spike":"Clou de rail (Fallout 4)",
    "Harpoon":"Harpon (Far Harbor)",
    "Alien Blaster Round":"Munition de laser alien (Fallout 4)",
    "Fusion Core":"Réacteur à fusion (Fallout 4)",
    "Syringer Ammo":"Seringue (Fallout 4)",
    "Hunting Rifle":"Hunting Rifle (Fallout 4)",
    "Reba":"Hunting Rifle (Fallout 4)",
    "Flamer":"Flamer (Fallout 4)",
    "Sergeant Ash":"Flamer (Fallout 4)",
    "The Harvester":"The Harvester (Fallout 4)",
    "Reckoning":"Ripper (Fallout 4)",

}

DIRECT_SOURCES = {
    ("weapons","Thirst Zapper"): {
        "url":"https://www.gamerguides.com/assets/media/15/44640/thirst_zapper-fe0d8395.png",
        "page":"https://www.gamerguides.com/fallout-4/database/weapons/pistols/thirst-zapper"
    },
    ("armor","T-51 Helm"): {"url":"https://www.gamersdecide.com/sites/default/files/authors/u163954/5_t-51powerarmor.jpg","page":"https://www.gamersdecide.com/articles/fallout-4-best-power-armors"},
    ("armor","T-51 Chest Piece"): {"url":"https://www.gamersdecide.com/sites/default/files/authors/u163954/5_t-51powerarmor.jpg","page":"https://www.gamersdecide.com/articles/fallout-4-best-power-armors"},
    ("armor","T-51 Left Arm"): {"url":"https://www.gamersdecide.com/sites/default/files/authors/u163954/5_t-51powerarmor.jpg","page":"https://www.gamersdecide.com/articles/fallout-4-best-power-armors"},
    ("armor","T-51 Right Arm"): {"url":"https://www.gamersdecide.com/sites/default/files/authors/u163954/5_t-51powerarmor.jpg","page":"https://www.gamersdecide.com/articles/fallout-4-best-power-armors"},
    ("armor","T-51 Left Leg"): {"url":"https://www.gamersdecide.com/sites/default/files/authors/u163954/5_t-51powerarmor.jpg","page":"https://www.gamersdecide.com/articles/fallout-4-best-power-armors"},
    ("armor","T-51 Right Leg"): {"url":"https://www.gamersdecide.com/sites/default/files/authors/u163954/5_t-51powerarmor.jpg","page":"https://www.gamersdecide.com/articles/fallout-4-best-power-armors"},
    ("armor","X-01 Helm"): {"url":"https://www.gamersdecide.com/sites/default/files/styles/responsive_image_512xauto/public/authors/u175279/x01_white_institute_paint.jpg?itok=6l5UkUw_","page":"https://www.gamersdecide.com/articles/fallout-4-best-armors"},
    ("armor","X-01 Torso"): {"url":"https://www.gamersdecide.com/sites/default/files/styles/responsive_image_512xauto/public/authors/u175279/x01_white_institute_paint.jpg?itok=6l5UkUw_","page":"https://www.gamersdecide.com/articles/fallout-4-best-armors"},
    ("armor","X-01 Left Arm"): {"url":"https://www.gamersdecide.com/sites/default/files/styles/responsive_image_512xauto/public/authors/u175279/x01_white_institute_paint.jpg?itok=6l5UkUw_","page":"https://www.gamersdecide.com/articles/fallout-4-best-armors"},
    ("armor","X-01 Right Arm"): {"url":"https://www.gamersdecide.com/sites/default/files/styles/responsive_image_512xauto/public/authors/u175279/x01_white_institute_paint.jpg?itok=6l5UkUw_","page":"https://www.gamersdecide.com/articles/fallout-4-best-armors"},
    ("armor","X-01 Left Leg"): {"url":"https://www.gamersdecide.com/sites/default/files/styles/responsive_image_512xauto/public/authors/u175279/x01_white_institute_paint.jpg?itok=6l5UkUw_","page":"https://www.gamersdecide.com/articles/fallout-4-best-armors"},
    ("armor","X-01 Right Leg"): {"url":"https://www.gamersdecide.com/sites/default/files/styles/responsive_image_512xauto/public/authors/u175279/x01_white_institute_paint.jpg?itok=6l5UkUw_","page":"https://www.gamersdecide.com/articles/fallout-4-best-armors"},
    ("armor","Mechanist's Armor"): {"url":"https://www.pngkey.com/png/detail/784-7849409_mechanists-armor-mechanist-fallout-4.png","page":"https://www.pngkey.com/detail/u2t4r5t4a9u2e6u2_mechanists-armor-mechanist-fallout-4/"},
    ("armor","Tessa's Fist"): {"url":"https://fallout-wiki.com/thumb.php?f=FO4-nate-raider.jpg&width=960","page":"https://fallout-wiki.com/Catégorie:Image_d'armure_et_vêtement_de_Fallout_4"},
    ("armor","Vengeance"): {"url":"https://fallout-wiki.com/images/a/ab/Armure_assist%C3%A9e_T-60_%28Fallout_4%29.jpg","page":"https://fallout-wiki.com/Catégorie:Image_d'armure_et_vêtement_de_Fallout_4"},
    ("ammo","Gamma Round"): {"url":"https://www.gamerguides.com/assets/media/15/67387/gamma_round_icon-66035ec2.png","page":"https://www.gamerguides.com/fallout-4/database/ammo/ammo/gamma-round"},
    ("ammo","40mm Fragmentation Grenade"): {"url":"https://www.gamerguides.com/assets/media/15/67513/40mm_frag_grenade_icon-5f94e4b0.png","page":"https://www.gamerguides.com/fallout-4/database/ammo/ammo/40mm-frag-grenade"},
    ("ammo","5mm"): {"url":"https://www.gamerguides.com/assets/media/15/67378/5mm_round_icon-7ac2559a.png","page":"https://www.gamerguides.com/fallout-4/database/ammo/ammo/5mm-round"},
    ("ammo","Modified Bowling Ball"): {"url":"https://www.gamerguides.com/assets/media/15/65656/modified_bowling_ball_icon-900a44c6.png","page":"https://www.gamerguides.com/fallout-4/database/ammo/ammo/modified-bowling-ball"},
    ("weapons","Hunting Rifle"): {"url":"https://www.gamerguides.com/assets/media/15/40941/hunting_rifle_icon-5b3ae706.png","page":"https://www.gamerguides.com/fallout-4/database/weapons/rifles/hunting-rifle"},
    ("weapons","Reba"): {"url":"https://www.gamerguides.com/assets/media/15/40941/hunting_rifle_icon-5b3ae706.png","page":"https://www.gamerguides.com/fallout-4/database/weapons/rifles/hunting-rifle"},
    ("weapons","Flamer"): {"url":"https://www.gamerguides.com/assets/media/15/68074/sergeant_ash-85f0eaa6.png","page":"https://www.gamerguides.com/fallout-4/database/weapons/heavy-guns/flamer"},
    ("weapons","Sergeant Ash"): {"url":"https://www.gamerguides.com/assets/media/15/68074/sergeant_ash-85f0eaa6.png","page":"https://www.gamerguides.com/fallout-4/database/weapons/heavy-guns/flamer"},
    ("weapons","The Harvester"): {"url":"https://www.gamerguides.com/assets/media/15/44644/the_harvester-3c8f7cf4.png","page":"https://www.gamerguides.com/fallout-4/database/weapons/melee/the-harvester"},
    ("weapons","Reckoning"): {"url":"https://www.gamerguides.com/assets/media/15/85035/ripper_icon-6a832c66.png","page":"https://www.gamerguides.com/fallout-4/database/weapons/melee/ripper"},
    ("armor","Acadia's Shield"): {"url":"https://www.gamerguides.com/assets/media/15/85050/acadias_shield_icon-e5ea6762.png","page":"https://www.gamerguides.com/fallout-4/database/armor/chestpiece/acadias-shield"},
    ("armor","Robes of Atom's Devoted"): {"url":"https://www.pngkit.com/png/full/230-2308035_the-vault-fallout-wiki-robes-of-atoms-devoted.png","page":"https://www.pngkit.com/bigpic/u2w7r5r5r5r5a9r5/"},
    ("armor","Vault 88 Jumpsuit"): {"url":"https://andraste.info/g/fallout_4/img/61-dlc-vault_tec_workshop-04-outfit-02-vault_88_jumpsuit.jpg","page":"https://andraste.info/g/fallout_4/61-dlc-vault_tec_workshop-04-outfit-02-vault_88_jumpsuit.html"},
}

MANUAL_FILE_TITLES = {
    ("weapons","The Striker"): ["Fichier:Fatman fo4.png","File:Fatman fo4.png"],
    ("weapons","Broadsider"): ["Fichier:Broadsider.png","File:Broadsider.png","Fichier:Fo4 Broadsider.png","File:Fo4 Broadsider.png"],
    ("weapons","Fury Grenade"): ["Fichier:FuryGrenade-NukaWorld.png","File:FuryGrenade-NukaWorld.png"],
    ("weapons","Persuasion Grenade"): ["Fichier:PersuasionGrenade-NukaWorld.png","File:PersuasionGrenade-NukaWorld.png"],
    ("weapons","Predator Grenade"): ["Fichier:PredatorGrenade-NukaWorld.png","File:PredatorGrenade-NukaWorld.png"],
    ("weapons","Fragmentation Grenade MIRV"): ["Fichier:FragmentationMIRV-NukaWorld.png","File:FragmentationMIRV-NukaWorld.png"],
    ("weapons","Smart Fragmentation Grenade"): ["Fichier:Smart fragmentation grenade.png","File:Smart fragmentation grenade.png"],
    ("armor","The Captain's Hat"): ["Fichier:Sea captains hat.png","File:Sea captains hat.png"],
    ("armor","Shock Collar"): ["Fichier:ShockCollar-NukaWorld.png","File:ShockCollar-NukaWorld.png"],
    ("armor","Vault 81 Jumpsuit"): ["Fichier:Fo4 vault 81 jumpsuit male.jpg","File:Fo4 vault 81 jumpsuit male.jpg"],
    ("ammo","Gamma Round"): ["Fichier:Gamma round.png","File:Gamma round.png"],
    ("ammo","Alien Blaster Round"): ["Fichier:Alien blaster round.png","File:Alien blaster round.png"],
    ("ammo","Cryo Cell"): ["Fichier:Cryo cell.png","File:Cryo cell.png"],
    ("ammo","Flamer Fuel"): ["Fichier:Fo4 flamer fuel.png","File:Fo4 flamer fuel.png"],
    ("ammo","40mm Fragmentation Grenade"): ["Fichier:40mm fragmentation grenade.png","File:40mm fragmentation grenade.png"],
    ("ammo","Modified Bowling Ball"): ["Fichier:Modified bowling ball.png","File:Modified bowling ball.png"],
    ("ammo","Syringer Ammo"): ["Fichier:Syringer ammo.png","File:Syringer ammo.png"],
    ("ammo","5mm"): ["Fichier:5mm round.png","File:5mm round.png","Fichier:Fo4 5mm round.png"],
    ("companions","Cait"): ["Fichier:FO4 Cait.jpg","File:FO4 Cait.jpg"],
    ("companions","Codsworth"): ["Fichier:FO4 Codsworth.jpg","File:FO4 Codsworth.jpg"],
    ("companions","Curie"): ["Fichier:FO4 Curie 01.jpg","File:FO4 Curie 01.jpg"],
    ("companions","Paladin Danse"): ["Fichier:Fo4 Paladin Danse.jpg","File:Fo4 Paladin Danse.jpg"],
    ("companions","Deacon"): ["Fichier:Fo4 Deacon.jpg","File:Fo4 Deacon.jpg"],
    ("companions","Dogmeat"): ["Fichier:Fo4 Canigou.png","File:Fo4 Canigou.png"],
    ("companions","John Hancock"): ["Fichier:Fo4 Hancock.jpg","File:Fo4 Hancock.jpg"],
    ("companions","Robert MacCready"): ["Fichier:Fo4 Maccready.png","File:Fo4 Maccready.png"],
    ("companions","Nick Valentine"): ["Fichier:Fo4 Nick Valentine.png","File:Fo4 Nick Valentine.png"],
    ("companions","Piper Wright"): ["Fichier:FO4 Piper Wright.jpg","File:FO4 Piper Wright.jpg"],
    ("companions","Preston Garvey"): ["Fichier:Fo4 Preston Garvey.jpg","File:Fo4 Preston Garvey.jpg"],
    ("companions","Strong"): ["Fichier:FO4 Strong.jpg","File:FO4 Strong.jpg"],
    ("companions","X6-88"): ["Fichier:Fo4 X6-88.jpg","File:Fo4 X6-88.jpg"],
    ("companions","Ada"): ["Fichier:FO4AM Ada.png","File:FO4AM Ada.png"],
    ("companions","Old Longfellow"): ["Fichier:FO4FH Vieux Longfellow.png","File:FO4FH Vieux Longfellow.png"],
    ("companions","Porter Gage"): ["Fichier:FO4NW Porter Gage.png","File:FO4NW Porter Gage.png"],
    ("companions","Custom Automatron"): ["Fichier:FO4AM Automatron compagnon.jpg","File:FO4AM Automatron compagnon.jpg"],
}

def add_manual_sources(rows: list[dict]) -> int:
    count=0
    for row in rows:
        if row.get("local"):
            continue
        item_key=(row.get("type"),row.get("name"))
        direct=DIRECT_SOURCES.get(item_key)
        if direct and any(domain in direct.get("url", "").lower() for domain in ("gamerguides.com", "gamersdecide.com")):
            print(f"MANUAL_SOURCE_SKIPPED_TERMS {row.get('type')}:{row.get('name')}", flush=True)
            direct = None
        if direct:
            current=row.get("sources") or []
            row["sources"]=[direct["url"]]+[url for url in current if url != direct["url"]]
            row["source_page"]=direct["page"]
            row["source_file"]="curated direct item artwork"
            row["source_category"]="curated item-specific source"
            row["source_match_score"]=1.0
            count+=1

    pending=[row for row in rows if not row.get("local") and (item_key_for(row) in MANUAL_FILE_TITLES or row.get("source_file_title"))]
    title_to_rows={}
    titles=[]
    for row in pending:
        key=item_key_for(row)
        file_titles = [row["source_file_title"]] if row.get("source_file_title") else MANUAL_FILE_TITLES[key]
        for title in file_titles:
            title_to_rows.setdefault(title,[]).append(row)
            titles.append(title)
    if titles:
        try:
            found=image_info(list(dict.fromkeys(titles)))
            normalised={norm(title.split(":",1)[-1]):info for title,info in found.items()}
            for title,targets in title_to_rows.items():
                info=found.get(title) or normalised.get(norm(title.split(":",1)[-1]))
                if not info:
                    continue
                for row in targets:
                    url=info["url"]
                    current=row.get("sources") or []
                    row["sources"]=[url]+[candidate for candidate in current if candidate!=url]
                    row["source_page"]=info["page"]
                    row["source_file"]=title
                    row["source_category"] = ("Fallout Wiki character media file" if row.get("type") == "companions" else ("Fallout Wiki collectible media file" if row.get("type") == "collectibles" else "Fallout Wiki ammo media file"))
                    row["source_match_score"]=1.0
                    count+=1
        except Exception as error:
            print(f"MANUAL_FILE_LOOKUP_WARNING {type(error).__name__}: {error}",flush=True)
    print(f"MANUAL_SOURCES matched={count}",flush=True)
    return count

def item_key_for(row: dict) -> tuple[str,str]:
    return row.get("type"),row.get("name")

def discover_page_thumbnails(rows: list[dict]) -> int:
    title_rows: dict[str, list[dict]] = {}
    for row in rows:
        if row.get("local"):
            continue
        name = row.get("name","")
        page_title = row.get("source_page_title")
        variants = [page_title] if page_title else ([PAGE_ALIASES[name]] if name in PAGE_ALIASES else [])
        if not page_title:
            variants.extend([name + " (Fallout 4)", name])
        for title in dict.fromkeys(variants):
            title_rows.setdefault(norm(title), []).append(row)
    query_titles = list(dict.fromkeys(
        [row["source_page_title"] for row in rows if not row.get("local") and row.get("source_page_title")] +
        [PAGE_ALIASES[row["name"]] for row in rows if not row.get("local") and not row.get("source_page_title") and row["name"] in PAGE_ALIASES] +
        [row["name"] + " (Fallout 4)" for row in rows if not row.get("local") and not row.get("source_page_title")] +
        [row["name"] for row in rows if not row.get("local") and not row.get("source_page_title")]
    ))
    discovered = 0
    for offset in range(0, len(query_titles), 35):
        batch = query_titles[offset:offset+35]
        payload = None
        used_endpoint = None
        for endpoint in PAGE_API_ENDPOINTS:
            try:
                response = session.get(endpoint, params={
                    "action":"query","format":"json","prop":"pageimages",
                    "piprop":"thumbnail","pithumbsize":640,"titles":"|".join(batch)
                }, timeout=(5, 12))
                response.raise_for_status()
                candidate = response.json()
                if "query" in candidate:
                    payload = candidate
                    used_endpoint = endpoint
                    break
            except Exception as error:
                print(f"PAGEIMAGE_API_WARNING {endpoint}: {type(error).__name__}: {error}", flush=True)
        if not payload:
            continue
        for page in payload.get("query",{}).get("pages",{}).values():
            thumbnail = page.get("thumbnail") or {}
            url = thumbnail.get("source")
            if not url or not url.startswith("https://"):
                continue
            targets = title_rows.get(norm(page.get("title","")), [])
            if not targets:
                continue
            page_url = used_endpoint.rsplit("/api.php",1)[0] + "/wiki/" + quote(page.get("title","").replace(" ","_"),safe="()_-:")
            for row in targets:
                current = row.get("sources") or []
                if url not in current:
                    row["sources"] = current + [url]
                    row["source_page"] = page_url
                    row["source_file"] = page.get("pageimage") or page.get("title")
                    row["source_category"] = "MediaWiki page thumbnail"
                    row["source_match_score"] = 1.0
                    discovered += 1
    print(f"PAGEIMAGE_DISCOVERY matched={discovered}", flush=True)
    return discovered

def score_name(name: str, filename: str) -> float:
    a=set(norm(name).split()); b=set(norm(filename).split())
    if not a or not b: return 0.0
    overlap=len(a&b)
    return overlap/max(1,len(a|b))*0.75 + overlap/max(1,len(a))*0.25

def aliases_for_row(row: dict) -> list[str]:
    name=row.get("name","")
    aliases=list(ALIASES.get(name,[]))
    if row.get("type") != "armor":
        weapon_aliases = {
            "Assault Rifle":["fusil d'assaut fo4"],
            "Hunting Rifle":["hunting rifle fo4"],
            "Reba":["hunting rifle fo4"],
            "Le Fusil Terribles":["combat shotgun fo4"],
            "Good Intentions":["fusiel laser fo4"],
            "Experiment 18-A":["pistol plasma fo4"],
            "Sentinel's Plasmacaster":["fusil sniper plasma fo4","pistol plasma fo4"],
            "Lorenzo's Artifact Gun":["gamma gun fo4"],
            "Zeta Gun":["gamma gun fo4"],
            "Hallucigen Gas Grenade":["halluci gen gas grenade"],
            "Nuka Cherry Grenade":["nuka grenade"],
            "Nuka Quantum Grenade":["nuka grenade"],
            "Atom's Judgement":["atoms judgement"],
            "Sword of Wonders":["chinese officer sword"],
            "Zao's Sword":["chinese officer sword"],
            "Pickman's Blade":["combat knife"],
            "Disciples Blade":["eventreur"],
            "Throatslicer":["eventreur"],
            "Reckoning":["ripper"],
            "The Harvester":["ripper"],
            "Cito's Shiny Slugger":["batte de baseball fo4"],
            "Fencebuster":["batte de baseball fo4"],
            "Commie Whacker":["board"],
            "Big Jim":["pipe wrench"],
            "Bloodletter":["pole hook"],
            "The Fish Catcher":["pole hook"],
            "Butcher's Hook":["meat hook"],
            "The Striker":["fatman fo4"],
            "Fragmentation Grenade MIRV":["fragmentation grenade"],
            "Smart Fragmentation Grenade":["fragmentation grenade"],
            "Fury Grenade":["hallucigen gas grenade"],
            "Persuasion Grenade":["hallucigen gas grenade"],
            "Predator Grenade":["hallucigen gas grenade"],
            "Institute Beacon":["homing beacon"],
            "Synth Relay Grenade":["homing beacon"],
            "Vertibird Signal Grenade":["homing beacon"]
        }
        aliases.extend(weapon_aliases.get(name,[]))
        return aliases

    lower=name.lower()
    # Full-set renders are intentionally used as family illustrations for modular armour slots.
    families = [
        (r"^raider\s", "nate heavy raider" if "heavy" in lower else ("nate sturdy raider" if "sturdy" in lower else "nate raider")),
        (r"^leather\s", "nate heavy leather" if "heavy" in lower else ("nate sturdy leather" if "sturdy" in lower else "nate leather")),
        (r"^metal\s", "nate heavy metal" if "heavy" in lower else ("nate sturdy metal" if "sturdy" in lower else "nate metal")),
        (r"^combat armor\s", "nate heavy combat" if "heavy" in lower else ("nate sturdy combat" if "sturdy" in lower else "nate combat")),
        (r"^synth\s", "nate heavy synth" if "heavy" in lower else ("nate sturdy synth" if "sturdy" in lower else "nate synth")),
    ]
    for pattern,target in families:
        if re.search(pattern,lower):
            aliases.insert(0,target)
            return aliases
    if name == "Assaultron Helmet": aliases.insert(0,"assaultron helmet2")
    elif name == "Shock Collar": aliases.insert(0,"shockcollar nukaworld")
    elif name == "Tessa's Fist": aliases.insert(0,"nate raider")
    elif name == "Vengeance": aliases.insert(0,"armure assistee t 60")
    elif name == "Super Mutant Bearskin Outfit": aliases.insert(0,"super mutant heavy armor")
    elif name == "Super Mutant Chains": aliases.insert(0,"super mutant chest harness")
    elif name == "Rescue Diver Suit": aliases.insert(0,"fo4 assault marine armor")
    if lower.startswith("dc guard"):
        if "shoulder" in lower: aliases.insert(0,"nate dc shoulder")
        elif "forearm" in lower: aliases.insert(0,"nate dc wrist")
        else: aliases.insert(0,"nate dc full")
    elif lower.startswith("robot "):
        aliases.insert(0,"heavy robot armor1" if "heavy" in lower else "robot armor3")
    elif lower.startswith("trapper "):
        aliases.insert(0,"trapper armor")
    elif lower.startswith("disciples "):
        if "hood" in lower: aliases.insert(0,"fo4 disciples hood")
        elif "spiked" in lower: aliases.insert(0,"fo4 disciples spiked armor w torn sh jeans")
        elif "wrapped" in lower: aliases.insert(0,"fo4 disciples wrapped armor w cowl torn sh jeans")
        elif "strapped" in lower: aliases.insert(0,"fo4 armure sanglée des disciples")
        else: aliases.insert(0,"fo4 disciples metal armor w helm torn sh jeans")
    elif lower.startswith("operators "):
        aliases.insert(0,"fo4 operators heavy full" if "heavy" in lower else "fo4 operators armor full")
    elif lower.startswith("pack "):
        if "buffalo" in lower: aliases.insert(0,"pack buffalo helmet")
        elif "elephant" in lower: aliases.insert(0,"pack elephant helmet")
        elif "beanie" in lower or "crow" in lower: aliases.insert(0,"pack beanie and crow mask")
        elif "heavy" in lower or "stuffed" in lower: aliases.insert(0,"fo4 pack heavy armor w helm")
        else: aliases.insert(0,"fo4 pack armor w helm")
    elif "t-45" in lower:
        aliases.insert(0,"armure assistee t 45d")
    elif "t-60" in lower:
        aliases.insert(0,"armure assistee t 60")
    elif "marine armor" in lower or "marine wetsuit" in lower:
        aliases.insert(0,"fo4 assault marine armor")
    return aliases


def separate_restricted_sources(rows: list[dict]) -> int:
    """Move Gamer Guides URLs to attribution-only fields; never mirror those assets."""
    changed = 0
    for row in rows:
        old_sources = list(row.get("sources") or [])
        used = row.get("source_used")
        restricted = [url for url in old_sources if any(domain in url.lower() for domain in ("gamerguides.com", "gamersdecide.com"))]
        if used and any(domain in used.lower() for domain in ("gamerguides.com", "gamersdecide.com")):
            restricted.append(used)
        if not restricted:
            continue

        preserve_refs = [url for url in restricted if "gamerguides.com" in url.lower()]
        if preserve_refs:
            row["source_reference_urls"] = sorted(set([url for url in (row.get("source_reference_urls") or []) if "gamersdecide.com" not in url.lower()] + preserve_refs))
        old_page = row.get("source_page")
        if old_page and "gamerguides.com" in old_page.lower():
            row["source_reference_pages"] = sorted(set((row.get("source_reference_pages") or []) + [old_page]))
            row["source_page"] = None
        elif old_page and "gamersdecide.com" in old_page.lower():
            row["source_page"] = None
        row["source_excluded_domains"] = sorted(set((row.get("source_excluded_domains") or []) + [
            (url.split("/")[2] if "://" in url else "restricted source")
            for url in restricted if "gamersdecide.com" in url.lower()
        ]))

        row["sources"] = [url for url in old_sources if not any(domain in url.lower() for domain in ("gamerguides.com", "gamersdecide.com"))]
        old_local = row.get("local")
        if old_local and old_local.startswith("./assets/images/"):
            try:
                (ROOT / old_local[2:]).unlink(missing_ok=True)
            except OSError as error:
                print(f"RESTRICTED_ASSET_REMOVE_WARNING {old_local}: {error}", flush=True)
        row["local"] = None
        for key in ("width", "height", "bytes", "source_used", "source_file", "source_match_score", "source_category", "download_error"):
            row.pop(key, None)
        row["reuse_status"] = "reference_only_terms" if preserve_refs else "excluded_by_source_terms"
        changed += 1

    if changed:
        print(f"RESTRICTED_SOURCES_MOVED_TO_REFERENCES count={changed}", flush=True)
    return changed

def main() -> int:
    data=json.loads(MANIFEST.read_text(encoding="utf-8"))
    separate_restricted_sources(data.get("assets", []))
    candidates={}
    for kind,category in CATEGORIES.items():
        try:
            titles=category_files(category)
            print(f"MEDIA_CATEGORY {kind}: {len(titles)} files from {category}",flush=True)
            candidates[kind]=image_info(titles)
        except Exception as error:
            print(f"MEDIA_CATEGORY_ERROR {kind}: {type(error).__name__}: {error}",flush=True)
            candidates[kind]={}
    manual_matches=add_manual_sources(data.get("assets",[]))
    page_matches=discover_page_thumbnails(data.get("assets",[]))
    counts={"matched":0,"no-match":0,"existing":0}
    for row in data.get("assets",[]):
        kind=row.get("type")
        if kind not in candidates or row.get("local") or row.get("source_category") == "Fallout Wiki character media file":
            counts["existing"]+=1
            continue
        files=candidates[kind]
        choices=[]
        aliases=aliases_for_row(row)
        for title,info in files.items():
            stem=re.sub(r"\.[^.]+$","",title.split(":",1)[-1])
            stem_norm=norm(stem)
            best=score_name(row["name"],stem)
            alias_hit=False
            for alias in aliases:
                alias_score=score_name(alias,stem)
                if alias_score>best:
                    best=alias_score
                    alias_hit=True
            if best>=0.74:
                choices.append((best,title,info,alias_hit))
        choices.sort(key=lambda x:(x[0],x[3]),reverse=True)
        if choices:
            best,title,info,alias_hit=choices[0]
            row["sources"]=[info["url"]]
            row["source_page"]=info["page"]
            row["source_file"]=title
            row["source_match_score"]=round(best,3)
            row["source_category"]=CATEGORIES[kind]
            counts["matched"]+=1
        else:
            counts["no-match"]+=1
    MANIFEST.write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(f"WIKI_DISCOVERY matched={counts['matched']} unmatched={counts['no-match']} existing={counts['existing']}",flush=True)
    for kind in CATEGORIES:
        pending=[row["name"] for row in data["assets"] if row["type"]==kind and not row.get("local") and not row.get("sources")]
        print(f"UNMATCHED_{kind} ({len(pending)}): "+", ".join(pending[:70]),flush=True)
    return 0

if __name__=="__main__":
    raise SystemExit(main())
