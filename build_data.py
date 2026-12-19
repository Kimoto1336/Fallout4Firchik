import json, re
from pathlib import Path

ROOT = Path(__file__).parent

weapons_raw = r'''
.44 Pistol|000ce97d
Eddie's Peace|00225ae9
Kellogg's Pistol|00225ac1
The Gainer|00225ae7
10mm Pistol|00004822
Wastelander's Friend|001f61e6
Deliverer|000dc8e7
Classic 10mm Pistol|00000000
Flare Gun|001025ac
Western Revolver|DLC Code + 0415b3
Assault Rifle|0000463f
December's Child|DLC Code + 014459
Overseer's Guardian|000df42e
Combat Rifle|000df42e
Gauss Rifle|000d1eb0
The Last Minute|0022b603
Handmade Rifle|DLC Code + 033b60
Hunting Rifle|0004f46a
Reba|001abc92
Reba II|001abc93
Tinker Tom Special|001f2675
Lever-action Rifle|DLC Code + 02c8b0
Lucky Eddy|DLC Code + 045675
Old Reliable|DLC Code + 05158f
Radium Rifle|DLC Code + 025fc4
Kiloton Radium Rifle|DLC Code + 05158e
Radical Conversion|DLC Code + 045673
Railway Rifle|000fe268
Submachine Gun|0015b043
Silver Submachine Gun|001b28f7
Spray N' Pray|00165181
Syringer|0014d09e
Combat Shotgun|0014831c
Justice|001f61e4
Le Fusil Terribles|00225771
Double-barrel Shotgun|00092217
Pipe Bolt-action|0014831a
Pipe Gun|00024f55
Pipe Revolver|0014831b
Fat Man|000bd56f
Big Boy|0021a53e
The Striker|DLC Code + 031702
Nuka-nuke Launcher|DLC Code + 05178f
Flamer|000e5881
Sergeant Ash|DLC Code + 051599
Harpoon Gun|DLC Code + 010b81
Admiral's Friend|DLC Code + 05158b
Skipper's Last Stand|DLC Code + 04e752
Defender's Harpoon Gun|DLC Code + 032507
Junk Jet|000e942b
Minigun|0001f669
Ashmaker|001f252e
Missile Launcher|0003f6f8
Partystarter|001f61e5
Death From Above|00225969
Broadsider|000fd11b
Institute Laser|001633cc
Virgil's Rifle|00225aba
Laser Musket|0001dacf
Laser Gun|0009983b
Old Faithful|001f61e2
Survivor's Special|00225abc
Good Intentions|0022537b
Prototype Up77 "Limitless Potential"|0023e5ee
Righteous Authority|001a2a2e
Wazer Wifle|00225965
Gatling Laser|000e27bc
Final Judgment|00225abe
Aeternus|DLC Code + 04ec35
Plasma Gun|00100ae9
Experiment 18-A|001f61e9
Sentinel's Plasmacaster|00225967
Alien Blaster Pistol|000ff995
Hub's Alien Blaster|DLC Code + 000000
Cryolator|00171b2b
Thirst Zapper|DLC Code + 007bc8
Salvaged Assaultron Head|DLC Code + 0100b7
Tesla Rifle|DLC Code + 003e07
Gamma Gun|000ddb7c
Lorenzo's Artifact Gun|002266f7
Zeta Gun|002266fc
Acid Soaker|DLC Code + 007bc6
Baseball Grenade|00107bd6
Cryogenic Grenade|000ff21d
Fragmentation Grenade|000eebed
Fragmentation Grenade MIRV|DLC Code + 033905
Smart Fragmentation Grenade|DLC Code + 0346fc
Hallucigen Gas Grenade|000e98e5
Fury Grenade|DLC Code + 02618b
Persuasion Grenade|DLC Code + 023e60
Predator Grenade|DLC Code + 025b0a
Homing Beacon|00065dec
Institute EM Pulse Grenade|0018325e
Molotov Cocktail|0010c3c6
Nuka Grenade|000e5750
Nuka Cherry Grenade|DLC Code + 040cdd
Nuka Quantum Grenade|DLC Code + 040cde
Plasma Grenade|0010a33d
Pulse Grenade|000ff21f
Bottlecap Mine|0010771f
Cryo Mine|0010c669
Fragmentation Mine|000e56c2
Nuke Mine|0010a340
Plasma Mine|0010a342
Pulse Mine|0010a344
Artillery Smoke Grenade|0012e2ca
Institute Beacon|00174f8f
Synth Relay Grenade|000589f2
Vertibird Signal Grenade|00056917
Bear Trap|DLC Code + 054072
Bleeding Bear Trap|DLC Code + 0540f7
Caltrops|DLC Code + 05406e
Poisoned Caltrops|DLC Code + 0540ed
Assaultron Blade|DLC Code + 008b8e
Sword of Wonders|DLC Code + 050dd3
Zao's Sword|00147be4
Combat Knife|000913ca
Pickman's Blade|0022595f
Disciples Blade|DLC Code + 01aabc
Throatslicer|DLC Code + 04e422
Grognak's Axe|00183fcd
Machete|00033fe0
Kremvh's Tooth|0022576d
Mr. Handy Buzz Blade|DLC Code + 0020f8
Revolutionary Sword|00143ab5
Shem Drowne Sword|0000364a
Reckoning|000fa2f6
The Harvester|DLC Code + 04fa7e
Shishkebab|000fa2fb
Switchblade|000fdc81
Baseball Bat|0008e736
2076 World Series Baseball Bat|000e9a43
Cito's Shiny Slugger|DLC Code + 04f084
Fencebuster|DLC Code + 04923c
Rockville Slugger|001f2674
Board|0005c250
Commie Whacker|DLC Code + 052926
Lead Pipe|000fc9c3
Pipe Wrench|000d83bf
Big Jim|0023e5ec
Pole Hook|DLC Code + 009582
Bloodletter|DLC Code + 034e7b
The Fish Catcher|DLC Code + 05158d
Pool Cue|000fa3e8
Rolling Pin|00142fab
Security Baton|0008c14d
Sledgehammer|000e7ab9
Super Sledge|000ff964
Atom's Judgement|DLC Code + 03a388
Swatter|00061721
Tire Iron|00185d25
Walking Cane|000fdc7d
Boxing Glove|0016498f
Deathclaw Gauntlet|000d8576
Knuckles|0005524b
Meat Hook|DLC Code + 04b5f4
Butcher's Hook|DLC Code + 05158c
Power Fist|0011b336
'''

armor_raw = r'''
Raider Chest Piece|0018e415
Raider Left Arm|0018e411
Raider Right Arm|0018e413
Raider Left Leg|0018e40f
Raider Right Leg|0018e40d
Leather Chest Piece|0007b9c6
Leather Left Arm|0007b9c7
Leather Right Arm|0007b9c3
Leather Left Leg|0007b9c4
Leather Right Leg|0007b9c5
Metal Chest Piece|000536c4
Metal Left Arm|0004b933
Metal Right Arm|000536c1
Metal Left Leg|000536c2
Metal Right Leg|000536c3
Combat Armor Chest Piece|0011d3c3
Combat Armor Left Arm|0011d3c7
Combat Armor Right Arm|0011d3c6
Combat Armor Left Leg|0011d3c5
Combat Armor Right Leg|0011d3c4
Synth Chest Piece|00187974
Synth Left Arm|0018796c
Synth Right Arm|0018796e
Synth Left Leg|00187972
Synth Right Leg|00187970
DC Guard Helm|000af0f6
DC Guard Heavy Helmet|000af0f7
DC Guard Umpire's Pads|000af0ee
DC Guard Left Arm Armor|000af0f1
DC Guard Right Arm Armor|000af0f2
DC Guard Left Shoulder|000af0ea
DC Guard Right Shoulder|000af0ed
DC Guard Left Forearm|000af0eb
DC Guard Right Forearm|000af0ec
Vault-Tec Security Helmet (Dirty)|000821b6
Vault 81 Security Armor (Dirty)|00154f10
Vault-Tec Security Armor (Vault 111 Dirty)|000821b4
Vault-Tec Security Armor (Vault 111 Clean)|001d884f
Covenant Security Armor|00156c0d
Robot Chest Piece|DLC Code + 00863f
Robot Left Arm|DLC Code + 008644
Robot Right Arm|DLC Code + 008642
Robot Left Leg|DLC Code + 008648
Robot Right Leg|DLC Code + 008646
Trapper Chest Piece|DLC Code + 00ee79
Trapper Left Arm|DLC Code + 00ee75
Trapper Right Arm|DLC Code + 00ee76
Trapper Left Leg|DLC Code + 00ee77
Trapper Right Leg|DLC Code + 00ee78
Disciples Hood|DLC Code + 03b557
Disciples Spiked Helmet|DLC Code + 026bb6
Disciples Metal Chest Piece|DLC Code + 026bb8
Disciples Strapped Chest Piece|DLC Code + 026bab
Disciples Metal Left Arm|DLC Code + 026bc1
Disciples Metal Right Arm|DLC Code + 026bbf
Disciples Spiked Left Arm|DLC Code + 026bc0
Disciples Spiked Right Arm|DLC Code + 026bbe
Disciples Strapped Left Arm|DLC Code + 03b559
Disciples Strapped Right Arm|DLC Code + 03b558
Disciples Wrapped Left Arm|DLC Code + 026bb4
Disciples Wrapped Right Arm|DLC Code + 026bb2
Disciples Metal Left Leg|DLC Code + 026bbc
Disciples Metal Right Leg|DLC Code + 026bba
Disciples Spiked Left Leg|DLC Code + 026bbb
Disciples Spiked Right Leg|DLC Code + 026bb9
Disciples Strapped Left Leg|DLC Code + 03b556
Disciples Strapped Right Leg|DLC Code + 03b555
Disciples Wrapped Left Leg|DLC Code + 026baf
Disciples Wrapped Right Leg|DLC Code + 026bad
Operators Belted Chest Piece|DLC Code + 028743
Operators Chest Piece|DLC Code + 03b8ae
Operators Heavy Chest Piece|DLC Code + 028738
Operators Left Arm|DLC Code + 03b8aa
Operators Right Arm|DLC Code + 03b8ab
Operators Left Armband|DLC Code + 028739
Operators Right Armband|DLC Code + 02873b
Operators Heavy Left Arm|DLC Code + 028731
Operators Heavy Right Arm|DLC Code + 028733
Operators Heavy Left Bracer|DLC Code + 028730
Operators Heavy Right Bracer|DLC Code + 028732
Operators Left Leg|DLC Code + 02873f
Operators Right Leg|DLC Code + 028741
Operators Heavy Left Leg|DLC Code + 028735
Operators Heavy Right Leg|DLC Code + 028737
Operators Heavy Left Leg Guard|DLC Code + 028734
Operators Heavy Right Leg Guard|DLC Code + 028736
Pack Moose Helmet|DLC Code + 02740f
Pack Feather Necklace|DLC Code + 03b8a9
Pack Necklace|DLC Code + 02741f
Pack Shawl|DLC Code + 027421
Yao-guai Finger Necklace|DLC Code + 04e26f
Pack Stuffed Chest Piece|DLC Code + 02741e
Pack Chest Armor|DLC Code + 027414
Pack Left Bracer|DLC Code + 027415
Pack Right Bracer|DLC Code + 027417
Pack Left Arm|DLC Code + 02740b
Pack Right Arm|DLC Code + 02740d
Pack Stuffed Left Leg|DLC Code + 02741a
Pack Stuffed Right Leg|DLC Code + 02741c
Pack Bone Left Leg|DLC Code + 027410
Pack Right Bone Leg|DLC Code + 027412
Assault Gas Mask|0007239e
Assault Marine Armor Helmet|DLC Code + 009e58
Assaultron Helmet|DLC Code + 00864a
Brotherhood of Steel Hood|000e1a39
Brown Flight Helmet|000d4166
Disciples Banded Helmet|DLC Code + 026bb7
Disciples Bladed Helmet|DLC Code + 026bb5
Disciples Cowl|DLC Code + 026bb0
Disciples Head Covering|DLC Code + 026bbd
Eyebot Helmet|DLC Code + 00864c
Flight Helmet|000e1af8
Gas Mask|000787d8
Gas Mask with Goggles|001184c1
Green Hood|000787ec
Inquisitor's Cowl|DLC Code + 0247c5
Lobster Trap Helmet|DLC Code + 04fa89
Marine Tactical Helmet|DLC Code + 03a557
Mechanist's Helmet|DLC Code + 008bc3
Pack Beanie and Crow Mask|DLC Code + 02770b
Pack Buffalo Helmet|DLC Code + 027707
Pack Carnival Mask|DLC Code + 027709
Pack Crow Mask|DLC Code + 02770a
Pack Deer Mask|DLC Code + 027708
Pack Elephant Helmet|DLC Code + 027705
Pack Helmet|DLC Code + 027419
Pack Horned Helm|DLC Code + 02770e
Pack Jaguar Helmet|DLC Code + 027706
Pack Masked Helm|DLC Code + 02770c
Pack Moose Helmet (Nuka-World)|DLC Code + 02770f
Red Flight Helmet|0004322c
Sack Hood|0018e417
Sack Hood with Hoses|0018e419
Sack Hood with Straps|0018e41b
Security Helmet|00156c0b
Sentry Bot Helmet|DLC Code + 00864e
Spacesuit Costume Helmet|DLC Code + 0296b8
Synth Field Helmet|0018796a
Synth Helmet|00187976
Vault-Tec Security Helmet|001d8853
Yellow Flight Helmet|00042565
Raider Power Helm|00140c54
T-45 Helm|00154abf
T-51 Helm|00140c4e
T-60 Helm|00140c4a
X-01 Helm|00154ac5
Raider Power Chest Piece|00140c57
T-45 Chest Piece|00154ac2
T-51 Chest Piece|00140c51
T-60 Chest Piece|00140c42
X-01 Torso|00154ac8
Raider Power Left Arm|00140c52
Raider Power Right Arm|00140c53
T-45 Left Arm|00154abd
T-51 Left Arm|00140c4c
T-60 Left Arm|00140c3d
X-01 Left Arm|00154ac3
T-45 Right Arm|00154abe
T-51 Right Arm|00140c4d
T-60 Right Arm|00140c45
X-01 Right Arm|00154ac4
Raider Power Left Leg|00140c55
T-45 Left Leg|00154ac0
T-51 Left Leg|00140c4f
T-60 Left Leg|00140c49
X-01 Left Leg|00154ac6
Raider Power Right Leg|00140c56
T-45 Right Leg|00154ac1
T-51 Right Leg|00140c50
T-60 Right Leg|00140c3f
X-01 Right Leg|00154ac7
Tesla T-60 Torso|DLC Code + 00c57b
Tesla T-60 Left Arm|DLC Code + 00c576
Tesla T-60 Right Arm|DLC Code + 00c57a
Tessa's Fist|00140c53
Vengeance|00140c3f
Pip-Boy Glove|00021b3b
Wedding Ring|0008925c
Shock Collar|DLC Code + 029afa
Spiked Muzzle|001c67b3
Dog Helmet|001c67b4
Chain Dog Collar|0018b210
Dog Collar|00034602
Double Dog Collar|001c67b1
Reinforced Dog Collar|001c67b2
Spiked Dog Collar|001c67b0
Dog Armor|001c32c8
Heavy Dog Armor|001c32c7
Light Dog Armor|001b5acc
Super Mutant Aviator Cap|00248fde
Super Mutant Bladed Helmet|00248fdd
Super Mutant Cage Helmet|001b3a1b
Super Mutant Helmet|00248fdc
Super Mutant Chains|00248fe4
Super Mutant Chest Harness|00248fe3
Super Mutant Cowl Armor|00248fd8
Super Mutant Heavy Armor|00248fdb
Super Mutant Light Body Armor|00248fd4
Super Mutant Shoulder Rags|00248fe1
Watcher's Bandage|00179f7a
Super Mutant Arm Guards|00248fd6
Super Mutant Bracers|00248fd9
Super Mutant Heavy Gauntlets|00248fd3
Super Mutant Wrist Wraps|00248fe2
Super Mutant Leg Armor|00248fda
Super Mutant Leg Guards|001b3a05
Super Mutant Waistcloth|001b3a1d
Super Mutant Bearskin Outfit|DLC Code + 02e026
Child Uniform|0016bffe
Kid's Baseball Cap|00167a74
Kid's Dress|001561d8
Kid's Pajamas|0015dba6
Kid's Shirt and Jeans|00167a75
Nat's Dress|001833c0
Street Urchin Rags|00167a76
Squire's Uniform|0003fb9f
Vault 81 Jumpsuit|001d5f43
'''

ammo_raw = r'''
40mm Fragmentation Grenade|FE007F9E|гранаты|Гранатомётный боеприпас из DLC Automatron.
.308 Round|0001f66b|винтовочные|Обычный винтовочный патрон калибра .308.
.38 Round|0004ce87|пистолетные|Распространённый патрон для самодельного оружия.
.44 Round|0009221c|пистолетные|Крупнокалиберный револьверный патрон.
.45 Round|0001f66a|пистолетные|Патрон для ряда пистолетов-пулемётов и винтовок.
.45-70|DLC Code + 02c8b1|винтовочные|Патрон для рычажной винтовки из Far Harbor.
.50 Caliber|0001f279|винтовочные|Крупнокалиберный патрон.
5mm|0001f66c|тяжёлое оружие|Боеприпас для минигана.
5.56mm|0001f278|винтовочные|Боеприпас для штурмовой винтовки.
7.62mm|DLC Code + 037897|винтовочные|Боеприпас для самодельной винтовки из Nuka-World.
10mm|0001f276|пистолетные|Стандартный патрон 10 мм.
Shotgun Shell|0001f673|дробь|Дробовой патрон.
2mm EC|0018abdf|энергетические|Электромагнитный патрон для гаусс-винтовки.
Mini Nuke|000e6b2e|взрывчатка|Мини-ядерный боеприпас для Fat Man.
Missile|000caba3|взрывчатка|Ракета для ракетомёта.
Cannonball|000fd11c|тяжёлое оружие|Ядро для Broadsider.
Plasma Cartridge|0001dbb7|энергетические|Плазменный патрон.
Fusion Cell|000c1897|энергетические|Энергетический элемент для лазерного оружия.
Gamma Round|000df279|энергетические|Боеприпас для гамма-пушки.
Alien Blaster Round|001025aa|энергетические|Редкие патроны для инопланетного бластера.
Cryo Cell|0018abe2|энергетические|Криогенный боеприпас.
Flamer Fuel|000cac78|топливо|Топливо для огнемёта.
Flare|001025ae|сигнальные|Сигнальная ракета.
Junk|000e942c|особые|Предметы хлама для Junk Jet; игровой набор не имеет одного фиксированного боеприпаса.
Syringer Ammo|varies|особые|Тип боеприпаса зависит от изготовленного шприца.
Railway Spike|000fe269|особые|Железнодорожный костыль для Railway Rifle.
Harpoon|DLC Code + 010b80|тяжёлое оружие|Гарпун для Harpoon Gun из Far Harbor.
Modified Bowling Ball|DLC Code + 02740e|особые|Особый боеприпас для The Striker из Far Harbor.
Fusion Core|00075fe4|энергетические|Ядерный блок: питает силовую броню и некоторые устройства.
'''

# Проверенные базовые характеристики оружия без учёта модификаций и легендарных эффектов.
weapon_stats = {
    '10mm Pistol': {'damage': 18, 'ammo': '10mm', 'fireRate': 46, 'magazine': 12, 'range': 83, 'accuracy': 60, 'source': 'https://www.carls-fallout-4-guide.com/weapons/pistols.php'},
    '.44 Pistol': {'damage': 50, 'ammo': '.44 Round', 'fireRate': 6, 'magazine': 6, 'range': 119, 'accuracy': 66, 'source': 'https://www.carls-fallout-4-guide.com/weapons/pistols.php'},
    'Assault Rifle': {'damage': 30, 'ammo': '5.56mm', 'source': 'https://eip.gg/fallout4/guides/weapons-guide/'},
    'Combat Rifle': {'damage': 33, 'ammo': '.45 Round', 'source': 'https://wiki.eso-ui.com/index.php/Combat_Rifle'},
    "Overseer's Guardian": {'damage': 66, 'ammo': '.45 Round', 'source': 'https://nukesdragons.com/fallout-4/db/weapons/overseers-guardian'},
    'Final Judgment': {'damage': 14, 'ammo': 'Fusion Core', 'fireRate': 340, 'magazine': 500, 'range': 203, 'accuracy': 48, 'weight': 19, 'source': 'https://wiki.eso-ui.com/index.php/Category:Fallout_4_-_Weapons'},
    'Combat Shotgun': {'damage': 50, 'ammo': 'Shotgun Shell', 'source': 'https://eip.gg/fallout4/guides/weapons-guide/'},
    'Double-barrel Shotgun': {'damage': 45, 'ammo': 'Shotgun Shell', 'source': 'https://eip.gg/fallout4/guides/weapons-guide/'},
    'Gauss Rifle': {'damage': 110, 'ammo': '2mm EC', 'source': 'https://eip.gg/fallout4/guides/weapons-guide/'},
    'Hunting Rifle': {'damage': 37, 'ammo': '.308 Round', 'source': 'https://eip.gg/fallout4/guides/weapons-guide/'},
    'Railway Rifle': {'damage': 100, 'ammo': 'Railway Spike', 'source': 'https://eip.gg/fallout4/guides/weapons-guide/'},
    'Submachine Gun': {'damage': 10, 'ammo': '.45 Round', 'source': 'https://eip.gg/fallout4/guides/weapons-guide/'},
    'Pipe Bolt-action': {'damage': 34, 'ammo': '.308 Round', 'source': 'https://eip.gg/fallout4/guides/weapons-guide/'},
    'Pipe Gun': {'damage': 13, 'ammo': '.38 Round', 'source': 'https://eip.gg/fallout4/guides/weapons-guide/'},
    'Pipe Revolver': {'damage': 24, 'ammo': '.45 Round', 'source': 'https://eip.gg/fallout4/guides/weapons-guide/'},
    'Fat Man': {'damage': 486, 'ammo': 'Mini Nuke', 'source': 'https://eip.gg/fallout4/guides/weapons-guide/'},
    'Flamer': {'damage': 12, 'ammo': 'Flamer Fuel', 'source': 'https://eip.gg/fallout4/guides/weapons-guide/'},
    'Junk Jet': {'damage': 40, 'ammo': 'Junk', 'source': 'https://eip.gg/fallout4/guides/weapons-guide/'},
    'Minigun': {'damage': 8, 'ammo': '5mm', 'source': 'https://eip.gg/fallout4/guides/weapons-guide/'},
    'Missile Launcher': {'damage': 150, 'ammo': 'Missile', 'source': 'https://eip.gg/fallout4/guides/weapons-guide/'},
    'Broadsider': {'damage': 108, 'ammo': 'Cannonball', 'source': 'https://eip.gg/fallout4/guides/weapons-guide/'},
}

# Защита силовой брони (числа относятся к отдельным деталям базовых моделей).
power_stats = {}
sets = {
    'Raider Power': {'helm': (100,50,150,14,50), 'arm': (50,25,150,16,75), 'leg': (50,25,150,17,75), 'torso': (200,100,300,22,100)},
    'T-45': {'helm': (100,60,150,12,60), 'arm': (50,30,150,15,100), 'leg': (50,30,150,15,100), 'torso': (200,130,300,20,140)},
    'T-51': {'helm': (140,90,150,12,80), 'arm': (90,60,150,15,130), 'leg': (90,60,150,15,130), 'torso': (240,160,300,20,180)},
    'T-60': {'helm': (180,120,150,12,120), 'arm': (130,85,150,15,160), 'leg': (130,85,150,15,160), 'torso': (280,185,300,20,200)},
    'X-01': {'helm': (220,140,150,12,140), 'arm': (170,110,150,15,200), 'leg': (170,110,150,15,200), 'torso': (320,210,300,20,280)},
}
for set_name, slots in sets.items():
    for slot, values in slots.items():
        names = []
        if slot == 'helm': names = [f'{set_name} Helm']
        elif slot == 'torso': names = [f'{set_name} Chest Piece', f'{set_name} Torso']
        elif slot == 'arm': names = [f'{set_name} Left Arm', f'{set_name} Right Arm']
        elif slot == 'leg': names = [f'{set_name} Left Leg', f'{set_name} Right Leg']
        for n in names:
            power_stats[n] = dict(zip(['damageResistance','energyResistance','radiationResistance','weight','value'], values))
# Source pages refer to the power armor torso by both Torso / Chest Piece depending on the list naming.
power_stats["X-01 Torso"] = power_stats['X-01 Chest Piece']

quest_weapons = {
    'Kellogg\'s Pistol': 'Reunions', 'Deliverer': 'Tradecraft', 'The Last Minute': 'Old Guns',
    'Reba II': 'Big Game Hunt', 'Righteous Authority': 'Call to Arms',
    'Silver Submachine Gun': 'The Silver Shroud', 'Wazer Wifle': 'Зависит от финала сюжетной линии',
    'Final Judgment': 'Репутация Братства Стали / сюжетная развязка',
    "Lorenzo's Artifact Gun": 'The Secret of Cabot House', "Zao's Sword": 'Here There Be Monsters',
    "Pickman's Blade": "Pickman's Gift", 'Eddie\'s Peace': 'Long Time Coming',
    'Aeternus': 'Amoral Combat', 'Nuka-nuke Launcher': 'Cappy in a Haystack',
    "Atom's Judgement": 'The Heretic', "Cito's Shiny Slugger": 'Safari Adventure',
}


def slug(s):
    s = s.lower().replace('&', 'and')
    s = re.sub(r"[^a-z0-9]+", '-', s).strip('-')
    return s

def parse_rows(raw, category):
    rows=[]
    for line in raw.strip().splitlines():
        if not line.strip(): continue
        parts=line.strip().split('|')
        name, raw_id = parts[0].strip(), parts[1].strip()
        is_dlc = 'DLC Code' in raw_id
        if is_dlc:
            suffix = raw_id.split('+',1)[1].strip().upper().zfill(6)
            item_id = None
            id_label = 'XX' + suffix
        else:
            item_id = raw_id.upper()
            id_label = item_id
        row = {
            'id': slug(name), 'name': name, 'category': category,
            'itemId': item_id, 'idLabel': id_label, 'dlc': is_dlc,
            'description': '', 'questReward': False,
            'imageQuery': f'{name} Fallout 4',
            'sourceUrl': 'https://falloutcheats.com/items/weapon' if category == 'weapons' else 'https://falloutcheats.com/items/armor'
        }
        rows.append(row)
    return rows

weapons = parse_rows(weapons_raw, 'weapons')
for item in weapons:
    if item['name'] == 'Classic 10mm Pistol':
        item['itemId'] = None
        item['idLabel'] = 'ID не подтверждён'
        item['idWarning'] = 'В исходной таблице указан нулевой Form ID 00000000; это не следует копировать как рабочую команду.'

    if item['name'] in weapon_stats:
        item['stats'] = weapon_stats[item['name']]
    if item['name'] == "Overseer's Guardian":
        item['idWarning'] = 'В этом справочнике Form ID совпадает с базовой платформой Combat Rifle. Команда может выдать обычную винтовку без эффекта Two Shot; уникальный экземпляр продаётся Алексис Комбс в Убежище 81.'
    if item['name'] == 'Final Judgment':
        item['sourceUrl'] = 'https://wiki.eso-ui.com/index.php/Category:Fallout_4_-_Weapons'
    if item['name'] in quest_weapons:
        item['questReward'] = True
        item['questName'] = quest_weapons[item['name']]
    if item['name'] in ('Fat Man', 'Junk Jet', 'Flamer', 'Minigun', 'Missile Launcher', 'Broadsider'):
        item['description'] = 'Тяжёлое оружие. Перед применением проверь тип боеприпаса и массу снаряжения.'
    elif item['name'] in ('10mm Pistol', '.44 Pistol', 'Deliverer', "Kellogg's Pistol"):
        item['description'] = 'Огнестрельное оружие. Базовый урон указан без модификаций; легендарные эффекты и установленные детали меняют итоговые параметры.'
    elif item['name'] in ('Cryolator', 'Laser Gun', 'Plasma Gun', 'Gamma Gun', 'Alien Blaster Pistol'):
        item['description'] = 'Энергетическое оружие. Характеристики зависят от установленного ствольного блока и других модификаций.'

for item in weapons:
    if not item.get('description'):
        item['description'] = 'Оружие из арсенала Fallout 4. Итоговые характеристики зависят от типа оружия, установленных модификаций, перков и легендарных эффектов.'

armor = parse_rows(armor_raw, 'armor')
for item in armor:
    n = item['name']
    if n in power_stats:
        item['stats'] = power_stats[n]
        item['requiresAmmoId'] = 'fusion-core'
        item['description'] = 'Деталь силовой брони. Для питания надетой силовой брони нужен ядерный блок.'
    elif any(token in n.lower() for token in ('helmet','helm','hood','mask','cowl','cap')):
        item['description'] = 'Головной элемент одежды или брони. Параметры сопротивления зависят от конкретной модели и установленных модификаций.'
    else:
        item['description'] = 'Элемент одежды или брони. Точные значения защиты зависят от варианта предмета и модификаций.'
    if n == "Vengeance":
        item['stats'] = power_stats['T-60 Right Leg']
        item['requiresAmmoId'] = 'fusion-core'
        item['idWarning'] = 'Form ID совпадает с базовой правой ногой T-60. Консоль может выдать обычную деталь без уникального легендарного эффекта.'
    if n == "Tessa's Fist":
        item['stats'] = power_stats['Raider Power Right Arm']
        item['idWarning'] = 'Form ID совпадает с базовой правой рукой силовой брони рейдеров. При выдаче через player.additem может появиться обычная деталь без уникального эффекта.'
        item['description'] = 'Уникальная правая рука силовой брони рейдеров.'
        item['requiresAmmoId'] = 'fusion-core'

ammo=[]
for line in ammo_raw.strip().splitlines():
    if not line.strip(): continue
    name, raw_id, kind, description = [p.strip() for p in line.split('|',3)]
    dlc='DLC Code' in raw_id
    if dlc:
        suffix=raw_id.split('+',1)[1].strip().upper().zfill(6)
        item_id=None; id_label='XX'+suffix
    elif raw_id.lower() == 'varies':
        item_id=None; id_label='Зависит от типа'
    else:
        item_id=raw_id.upper(); id_label=item_id
    row = {
        'id':slug(name), 'name':name, 'category':'ammo', 'itemId':item_id, 'idLabel':id_label,
        'dlc':dlc, 'ammoType':kind, 'description':description, 'imageQuery':None,
        'sourceUrl':'https://falloutcheats.com/items/ammunition'
    }
    if item_id and item_id.startswith('FE'):
        row['idWarning'] = 'Form ID использует диапазон FE лёгкого плагина: индекс плагина может отличаться в зависимости от установки. Для точного кода проверь в игре: help "40mm Fragmentation Grenade" 4.'
    ammo.append(row)

commands = [
 {'id':'tgm','name':'Бессмертие / режим Бога','command':'tgm','description':'Переключает режим Бога: здоровье и боезапас не заканчиваются, персонаж не получает обычный урон. Повторный ввод отключает режим.'},
 {'id':'tcl','name':'Отключить столкновения','command':'tcl','description':'Переключает прохождение сквозь стены и объекты. Повторный ввод возвращает столкновения.'},
 {'id':'tai','name':'Отключить ИИ','command':'tai','description':'Переключает искусственный интеллект NPC. Может останавливать поведение персонажей и существ.'},
 {'id':'tcai','name':'Отключить боевой ИИ','command':'tcai','description':'Переключает боевое поведение ИИ. Используй осторожно рядом с активными боями.'},
 {'id':'tdetect','name':'Невидимость для NPC','command':'tdetect','description':'Переключает обнаружение игрока NPC.'},
 {'id':'tfc','name':'Свободная камера','command':'tfc','description':'Переключает режим свободной камеры.'},
 {'id':'tfc1','name':'Свободная камера с паузой','command':'tfc 1','description':'Свободная камера с заморозкой игрового времени.'},
 {'id':'tm','name':'Скрыть интерфейс','command':'tm','description':'Переключает отображение интерфейса. Повторный ввод возвращает HUD.'},
 {'id':'tmm1','name':'Открыть все маркеры карты','command':'tmm 1','description':'Показывает все маркеры карты.'},
 {'id':'tmm0','name':'Скрыть маркеры карты','command':'tmm 0','description':'Отключает отображение маркеров карты.'},
 {'id':'unlock','name':'Открыть выбранный замок','command':'unlock','description':'Сначала открой консоль и выбери курсором дверь, контейнер или терминал, затем введи команду.'},
 {'id':'lock','name':'Закрыть выбранный объект','command':'lock','description':'Работает с выбранной дверью, контейнером или терминалом.'},
 {'id':'kill','name':'Убить выбранную цель','command':'kill','description':'Выбери NPC или существо курсором в консоли, затем выполни команду.'},
 {'id':'killall','name':'Убить всех рядом','command':'killall','description':'Убивает большинство живых существ в текущей ячейке. Используй осторожно: можно задеть важных NPC.'},
 {'id':'resurrect','name':'Воскресить цель','command':'resurrect','description':'Выбери труп NPC курсором и введи команду.'},
 {'id':'player-additem','name':'Выдать предмет','command':'player.additem [ID] [количество]','description':'Выдаёт предмет по Form ID. Например: player.additem 0001F276 250.'},
 {'id':'player-setlevel','name':'Установить уровень','command':'player.setlevel [уровень]','description':'Устанавливает уровень персонажа. Перед изменением сделай отдельное сохранение.'},
 {'id':'player-modav','name':'Изменить параметр персонажа','command':'player.modav [параметр] [значение]','description':'Изменяет значение указанного игрового параметра (например, carryweight).'},
 {'id':'player-setav','name':'Установить параметр персонажа','command':'player.setav [параметр] [значение]','description':'Устанавливает значение игрового параметра напрямую.'},
 {'id':'set-timescale','name':'Изменить скорость времени','command':'set timescale to [число]','description':'Меняет соотношение игрового времени и реального. Значение 20 — стандартная скорость.'},
 {'id':'showlooksmenu','name':'Редактор внешности','command':'showlooksmenu player 1','description':'Открывает редактор внешности персонажа. Не меняй расу/скелет при наличии модификаций без резервного сохранения.'},
 {'id':'player-inventory','name':'Показать инвентарь','command':'player.showinventory','description':'Показывает предметы в инвентаре и их Form ID.'},
 {'id':'help','name':'Найти Form ID по названию','command':'help "[название предмета]" 4','description':'Ищет объекты по названию. Полезно для DLC: найди точный Form ID в своей загрузке.'},
]

# Список команд выдачи предметов в карточке боеприпасов и связанных предметов.
for a in ammo:
    if a['itemId']:
        a['command'] = f"player.additem {a['itemId']} [количество]"
    elif a['dlc']:
        a['command'] = f"player.additem {a['idLabel']} [количество]"
    else:
        a['command'] = None

# Команда выдачи в карточках оружия и брони генерируется из поля itemId / idLabel.
all_items = weapons + armor + ammo

# Связываем боеприпасы оружия по названию, чтобы в карточке можно было перейти к патрону.
ammo_by_name={a['name'].lower():a['id'] for a in ammo}
for w in weapons:
    if w.get('stats',{}).get('ammo'):
        w['ammoLinkId'] = ammo_by_name.get(w['stats']['ammo'].lower())

# Проверка ссылок от силовой брони к ядерному блоку.

out = {
    'meta': {
        'title':'Fallout 4 — личная база Пустоши',
        'schemaVersion':1,
        'generatedFrom':'Открытые справочники ID; состав базы фиксируется в JSON репозитория.',
        'notes':[
            'Значения XX в Form ID обозначают изменяемый префикс DLC из порядка загрузки плагинов.',
            'Базовый урон оружия показан без модификаций, эффектов, перков и сопротивлений цели.',
            'Характеристики не масштабируются автоматически с уровнем игрока; улучшения создаются на верстаке и/или зависят от варианта предмета.'
        ]
    },
    'commands':commands,
    'weapons':weapons,
    'armor':armor,
    'ammo':ammo,
    'sources':[
      {'label':'Fallout Cheats — Weapons IDs','url':'https://falloutcheats.com/items/weapon'},
      {'label':'Fallout Cheats — Armor IDs','url':'https://falloutcheats.com/items/armor'},
      {'label':'Fallout Cheats — Ammunition IDs','url':'https://falloutcheats.com/items/ammunition'},
      {'label':'EIP Gaming — Fallout 4 Weapons Guide','url':'https://eip.gg/fallout4/guides/weapons-guide/'},
      {'label':"Carl's Fallout 4 Guide — Pistols stats",'url':'https://www.carls-fallout-4-guide.com/weapons/pistols.php'},
      {'label':'Prima Games — Power Armor stats','url':'https://primagames.com/eguides/fallout-4-eguide/inv/apparel/power-armor'}
    ]
}

(ROOT/'data'/'db.json').write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding='utf-8')
print(f"Сформировано: weapons={len(weapons)}, armor={len(armor)}, ammo={len(ammo)}, commands={len(commands)}")
