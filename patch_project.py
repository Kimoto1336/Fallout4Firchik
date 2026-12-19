"""Дополняет базовую БД проверенными DLC-ID, квестовыми пометками и связями.

Запускать после build_data.py. Повторный запуск безопасен: записи обновляются по slug.
"""
from pathlib import Path
import json
import gzip

ROOT = Path(__file__).parent
DB_PATH = ROOT / 'data' / 'db.json'
db = json.loads(DB_PATH.read_text(encoding='utf-8'))

# Стандартный порядок шести официальных DLC в чистой установке без модов.
# При пользовательских плагинах / Creation Club реальный индекс нужно проверить в игре.
DLC = {
    'Automatron': {'prefix': '01', 'url': 'https://falloutcheats.com/items/automatron'},
    'Wasteland Workshop': {'prefix': '02', 'url': 'https://falloutcheats.com/items/wasteland-workshop'},
    'Far Harbor': {'prefix': '03', 'url': 'https://falloutcheats.com/items/far-harbor'},
    'Contraptions Workshop': {'prefix': '04', 'url': 'https://steamcommunity.com/sharedfiles/filedetails/?id=555234708'},
    'Vault-Tec Workshop': {'prefix': '05', 'url': 'https://falloutcheats.com/items/vault-tec-workshop'},
    'Nuka-World': {'prefix': '06', 'url': 'https://falloutcheats.com/items/nuka-world'},
}

# Название каждого уже существующего DLC-предмета связано с конкретным дополнением.
ASSIGNMENTS = {
    'Automatron': {
        'weapons': {'Salvaged Assaultron Head', 'Tesla Rifle', 'Assaultron Blade', 'Mr. Handy Buzz Blade'},
        'armor': {
            'Robot Chest Piece', 'Robot Left Arm', 'Robot Right Arm', 'Robot Left Leg', 'Robot Right Leg',
            'Assaultron Helmet', 'Eyebot Helmet', "Mechanist's Helmet", 'Sentry Bot Helmet',
            'Tesla T-60 Torso', 'Tesla T-60 Left Arm', 'Tesla T-60 Right Arm',
        },
        'ammo': set(),
    },
    'Far Harbor': {
        'weapons': {
            "December's Child", 'Lever-action Rifle', 'Lucky Eddy', 'Old Reliable', 'Radium Rifle',
            'Kiloton Radium Rifle', 'Radical Conversion', 'The Striker', 'Sergeant Ash', 'Harpoon Gun',
            "Admiral's Friend", "Skipper's Last Stand", "Defender's Harpoon Gun", 'Bear Trap',
            'Bleeding Bear Trap', 'Caltrops', 'Poisoned Caltrops', 'The Harvester', 'Fencebuster',
            'Pole Hook', 'Bloodletter', 'The Fish Catcher', "Atom's Judgement", 'Meat Hook', "Butcher's Hook",
        },
        'armor': {
            'Trapper Chest Piece', 'Trapper Left Arm', 'Trapper Right Arm', 'Trapper Left Leg', 'Trapper Right Leg',
            'Assault Marine Armor Helmet', "Inquisitor's Cowl", 'Lobster Trap Helmet',
            'Marine Tactical Helmet', 'Super Mutant Bearskin Outfit', 'Marine Armor Chest Piece',
            'Marine Armor Left Arm', 'Marine Armor Right Arm', 'Marine Armor Left Leg', 'Marine Armor Right Leg',
            'Marine Wetsuit', "Robes of Atom's Devoted",
        },
        'ammo': {'.45-70', 'Harpoon', 'Modified Bowling Ball'},
    },
    'Nuka-World': {
        'weapons': {
            'Western Revolver', 'Handmade Rifle', 'Nuka-nuke Launcher', 'Aeternus', "Hub's Alien Blaster",
            'Thirst Zapper', 'Acid Soaker', 'Fragmentation Grenade MIRV', 'Smart Fragmentation Grenade',
            'Fury Grenade', 'Persuasion Grenade', 'Predator Grenade', 'Nuka Cherry Grenade',
            'Nuka Quantum Grenade', 'Sword of Wonders', 'Disciples Blade', 'Throatslicer',
            "Cito's Shiny Slugger", 'Commie Whacker', 'The Problem Solver',
        },
        'armor': {
            'Disciples Hood', 'Disciples Spiked Helmet', 'Disciples Metal Chest Piece',
            'Disciples Strapped Chest Piece', 'Disciples Metal Left Arm', 'Disciples Metal Right Arm',
            'Disciples Spiked Left Arm', 'Disciples Spiked Right Arm', 'Disciples Strapped Left Arm',
            'Disciples Strapped Right Arm', 'Disciples Wrapped Left Arm', 'Disciples Wrapped Right Arm',
            'Disciples Metal Left Leg', 'Disciples Metal Right Leg', 'Disciples Spiked Left Leg',
            'Disciples Spiked Right Leg', 'Disciples Strapped Left Leg', 'Disciples Strapped Right Leg',
            'Disciples Wrapped Left Leg', 'Disciples Wrapped Right Leg', 'Operators Belted Chest Piece', 'Operators Chest Piece',
            'Operators Heavy Chest Piece', 'Operators Left Arm', 'Operators Right Arm', 'Operators Left Armband',
            'Operators Right Armband', 'Operators Heavy Left Arm', 'Operators Heavy Right Arm',
            'Operators Heavy Left Bracer', 'Operators Heavy Right Bracer', 'Operators Left Leg',
            'Operators Right Leg', 'Operators Heavy Left Leg', 'Operators Heavy Right Leg',
            'Operators Heavy Left Leg Guard', 'Operators Heavy Right Leg Guard', 'Pack Moose Helmet',
            'Pack Feather Necklace', 'Pack Necklace', 'Pack Shawl', 'Yao-guai Finger Necklace',
            'Pack Stuffed Chest Piece', 'Pack Chest Armor', 'Pack Left Bracer', 'Pack Right Bracer',
            'Pack Left Arm', 'Pack Right Arm', 'Pack Stuffed Left Leg', 'Pack Stuffed Right Leg',
            'Pack Bone Left Leg', 'Pack Right Bone Leg', 'Disciples Banded Helmet', 'Disciples Bladed Helmet',
            'Disciples Cowl', 'Disciples Head Covering', 'Pack Beanie and Crow Mask', 'Pack Buffalo Helmet',
            'Pack Carnival Mask', 'Pack Crow Mask', 'Pack Deer Mask', 'Pack Elephant Helmet',
            'Pack Helmet', 'Pack Horned Helm', 'Pack Jaguar Helmet', 'Pack Masked Helm',
            'Pack Moose Helmet (Nuka-World)', 'Spacesuit Costume Helmet', 'Shock Collar',
        },
        'ammo': {'7.62mm'},
    },
}

# Новые предметы, отсутствовавшие в исходном списке. DLC-ID задаются через XX,
# а ниже конвертируются в стандартные шестизначные суффиксы + индекс DLC.
EXTRA_WEAPONS = [
    {
        'id': 'the-problem-solver', 'name': 'The Problem Solver', 'idLabel': 'XX036C24',
        'dlc': True, 'description': 'Уникальная автоматическая Handmade Rifle с эффектом Furious: последовательные попадания по одной цели увеличивают урон.',
        'questReward': True, 'questName': 'An Ambitious Plan',
        'imageQuery': 'The Problem Solver Fallout 4 Nuka World',
        'sourceUrl': 'https://www.gamerguides.com/fallout-4/database/weapons/rifles/the-problem-solver',
        'stats': {'damage': 57, 'ammo': '7.62mm', 'fireRate': 113, 'range': 185, 'accuracy': 74, 'magazine': 75, 'weight': 22, 'value': 675},
    },
]

EXTRA_ARMOR = [
    {
        'id': 'mechanists-armor', 'name': "Mechanist's Armor", 'idLabel': 'XX008BC1', 'dlc': True,
        'description': 'Уникальный костюм Механиста. Получается после завершения сюжетной линии Automatron.',
        'questReward': True, 'questName': 'Restoring Order',
        'specialEffect': 'Снижает получаемый урон от роботов на 15%.',
        'imageQuery': "Mechanist's Armor Fallout 4", 'sourceUrl': 'https://falloutcheats.com/items/automatron',
    },
    {
        'id': 'acadia-shield', 'name': "Acadia's Shield", 'idLabel': 'XX00CC05', 'dlc': True,
        'description': 'Уникальная нагрудная броня А́кадии. Награда за сохранение секрета Димы в Far Harbor.',
        'questReward': True, 'questName': 'The Way Life Should Be',
        'imageQuery': "Acadia's Shield Fallout 4", 'sourceUrl': 'https://gameranx.com/features/id/55286/article/fallout-4-dlc-item-console-codes-weapons-armor-cheats/',
        'stats': {'damageResistance': 39, 'energyResistance': 44, 'weight': 17},
    },
    {
        'id': 'atoms-bulwark', 'name': "Atom's Bulwark", 'idLabel': 'XX022601', 'dlc': True,
        'description': 'Уникальная броня Детей Атома, выдаваемая за выполнение задания Far Harbor.',
        'questReward': True, 'questName': 'Cleansing the Land',
        'imageQuery': "Atom's Bulwark Fallout 4", 'sourceUrl': 'https://gameranx.com/features/id/55286/article/fallout-4-dlc-item-console-codes-weapons-armor-cheats/',
    },
    {
        'id': 'captains-hat', 'name': "The Captain's Hat", 'idLabel': 'XX04B9B3', 'dlc': True,
        'description': 'Фуражка капитана, награда за задание Rite of Passage.',
        'questReward': True, 'questName': 'Rite of Passage',
        'imageQuery': "The Captain's Hat Fallout 4", 'sourceUrl': 'https://www.gamerguides.com/fallout-4/database/add-on-quests/far-harbor/rite-of-passage',
    },
    {
        'id': 'rescue-diver-suit', 'name': 'Rescue Diver Suit', 'idLabel': 'XX04885A', 'dlc': True,
        'description': 'Костюм для подводного исследования. Награда за задание The Changing Tide.',
        'questReward': True, 'questName': 'The Changing Tide',
        'specialEffect': 'Позволяет дышать под водой.',
        'imageQuery': 'Rescue Diver Suit Fallout 4', 'sourceUrl': 'https://www.gamerguides.com/fallout-4/database/add-on-quests/far-harbor/the-changing-tide',
    },
    {
        'id': 'marine-armor-chest-piece', 'name': 'Marine Armor Chest Piece', 'idLabel': 'XX009E5B', 'dlc': True,
        'description': 'Нагрудная часть комплекта Marine Armor из Far Harbor. Базовый Form ID общий для нескольких вариантов комплекта.',
        'questReward': True, 'questName': 'Best Left Forgotten — Marine Armor Shipments',
        'imageQuery': 'Marine Armor Chest Piece Fallout 4 Far Harbor', 'sourceUrl': 'https://www.gamepur.com/guides/how-to-get-the-marine-armor-set-in-fallout-4',
    },
    {
        'id': 'marine-armor-left-arm', 'name': 'Marine Armor Left Arm', 'idLabel': 'XX009E56', 'dlc': True,
        'description': 'Левая рука комплекта Marine Armor из Far Harbor. Вариант брони зависит от найденного груза.',
        'questReward': True, 'questName': 'Best Left Forgotten — Marine Armor Shipments',
        'imageQuery': 'Marine Armor Left Arm Fallout 4 Far Harbor', 'sourceUrl': 'https://www.gamepur.com/guides/how-to-get-the-marine-armor-set-in-fallout-4',
    },
    {
        'id': 'marine-armor-right-arm', 'name': 'Marine Armor Right Arm', 'idLabel': 'XX009E57', 'dlc': True,
        'description': 'Правая рука комплекта Marine Armor из Far Harbor. Вариант брони зависит от найденного груза.',
        'questReward': True, 'questName': 'Best Left Forgotten — Marine Armor Shipments',
        'imageQuery': 'Marine Armor Right Arm Fallout 4 Far Harbor', 'sourceUrl': 'https://www.gamepur.com/guides/how-to-get-the-marine-armor-set-in-fallout-4',
    },
    {
        'id': 'marine-armor-left-leg', 'name': 'Marine Armor Left Leg', 'idLabel': 'XX009E59', 'dlc': True,
        'description': 'Левая нога комплекта Marine Armor из Far Harbor. Вариант брони зависит от найденного груза.',
        'questReward': True, 'questName': 'Best Left Forgotten — Marine Armor Shipments',
        'imageQuery': 'Marine Armor Left Leg Fallout 4 Far Harbor', 'sourceUrl': 'https://www.gamepur.com/guides/how-to-get-the-marine-armor-set-in-fallout-4',
    },
    {
        'id': 'marine-armor-right-leg', 'name': 'Marine Armor Right Leg', 'idLabel': 'XX009E5A', 'dlc': True,
        'description': 'Правая нога комплекта Marine Armor из Far Harbor. Вариант брони зависит от найденного груза.',
        'questReward': True, 'questName': 'Best Left Forgotten — Marine Armor Shipments',
        'imageQuery': 'Marine Armor Right Leg Fallout 4 Far Harbor', 'sourceUrl': 'https://www.gamepur.com/guides/how-to-get-the-marine-armor-set-in-fallout-4',
    },
    {
        'id': 'marine-wetsuit', 'name': 'Marine Wetsuit', 'idLabel': 'XX03A556', 'dlc': True,
        'description': 'Подводный костюм из Far Harbor, находится вместе с комплектом Marine Armor.',
        'questReward': False, 'imageQuery': 'Marine Wetsuit Fallout 4 Far Harbor',
        'sourceUrl': 'https://downufiles802.weebly.com/fallout-4-marine-recon-armor.html',
    },
    {
        'id': 'robes-of-atoms-devoted', 'name': "Robes of Atom's Devoted", 'idLabel': 'XX0247C8', 'dlc': True,
        'description': 'Одеяние Детей Атома. Выдаётся после ритуала вступления в их общину.',
        'questReward': True, 'questName': 'Visions in the Fog',
        'imageQuery': "Robes of Atom's Devoted Fallout 4", 'sourceUrl': 'https://mmo4ever.com/fallout4/quests/visions-in-the-fog/',
    },
    {
        'id': 'vault-88-jumpsuit', 'name': 'Vault 88 Jumpsuit', 'idLabel': 'XX0042AE', 'dlc': True,
        'description': 'Форма жителей Убежища 88 из Vault-Tec Workshop.',
        'questReward': False, 'imageQuery': 'Vault 88 Jumpsuit Fallout 4',
        'sourceUrl': 'https://falloutcheats.com/items/vault-tec-workshop',
    },
    {
        'id': 'silver-shroud-costume', 'name': 'Silver Shroud Costume', 'itemId': '0014E58B', 'idLabel': '0014E58B', 'dlc': False,
        'description': 'Костюм Серебряного Плаща, используемый в одноимённой цепочке заданий.',
        'questReward': True, 'questName': 'The Silver Shroud',
        'imageQuery': 'Silver Shroud Costume Fallout 4', 'sourceUrl': 'https://falloutcheats.com/items/clothing',
    },
    {
        'id': 'silver-shroud-hat', 'name': 'Silver Shroud Hat', 'itemId': '0014E58E', 'idLabel': '0014E58E', 'dlc': False,
        'description': 'Шляпа Серебряного Плаща для тематического комплекта из задания.',
        'questReward': True, 'questName': 'The Silver Shroud',
        'imageQuery': 'Silver Shroud Hat Fallout 4', 'sourceUrl': 'https://falloutcheats.com/items/clothing',
    },
]

EXTRA_AMMO = [
    ('paintball-blue', 'Blue Paintball', 'XX000D92'),
    ('paintball-green', 'Green Paintball', 'XX000D95'),
    ('paintball-red', 'Red Paintball', 'XX000D96'),
    ('paintball-orange', 'Orange Paintball', 'XX000D97'),
    ('paintball-glow', 'Glow Paintball', 'XX000D98'),
    ('paintball-white', 'White Paintball', 'XX000D99'),
    ('paintball-yellow', 'Yellow Paintball', 'XX000D9A'),
]

# Все DLC-записи получают полный восьмизначный код для типового порядка загрузки.
name_to_dlc = {}
for dlc_name, by_type in ASSIGNMENTS.items():
    for kind, names in by_type.items():
        for name in names:
            name_to_dlc[(kind, name)] = dlc_name
for row in EXTRA_WEAPONS:
    name_to_dlc[('weapons', row['name'])] = 'Nuka-World'
for row in EXTRA_ARMOR:
    if row.get('dlc'):
        if row['name'] in {'Marine Armor Chest Piece', 'Marine Armor Left Arm', 'Marine Armor Right Arm', 'Marine Armor Left Leg', 'Marine Armor Right Leg', 'Marine Wetsuit', "Robes of Atom's Devoted"}:
            name_to_dlc[('armor', row['name'])] = 'Far Harbor'
        elif row['name'] == 'Vault 88 Jumpsuit':
            name_to_dlc[('armor', row['name'])] = 'Vault-Tec Workshop'
        elif row['name'] == "Mechanist's Armor":
            name_to_dlc[('armor', row['name'])] = 'Automatron'
        else:
            name_to_dlc[('armor', row['name'])] = 'Far Harbor'
for _, name, _ in EXTRA_AMMO:
    name_to_dlc[('ammo', name)] = 'Contraptions Workshop'

# Вносим дополнительные записи без повторения при повторном запуске скрипта.
def upsert(kind, record):
    existing = next((row for row in db[kind] if row['id'] == record['id']), None)
    if existing:
        existing.update(record)
    else:
        db[kind].append(record)

for record in EXTRA_WEAPONS:
    upsert('weapons', record)
for record in EXTRA_ARMOR:
    upsert('armor', record)
for slug, name, label in EXTRA_AMMO:
    upsert('ammo', {
        'id': slug, 'name': name, 'category': 'ammo', 'itemId': None,
        'idLabel': label, 'dlc': True, 'ammoType': 'развлекательные / производственные',
        'description': 'Цветной шарик для стрельбища и механизмов Contraptions Workshop. Не является боевым патроном.',
        'questReward': False, 'imageQuery': f'{name} Fallout 4',
        'sourceUrl': 'https://steamcommunity.com/sharedfiles/filedetails/?id=555234708',
    })

# Назначаем DLC-префиксы существующим и новым DLC-записям.
for kind in ('weapons', 'armor', 'ammo'):
    for item in db[kind]:
        if not item.get('dlc'):
            continue
        dlc_name = name_to_dlc.get((kind, item['name']))
        if not dlc_name:
            raise ValueError(f"Не указан DLC для записи: {kind}/{item['name']}")
        cfg = DLC[dlc_name]
        label = item.get('idLabel') or ''
        # Разрешаем как исходный шаблон XX......, так и полный код после предыдущего запуска.
        if kind == 'weapons' and item['name'] == "Hub's Alien Blaster":
            item.update({'dlcName': dlc_name, 'dlcPrefix': cfg['prefix'], 'dlcSuffix': None})
            continue
        if label.upper().startswith('XX'):
            suffix = label[2:].upper()
        elif len(label) == 8 and label[:2] == cfg['prefix']:
            suffix = label[2:].upper()
        else:
            raise ValueError(f"Некорректный DLC Form ID: {kind}/{item['name']} -> {label}")
        if len(suffix) != 6 or any(char not in '0123456789ABCDEF' for char in suffix):
            raise ValueError(f"Некорректный DLC-суффикс: {kind}/{item['name']} -> {label}")
        full_id = cfg['prefix'] + suffix
        item.update({
            'dlcName': dlc_name, 'dlcPrefix': cfg['prefix'], 'dlcSuffix': suffix,
            'idLabel': full_id, 'itemId': full_id, 'sourceUrl': item.get('sourceUrl') or cfg['url'],
            'idWarning': (
                f"Стандартный Form ID для чистой установки со всеми официальными DLC: {full_id}. "
                "Если установлен Creation Club или моды, меняющие порядок плагинов, проверь точный код в игре: "
                f'help "{item["name"]}" 4.'
            ),
        })

# Известные ошибки в исходных открытых списках.
for item in db['weapons']:
    if item['name'] == "Overseer's Guardian":
        item.update({
            'itemId': '001F61E7', 'idLabel': '001F61E7',
            'idWarning': 'Исправленный Form ID уникального варианта Overseer\'s Guardian. Код 000DF42E относится к обычной Combat Rifle.',
            'sourceUrl': 'https://www.oyungunlugu.com/en/cheats/fallout-4/weapons',
        })
    elif item['name'] == 'Final Judgment':
        item.update({
            'itemId': '00225ABE', 'idLabel': '00225ABE',
            'idWarning': 'Для Final Judgment используется 00225ABE. Код 00075FE4 относится к Fusion Core, а не к этому оружию.',
            'sourceUrl': 'https://fallout-wiki.com/Jugement_dernier_%28Fallout_4%29',
        })
    elif item['name'] == "Hub's Alien Blaster":
        # Два открытых справочника дают нулевой DLC-суффикс; не выдаём его как рабочий Form ID.
        item.update({
            'itemId': None, 'idLabel': 'ID не подтверждён',
            'idWarning': 'Публичные списки дают нулевой суффикс 000000, который не подтверждён как Form ID уникальной пушки. Проверь точную запись в игре: help "Hub\'s Alien Blaster" 4.',
            'dlcPrefix': None, 'dlcSuffix': None,
        })

# FE — Form ID лёгкого плагина / Creation Club: без точного индекса не копируем команду.
for item in db['ammo']:
    if item['name'] == '40mm Fragmentation Grenade':
        item.update({
            'itemId': None, 'idLabel': 'FE / ESL', 'dlc': False,
            'contentType': 'ESL / Creation Club', 'command': None,
            'idWarning': 'Код использует диапазон FE лёгкого плагина и зависит от конкретного Creation Club / ESL-модуля. Найди точный ID в игре: help "40mm Fragmentation Grenade" 4.',
        })

# Звёздочка — предмет выдаётся как награда или непосредственно добывается в рамках квеста.
QUEST_WEAPONS = {
    "Eddie's Peace": 'Long Time Coming',
    "Kellogg's Pistol": 'Reunions',
    'Deliverer': 'Tradecraft',
    'The Last Minute': 'Old Guns (покупка после завершения задания)',
    'Reba II': 'Barney Rook / Big Game Hunt',
    'Righteous Authority': 'Call to Arms',
    'Silver Submachine Gun': 'The Silver Shroud',
    'Wazer Wifle': 'Сюжетная линия / награда Шона',
    'Final Judgment': 'Сюжетная развязка Братства Стали',
    "Lorenzo's Artifact Gun": 'The Secret of Cabot House',
    "Zao's Sword": 'Here There Be Monsters',
    "Pickman's Blade": "Pickman's Gift",
    "Shem Drowne Sword": 'The Gilded Grasshopper',
    'Ashmaker': 'The Big Dig (если поддержать Fahrenheit)',
    'Broadsider': 'Last Voyage of the U.S.S. Constitution',
    'Homing Beacon': 'Here There Be Monsters',
    'Deathclaw Gauntlet': "Devil's Due",
    'Aeternus': 'Amoral Combat',
    'Nuka-nuke Launcher': 'Cappy in a Haystack',
    "Cito's Shiny Slugger": 'Safari Adventure',
    'The Problem Solver': 'An Ambitious Plan',
    "Hub's Alien Blaster": 'Trip to the Stars',
    'Thirst Zapper': 'Taken for a Ride',
    "Atom's Judgement": 'The Heretic',
    "Skipper's Last Stand": 'Shipbreaker',
    'Bloodletter': 'Blood Tide',
}
for item in db['weapons']:
    if item['name'] in QUEST_WEAPONS:
        item['questReward'] = True
        item['questName'] = QUEST_WEAPONS[item['name']]

# Награды и предметы, добываемые в ходе квестов.
QUEST_ARMOR = {
    "Inquisitor's Cowl": 'Witch Hunt',
    "Mechanist's Armor": 'Restoring Order',
    "Mechanist's Helmet": 'Restoring Order',
    "Acadia's Shield": 'The Way Life Should Be',
    "Atom's Bulwark": 'Cleansing the Land',
    "The Captain's Hat": 'Rite of Passage',
    'Rescue Diver Suit': 'The Changing Tide',
    "Robes of Atom's Devoted": 'Visions in the Fog',
    'Silver Shroud Costume': 'The Silver Shroud',
    'Silver Shroud Hat': 'The Silver Shroud',
    'Marine Armor Chest Piece': 'Best Left Forgotten — Marine Armor Shipments',
    'Marine Armor Left Arm': 'Best Left Forgotten — Marine Armor Shipments',
    'Marine Armor Right Arm': 'Best Left Forgotten — Marine Armor Shipments',
    'Marine Armor Left Leg': 'Best Left Forgotten — Marine Armor Shipments',
    'Marine Armor Right Leg': 'Best Left Forgotten — Marine Armor Shipments',
}
for item in db['armor']:
    if item['name'] in QUEST_ARMOR:
        item['questReward'] = True
        item['questName'] = QUEST_ARMOR[item['name']]

# Не дублируем старую запись Mechanist's Helmet: объединяем свойства в ней.
mechanist_helmets = [row for row in db['armor'] if row['name'] == "Mechanist's Helmet"]
if len(mechanist_helmets) > 1:
    keep = mechanist_helmets[0]
    for duplicate in mechanist_helmets[1:]:
        if duplicate is not keep:
            db['armor'].remove(duplicate)
    keep.update({'questReward': True, 'questName': 'Restoring Order'})

# Связываем новые записи оружия с боеприпасами по точному названию.
ammo_by_name = {row['name'].casefold(): row['id'] for row in db['ammo']}
for weapon in db['weapons']:
    ammo_name = (weapon.get('stats') or {}).get('ammo')
    if ammo_name and ammo_name.casefold() in ammo_by_name:
        weapon['ammoLinkId'] = ammo_by_name[ammo_name.casefold()]

# Все детали силовой брони должны вести на карточку ядерного блока.
for armor in db['armor']:
    armor_name = armor['name'].casefold()
    if (armor_name.startswith(('raider power', 't-45', 't-51', 't-60', 'x-01', 'tesla t-60'))
            or armor_name == "tessa's fist"):
        armor['requiresAmmoId'] = 'fusion-core'

# Пересобираем команду выдачи только из проверенного восьмизначного Form ID.
for kind in ('weapons', 'armor', 'ammo'):
    for item in db[kind]:
        item_id = item.get('itemId')
        if item_id and len(item_id) == 8 and all(c in '0123456789ABCDEF' for c in item_id.upper()):
            item['command'] = f"player.additem {item_id} [количество]"
        else:
            item['command'] = None

# Полная карта официальных DLC. В некоторых наборах нет оружия, брони или патронов.
db['meta']['schemaVersion'] = 3
db['meta']['title'] = 'Fallout 4 — Wasteland Database'
db['meta']['officialDlc'] = [
    {'name': name, 'prefix': info['prefix'], 'url': info['url']} for name, info in DLC.items()
]
db['meta']['notes'] = [
    'Префиксы 01–06 соответствуют обычному порядку шести официальных DLC при чистой загрузке без сторонних модулей.',
    'Creation Club и пользовательские плагины могут смещать индексы Form ID. Для конкретной сборки используй help "название предмета" 4.',
    'DLC, не добавляющие предметов в категории оружия, брони или боеприпасов, всё равно перечислены в метаданных.',
    'Уникальные награды и предметы, получаемые по ходу заданий, отмечены звёздочкой; название задания показано в карточке.',
    'Базовые характеристики не масштабируются автоматически с уровнем персонажа: итог зависит от модификаций, перков, варианта предмета и легендарных эффектов.',
    'Неизвестные или спорные Form ID не превращаются в команды выдачи.',
]

db['sources'] += [
    {'label': 'Fallout Cheats — Automatron IDs', 'url': 'https://falloutcheats.com/items/automatron'},
    {'label': 'Fallout Cheats — Far Harbor IDs', 'url': 'https://falloutcheats.com/items/far-harbor'},
    {'label': 'Fallout Cheats — Nuka-World IDs', 'url': 'https://falloutcheats.com/items/nuka-world'},
    {'label': 'Fallout Cheats — Vault-Tec Workshop IDs', 'url': 'https://falloutcheats.com/items/vault-tec-workshop'},
    {'label': 'Gamer Guides — The Problem Solver', 'url': 'https://www.gamerguides.com/fallout-4/database/weapons/rifles/the-problem-solver'},
    {'label': 'Gamer Guides — The Problem Solver quest reward', 'url': 'https://www.gamerguides.com/fallout-4/database/add-on-quests/nuka-world'},
    {'label': 'Gamepur — Marine Armor set', 'url': 'https://www.gamepur.com/guides/how-to-get-the-marine-armor-set-in-fallout-4'},
    {'label': 'Steam Community — Fallout 4 DLC ID and Contraptions ammo list', 'url': 'https://steamcommunity.com/sharedfiles/filedetails/?id=555234708'},
    {'label': 'MMO4Ever — Visions in the Fog', 'url': 'https://mmo4ever.com/fallout4/quests/visions-in-the-fog/'},
    {'label': 'Gameranx — Far Harbor clothing and armor', 'url': 'https://gameranx.com/features/id/53967/article/fallout-4-far-harbor-all-new-apparel-armor-locations-guide/'},
    {'label': 'Oyun Gunlugu — Fallout 4 weapon Form IDs', 'url': 'https://www.oyungunlugu.com/en/cheats/fallout-4/weapons'},
    {'label': 'Nukes & Dragons — Fallout 4 database', 'url': 'https://nukesdragons.com/fallout-4/db'},
    {'label': 'Nukes & Dragons — Weapons', 'url': 'https://nukesdragons.com/fallout-4/db/weapons'},
    {'label': 'Nukes & Dragons — Armor', 'url': 'https://nukesdragons.com/fallout-4/db/armor'},
    {'label': 'Nukes & Dragons — Ammunition', 'url': 'https://nukesdragons.com/fallout-4/db/ammo'},
    {'label': 'Fallout Wiki — file license categories', 'url': 'https://fallout-wiki.com/MediaWiki:Licenses'},
    {'label': 'Archives de Vault-Tec — Fallout 4 ammunition artwork category', 'url': 'https://fallout-wiki.com/Catégorie:Munition_de_Fallout_4'},
    {'label': 'Gamer Guides — Terms of Use', 'url': 'https://www.gamerguides.com/terms'},
]
seen = set()
unique_sources = []
for source in db['sources']:
    if source['url'] not in seen:
        seen.add(source['url'])
        unique_sources.append(source)
db['sources'] = unique_sources

# Интегрити-проверки БД и ссылок между предметами.
for kind in ('weapons', 'armor', 'ammo'):
    slugs = [row['id'] for row in db[kind]]
    if len(slugs) != len(set(slugs)):
        raise ValueError(f'Повторяются slug в {kind}')
    for row in db[kind]:
        if row.get('itemId') and (len(row['itemId']) != 8 or any(c not in '0123456789ABCDEF' for c in row['itemId'].upper())):
            raise ValueError(f"Некорректный Form ID: {kind}/{row['name']} -> {row['itemId']}")
        if row.get('dlc') and not row.get('dlcName'):
            raise ValueError(f"Для DLC-предмета не выставлен dlcName: {kind}/{row['name']}")

ammo_ids = {row['id'] for row in db['ammo']}
for row in db['weapons']:
    if row.get('ammoLinkId') and row['ammoLinkId'] not in ammo_ids:
        raise ValueError(f"Не найден связанный боеприпас: {row['name']} -> {row['ammoLinkId']}")
for row in db['armor']:
    if row.get('requiresAmmoId') and row['requiresAmmoId'] not in ammo_ids:
        raise ValueError(f"Не найден расходник силовой брони: {row['name']} -> {row['requiresAmmoId']}")

DB_PATH.write_text(json.dumps(db, ensure_ascii=False, indent=2), encoding='utf-8')
# Готовим сжатую версию для GitHub Pages; клиент распаковывает её через DecompressionStream.
GZ_PATH = DB_PATH.with_suffix(DB_PATH.suffix + '.gz')
GZ_PATH.write_bytes(gzip.compress(DB_PATH.read_bytes(), compresslevel=9, mtime=0))
print('Готово:', {kind: len(db[kind]) for kind in ('weapons', 'armor', 'ammo')}, 'команды:', len(db['commands']))
print('Отметки квестов:', {kind: sum(bool(row.get('questReward')) for row in db[kind]) for kind in ('weapons', 'armor', 'ammo')})
print('Предметы без команды из-за неподтверждённого ID:', [row['name'] for kind in ('weapons', 'armor', 'ammo') for row in db[kind] if row.get('command') is None])
