/* Russian Fallout 4 item names and static artwork URLs.
   English source names stay available for IDs, console commands and bilingual search. */
(() => {
  'use strict';
  const weapons = {
    ".44 Pistol":"Пистолет калибра .44","Eddie's Peace":"Мир Эдди","Kellogg's Pistol":"Пистолет Келлога","The Gainer":"Добытчик","10mm Pistol":"10-мм пистолет","Wastelander's Friend":"Друг Пустоши","Deliverer":"Спаситель","Classic 10mm Pistol":"Классический 10-мм пистолет","Flare Gun":"Сигнальный пистолет","Western Revolver":"Западный револьвер",
    "Assault Rifle":"Штурмовой карабин","December's Child":"Дитя декабря","Overseer's Guardian":"Страж смотрителя","Combat Rifle":"Боевой карабин","Gauss Rifle":"Карабин Гаусса","The Last Minute":"В последнюю минуту","Handmade Rifle":"Самодельный карабин","Hunting Rifle":"Охотничий карабин","Reba":"Реба","Reba II":"Реба II","Tinker Tom Special":"Особый карабин Тинкера Тома","Lever-action Rifle":"Карабин с рычажным затвором","Lucky Eddy":"Счастливчик Эдди","Old Reliable":"Старый надёжный","Radium Rifle":"Радиевый карабин","Kiloton Radium Rifle":"Килотонный радиевый карабин","Radical Conversion":"Радикальное преобразование","Railway Rifle":"Гвоздемёт","Submachine Gun":"Пистолет-пулемёт","Silver Submachine Gun":"Серебряный пистолет-пулемёт","Spray N' Pray":"Жми и молись","Syringer":"Инъекционный карабин",
    "Combat Shotgun":"Боевой дробовик","Justice":"Справедливость","Le Fusil Terribles":"Ужасный дробовик","Double-barrel Shotgun":"Двуствольный дробовик","Pipe Bolt-action":"Гладкоствольный карабин с затвором","Pipe Gun":"Гладкоствол","Pipe Revolver":"Гладкоствольный револьвер","Fat Man":"Толстяк","Big Boy":"Большой парень","The Striker":"Страйкер","Nuka-nuke Launcher":"Ядер-Мёт","Flamer":"Огнемёт","Sergeant Ash":"Сержант Эш","Harpoon Gun":"Гарпуномёт","Admiral's Friend":"Друг адмирала","Skipper's Last Stand":"Последний бой Шкипера","Defender's Harpoon Gun":"Гарпуномёт защитника","Junk Jet":"Мусорная пушка","Minigun":"Миниган","Ashmaker":"Испепелитель","Missile Launcher":"Ракетная установка","Partystarter":"Заводила","Death From Above":"Смерть с небес","Broadsider":"Залп","Institute Laser":"Институтский лазер","Virgil's Rifle":"Карабин Вирджила","Laser Musket":"Лазерный мушкет","Laser Gun":"Лазерное оружие","Old Faithful":"Старая верность","Survivor's Special":"Особое оружие выжившего","Good Intentions":"Добрые намерения","Prototype Up77 \"Limitless Potential\"":"Прототип UP77 «Неограниченный потенциал»","Righteous Authority":"Праведный властелин","Wazer Wifle":"Уазер-райфл","Gatling Laser":"Гатлинг-лазер","Final Judgment":"Последний приговор","Aeternus":"Этернус","Plasma Gun":"Плазменное оружие","Experiment 18-A":"Эксперимент 18-А","Sentinel's Plasmacaster":"Плазмакастер стража","Alien Blaster Pistol":"Пистолет пришельцев","Hub's Alien Blaster":"Пистолет пришельцев из Хаба","Cryolator":"Криолятор","Thirst Zapper":"Жаждоутолитель","Salvaged Assaultron Head":"Снятая голова штурмотрона","Tesla Rifle":"Тесла-карабин","Gamma Gun":"Гамма-пушка","Lorenzo's Artifact Gun":"Артефактная пушка Лоренцо","Zeta Gun":"Зета-пушка","Acid Soaker":"Кислоплюй",
    "Baseball Grenade":"Бейсбольная граната","Cryogenic Grenade":"Криогенная граната","Fragmentation Grenade":"Осколочная граната","Fragmentation Grenade MIRV":"Осколочная граната MIRV","Smart Fragmentation Grenade":"Умная осколочная граната","Hallucigen Gas Grenade":"Газовая граната «Галлюциген»","Fury Grenade":"Граната ярости","Persuasion Grenade":"Граната убеждения","Predator Grenade":"Граната хищника","Homing Beacon":"Наводящий маяк","Institute EM Pulse Grenade":"ЭМИ-граната Института","Molotov Cocktail":"Коктейль Молотова","Nuka Grenade":"Ядер-граната","Nuka Cherry Grenade":"Граната «Ядер-Вишня»","Nuka Quantum Grenade":"Граната «Ядер-Квантум»","Plasma Grenade":"Плазменная граната","Pulse Grenade":"Импульсная граната","Bottlecap Mine":"Мина с крышками","Cryo Mine":"Криогенная мина","Fragmentation Mine":"Осколочная мина","Nuke Mine":"Ядерная мина","Plasma Mine":"Плазменная мина","Pulse Mine":"Импульсная мина","Artillery Smoke Grenade":"Дымовая граната для артиллерии","Institute Beacon":"Маяк Института","Synth Relay Grenade":"Граната вызова синтов","Vertibird Signal Grenade":"Сигнальная граната винтокрыла","Bear Trap":"Капкан","Bleeding Bear Trap":"Кровоточащий капкан","Caltrops":"Калтропы","Poisoned Caltrops":"Отравленные калтропы",
    "Assaultron Blade":"Клинок штурмотрона","Sword of Wonders":"Меч чудес","Zao's Sword":"Меч Цзао","Combat Knife":"Боевой нож","Pickman's Blade":"Клинок Пикмана","Disciples Blade":"Нож Адептов","Throatslicer":"Горлорез","Grognak's Axe":"Топор Грогнака","Machete":"Тесак","Kremvh's Tooth":"Зуб Кремва","Mr. Handy Buzz Blade":"Циркулярный резак Мистера Помощника","Revolutionary Sword":"Меч революционера","Revolutionary's Sword":"Меч революционера","Shem Drowne Sword":"Меч Шема Драуна","Shem Drowne's Sword":"Меч Шема Драуна","Reckoning":"Страшный суд","The Harvester":"Жнец","Shishkebab":"Шиш-кебаб","Switchblade":"Выкидной нож","Baseball Bat":"Бейсбольный биток","2076 World Series Baseball Bat":"Бейсбольный биток Мировой серии 2076","Cito's Shiny Slugger":"Блестящая дубина Цито","Fencebuster":"Фенсбастер","Rockville Slugger":"Роквилльский боксер","Board":"Доска","Commie Whacker":"Молот для комми","Lead Pipe":"Свинцовая труба","Pipe Wrench":"Разводной ключ","Big Jim":"Большой Джим","Pole Hook":"Багор","Bloodletter":"Кровопускатель","The Fish Catcher":"Ловец рыбы","Pool Cue":"Бильярдный кий","Rolling Pin":"Скалка","Security Baton":"Дубинка охраны","Sledgehammer":"Кувалда","Super Sledge":"Супермолот","Atom's Judgement":"Атомное правосудие","Swatter":"Бейсбольная дубина","Tire Iron":"Монтировка","Walking Cane":"Трость","Boxing Glove":"Боксёрская перчатка","Deathclaw Gauntlet":"Перчатка когтя смерти","Knuckles":"Кастет","Meat Hook":"Крюк для мяса","Butcher's Hook":"Мясницкий крюк","Power Fist":"Силовой кастет","The Problem Solver":"Человек, который решает проблемы"
  };
  const ammo = {
    "40mm Fragmentation Grenade":"40-мм осколочная граната",".308 Round":"Патрон калибра .308",".38 Round":"Патрон калибра .38",".44 Round":"Патрон калибра .44",".45 Round":"Патрон калибра .45",".45-70":"Патрон калибра .45-70",".50 Caliber":"Патрон калибра .50","5mm":"5-мм патрон","5.56mm":"Патрон калибра 5,56 мм","7.62mm":"Патрон калибра 7,62 мм","10mm":"10-мм патрон","Shotgun Shell":"Патрон дробовика","2mm EC":"2-мм электромагнитный картридж","Mini Nuke":"Ядерный мини-заряд","Missile":"Ракета","Cannonball":"Пушечное ядро","Plasma Cartridge":"Заряд плазмы","Fusion Cell":"Ядерная батарея","Gamma Round":"Патрон для гамма-пушки","Alien Blaster Round":"Боеприпас для бластера пришельцев","Cryo Cell":"Криогенный заряд","Flamer Fuel":"Топливо для огнемёта","Flare":"Сигнальная ракета","Junk":"Хлам","Syringer Ammo":"Шприцы","Railway Spike":"Железнодорожный гвоздь","Harpoon":"Гарпун","Modified Bowling Ball":"Модифицированный шар для боулинга","Fusion Core":"Ядерный блок","Blue Paintball":"Синий шарик для пейнтбола","Green Paintball":"Зелёный шарик для пейнтбола","Red Paintball":"Красный шарик для пейнтбола","Orange Paintball":"Оранжевый шарик для пейнтбола","Glow Paintball":"Светящийся шарик для пейнтбола","White Paintball":"Белый шарик для пейнтбола","Yellow Paintball":"Жёлтый шарик для пейнтбола"
  };
  const armorExact = {
    "DC Guard Helm":"Шлем охраны Даймонд-сити","DC Guard Heavy Helmet":"Тяжёлый шлем охраны Даймонд-сити","DC Guard Umpire's Pads":"Защитные накладки судьи Даймонд-сити","DC Guard Left Arm Armor":"Броня левой руки охраны Даймонд-сити","DC Guard Right Arm Armor":"Броня правой руки охраны Даймонд-сити","DC Guard Left Shoulder":"Левый наплечник охраны Даймонд-сити","DC Guard Right Shoulder":"Правый наплечник охраны Даймонд-сити","DC Guard Left Forearm":"Левый наруч охраны Даймонд-сити","DC Guard Right Forearm":"Правый наруч охраны Даймонд-сити",
    "Vault-Tec Security Helmet (Dirty)":"Грязный шлем охраны «Волт-Тек»","Vault 81 Security Armor (Dirty)":"Грязная броня охраны Убежища 81","Vault-Tec Security Armor (Vault 111 Dirty)":"Грязная броня охраны Убежища 111","Vault-Tec Security Armor (Vault 111 Clean)":"Чистая броня охраны Убежища 111","Covenant Security Armor":"Броня охраны «Ковенанта»",
    "Assault Gas Mask":"Штурмовая противогазовая маска","Assault Marine Armor Helmet":"Шлем штурмовой брони морской пехоты","Assaultron Helmet":"Шлем штурмотрона","Brotherhood of Steel Hood":"Капюшон Братства Стали","Brown Flight Helmet":"Коричневый лётный шлем","Disciples Banded Helmet":"Полосатый шлем Адептов","Disciples Bladed Helmet":"Шлем Адептов с лезвиями","Disciples Cowl":"Клобук Адептов","Disciples Head Covering":"Головной убор Адептов","Eyebot Helmet":"Шлем эйбота","Flight Helmet":"Лётный шлем","Gas Mask":"Противогаз","Gas Mask with Goggles":"Противогаз с очками","Green Hood":"Зелёный капюшон","Inquisitor's Cowl":"Клобук инквизитора","Lobster Trap Helmet":"Шлем из ловушки для омаров","Marine Tactical Helmet":"Тактический шлем морской пехоты","Mechanist's Helmet":"Шлем Механиста",
    "Pack Beanie and Crow Mask":"Шапка и маска ворона Стаи","Pack Buffalo Helmet":"Шлем буйвола Стаи","Pack Carnival Mask":"Карнавальная маска Стаи","Pack Crow Mask":"Маска ворона Стаи","Pack Deer Mask":"Маска оленя Стаи","Pack Elephant Helmet":"Шлем слона Стаи","Pack Helmet":"Шлем Стаи","Pack Horned Helm":"Рогатый шлем Стаи","Pack Jaguar Helmet":"Шлем ягуара Стаи","Pack Masked Helm":"Маскированный шлем Стаи","Pack Moose Helmet":"Шлем лося Стаи","Pack Moose Helmet (Nuka-World)":"Шлем лося Стаи (Ядер-Мир)",
    "Red Flight Helmet":"Красный лётный шлем","Sack Hood":"Капюшон из мешка","Sack Hood with Hoses":"Капюшон из мешка со шлангами","Sack Hood with Straps":"Капюшон из мешка с ремнями","Security Helmet":"Шлем охраны","Sentry Bot Helmet":"Шлем робота-часового","Spacesuit Costume Helmet":"Шлем скафандра","Synth Field Helmet":"Полевой шлем синта","Synth Helmet":"Шлем синта","Vault-Tec Security Helmet":"Шлем охраны «Волт-Тек»","Yellow Flight Helmet":"Жёлтый лётный шлем",
    "Tessa's Fist":"Кулак Тессы","Vengeance":"Возмездие","Pip-Boy Glove":"Перчатка Пип-Боя","Wedding Ring":"Обручальное кольцо","Shock Collar":"Электрошоковый ошейник","Spiked Muzzle":"Намордник с шипами","Dog Helmet":"Шлем Псины","Chain Dog Collar":"Цепной ошейник Псины","Dog Collar":"Ошейник Псины","Double Dog Collar":"Двойной ошейник Псины","Reinforced Dog Collar":"Усиленный ошейник Псины","Spiked Dog Collar":"Ошипованный ошейник Псины","Dog Armor":"Броня Псины","Heavy Dog Armor":"Тяжёлая броня Псины","Light Dog Armor":"Лёгкая броня Псины",
    "Super Mutant Aviator Cap":"Лётная кепка супермутанта","Super Mutant Bladed Helmet":"Шлем супермутанта с лезвиями","Super Mutant Cage Helmet":"Клетчатый шлем супермутанта","Super Mutant Helmet":"Шлем супермутанта","Super Mutant Chains":"Цепи супермутанта","Super Mutant Chest Harness":"Нагрудная портупея супермутанта","Super Mutant Cowl Armor":"Броня-капюшон супермутанта","Super Mutant Heavy Armor":"Тяжёлая броня супермутанта","Super Mutant Light Body Armor":"Лёгкая броня супермутанта","Super Mutant Shoulder Rags":"Наплечные лоскуты супермутанта","Watcher's Bandage":"Повязка Смотрителя","Super Mutant Arm Guards":"Наручи супермутанта","Super Mutant Bracers":"Браслеты супермутанта","Super Mutant Heavy Gauntlets":"Тяжёлые перчатки супермутанта","Super Mutant Wrist Wraps":"Обмотки запястий супермутанта","Super Mutant Leg Armor":"Защита ног супермутанта","Super Mutant Leg Guards":"Наколенники супермутанта","Super Mutant Waistcloth":"Набедренная повязка супермутанта","Super Mutant Bearskin Outfit":"Одежда супермутанта из медвежьей шкуры",
    "Child Uniform":"Детская форма","Kid's Baseball Cap":"Детская бейсболка","Kid's Dress":"Детское платье","Kid's Pajamas":"Детская пижама","Kid's Shirt and Jeans":"Детская рубашка и джинсы","Nat's Dress":"Платье Нэт","Street Urchin Rags":"Лохмотья уличного беспризорника","Squire's Uniform":"Форма оруженосца","Vault 81 Jumpsuit":"Комбинезон Убежища 81","Mechanist's Armor":"Броня Механиста","Acadia's Shield":"Щит Акадии","Atom's Bulwark":"Оплот Атома","Yao-guai Finger Necklace":"Ожерелье из пальцев яо-гая","The Captain's Hat":"Шляпа Капитана","Rescue Diver Suit":"Костюм водолаза-спасателя","Marine Wetsuit":"Гидрокостюм морской пехоты","Robes of Atom's Devoted":"Одеяния преданных Атома","Vault 88 Jumpsuit":"Комбинезон Убежища 88","Silver Shroud Costume":"Костюм Серебряного Плаща","Silver Shroud Hat":"Шляпа Серебряного Плаща"
  };
  const parts = [
    [/^heavy left arm$/i,"тяжёлая левая рука"],[/^heavy right arm$/i,"тяжёлая правая рука"],[/^heavy left leg$/i,"тяжёлая левая нога"],[/^heavy right leg$/i,"тяжёлая правая нога"],[/^metal left arm$/i,"металлическая левая рука"],[/^metal right arm$/i,"металлическая правая рука"],[/^spiked left arm$/i,"левая рука с шипами"],[/^spiked right arm$/i,"правая рука с шипами"],[/^strapped left arm$/i,"левая рука с ремнями"],[/^strapped right arm$/i,"правая рука с ремнями"],[/^wrapped left arm$/i,"обмотанная левая рука"],[/^wrapped right arm$/i,"обмотанная правая рука"],[/^metal left leg$/i,"металлическая левая нога"],[/^metal right leg$/i,"металлическая правая нога"],[/^spiked left leg$/i,"левая нога с шипами"],[/^spiked right leg$/i,"правая нога с шипами"],[/^strapped left leg$/i,"левая нога с ремнями"],[/^strapped right leg$/i,"правая нога с ремнями"],[/^wrapped left leg$/i,"обмотанная левая нога"],[/^wrapped right leg$/i,"обмотанная правая нога"],[/^left arm$/i,"левая рука"],[/^right arm$/i,"правая рука"],[/^left leg$/i,"левая нога"],[/^right leg$/i,"правая нога"],
    [/^left armband$/i,"повязка на левой руке"],[/^right armband$/i,"повязка на правой руке"],[/^left bracer$/i,"наруч на левой руке"],[/^right bracer$/i,"наруч на правой руке"],
    [/^heavy left bracer$/i,"тяжёлый наруч на левой руке"],[/^heavy right bracer$/i,"тяжёлый наруч на правой руке"],[/^heavy left leg guard$/i,"тяжёлая защита левой ноги"],[/^heavy right leg guard$/i,"тяжёлая защита правой ноги"],
    [/^left shoulder$/i,"левый наплечник"],[/^right shoulder$/i,"правый наплечник"],[/^left forearm$/i,"левый наруч"],[/^right forearm$/i,"правый наруч"],
    [/^belted chest piece$/i,"нагрудник с ремнями"],[/^stuffed chest piece$/i,"мягкий нагрудник"],[/^chest armor$/i,"нагрудная броня"],[/^chest piece$/i,"нагрудник"],[/^heavy chest piece$/i,"тяжёлый нагрудник"],
    [/^metal chest piece$/i,"металлический нагрудник"],[/^spiked helmet$/i,"шлем с шипами"],[/^hood$/i,"капюшон"],[/^helmet$/i,"шлем"],[/^helm$/i,"шлем"],[/^head covering$/i,"головной убор"],[/^cowl$/i,"клобук"],[/^mask$/i,"маска"],
    [/^feather necklace$/i,"ожерелье из перьев"],[/^necklace$/i,"ожерелье"],[/^shawl$/i,"шаль"],[/^moose helmet$/i,"шлем лося"],[/^stuffed left leg$/i,"мягкая защита левой ноги"],[/^stuffed right leg$/i,"мягкая защита правой ноги"],[/^bone left leg$/i,"костяная защита левой ноги"],[/^right bone leg$/i,"костяная защита правой ноги"]
  ];
  function armorName(name) {
    if (armorExact[name]) return armorExact[name];
    const power = name.toUpperCase().match(/\b(T-45|T-51|T-60|X-01)\b/);
    if (power) {
      const tail = name.replace(new RegExp(power[1],"i"),"").replace(/^[\s-]+/,"").toLowerCase();
      const part = parts.find(([re]) => re.test(tail));
      return "Силовая броня " + power[1] + (part ? " — " + part[1] : "");
    }
    const families = [
      [/^Marine Armor\s*/i,"Броня морской пехоты"],[/^Raider Power\s*/i,"Рейдерская силовая броня"],[/^Raider\s*/i,"Рейдерская броня"],[/^Leather\s*/i,"Кожаная броня"],[/^Metal\s*/i,"Металлическая броня"],[/^Combat Armor\s*/i,"Боевая броня"],[/^Synth\s*/i,"Броня синтов"],[/^Robot\s*/i,"Роботизированная броня"],[/^Trapper\s*/i,"Броня трапперов"],[/^Disciples\s*/i,"Броня Адептов"],[/^Operators\s*/i,"Броня Операторов"],[/^Pack\s*/i,"Броня Стаи"],[/^Super Mutant\s*/i,"Экипировка супермутанта"]
    ];
    for (const [re,label] of families) {
      if (re.test(name)) {
        const tail = name.replace(re,"");
        const part = parts.find(([pattern]) => pattern.test(tail));
        if (part) return label + " — " + part[1];
        return label + (tail ? " — " + tail.replace(/Heavy/ig,"тяжёлая").replace(/Light/ig,"лёгкая").replace(/Spiked/ig,"с шипами").replace(/Metal/ig,"металлическая") : "");
      }
    }
    return name.replace(/\bHelmet\b/gi,"шлем").replace(/\bHood\b/gi,"капюшон").replace(/\bMask\b/gi,"маска").replace(/\bArmor\b/gi,"броня").replace(/\bSuit\b/gi,"костюм").replace(/\bJumpsuit\b/gi,"комбинезон");
  }
  const externalNames = window.F4_LOCALIZATION || {};
  function translateName(type,item) {
    const name = typeof item === "string" ? item : (item && item.name) || "";
    if (type === "weapons") return weapons[name] || (externalNames.weapons && externalNames.weapons[name]) || name;
    if (type === "ammo") return ammo[name] || (externalNames.ammo && externalNames.ammo[name]) || name;
    if (type === "armor") return armorExact[name] || (externalNames.armor && externalNames.armor[name]) || armorName(name);
    return name;
  }
  const dlcNames = {"BASE GAME":"Основная игра","Base Game":"Основная игра","DLC":"Дополнение","Automatron":"Автоматрон","Wasteland Workshop":"Мастерская Пустоши","Far Harbor":"Фар-Харбор","Contraptions Workshop":"Мастерская изобретений","Vault-Tec Workshop":"Мастерская «Волт-Тек»","Nuka-World":"Ядер-Мир","Creation Club":"Creation Club"};
  function translateDlc(value) { return dlcNames[value] || (externalNames.dlc && externalNames.dlc[value]) || value || "Основная игра"; }
  function translateDlcItem(item) { return translateDlc(item.contentType || item.dlcName || (item.dlc ? "DLC" : "BASE GAME")); }

  window.F4_TRANSLATE_NAME = translateName;
  window.F4_TRANSLATE_DLC = translateDlc;
  window.F4_TRANSLATE_DLC_ITEM = translateDlcItem;
  window.displayName = (type,item) => translateName(type,item);
  window.dlcLabel = translateDlcItem;

  const images = {
    weapons: {
      "10mm Pistol":["https://wiki.eso-ui.com/images/thumb/b/bd/Fallout_4_10mm_Pistol.webp/900px-Fallout_4_10mm_Pistol.webp.png","https://wiki.eso-ui.com/index.php/Fallout_4:10mm_Pistol"],
      ".44 Pistol":["https://fallout-wiki.com/images/a/a7/Fallout4_44_pistol.png","https://fallout-wiki.com/Pistolet_.44_(Fallout_4)"],
      "Eddie's Peace":["https://fallout-wiki.com/images/a/a7/Fallout4_44_pistol.png","https://fallout-wiki.com/Pistolet_.44_(Fallout_4)"],
      "Kellogg's Pistol":["https://fallout-wiki.com/images/a/a7/Fallout4_44_pistol.png","https://fallout-wiki.com/Pistolet_.44_(Fallout_4)"],
      "The Gainer":["https://fallout-wiki.com/images/a/a7/Fallout4_44_pistol.png","https://fallout-wiki.com/Pistolet_.44_(Fallout_4)"],
      "Wastelander's Friend":["https://wiki.eso-ui.com/images/thumb/b/bd/Fallout_4_10mm_Pistol.webp/900px-Fallout_4_10mm_Pistol.webp.png","https://wiki.eso-ui.com/index.php/Fallout_4:10mm_Pistol"],
      "Deliverer":["https://www.gamerguides.com/assets/media/15/40971/deliverer_icon-85b60c11.png","https://www.gamerguides.com/fallout-4/database/weapons/pistols/deliverer"],
      "Assault Rifle":["https://images.fallout.wiki/thumb/7/78/AssaultrifleFO4.png/1200px-AssaultrifleFO4.png","https://fallout.wiki/wiki/Assault_Rifle_(Fallout_4)"],
      "December's Child":["https://www.gamerguides.com/assets/media/15/40938/decembers_child-4528b3e8.png","https://www.gamerguides.com/fallout-4/database/weapons/rifles/decembers-child"],
      "Combat Rifle":["https://images.fallout.wiki/6/67/Fallout4_Combat_rifle.png","https://fallout.wiki/wiki/Combat_Rifle_(Fallout_4)"],
      "Overseer's Guardian":["https://images.fallout.wiki/6/67/Fallout4_Combat_rifle.png","https://fallout.wiki/wiki/Combat_Rifle_(Fallout_4)"],
      "Handmade Rifle":["https://images.fallout.wiki/e/e7/FO4NW_Handmade_rifle.png","https://fallout.wiki/wiki/Handmade_Rifle_(Nuka-World)"],
      "The Problem Solver":["https://images.fallout.wiki/e/e7/FO4NW_Handmade_rifle.png","https://fallout.wiki/wiki/Handmade_Rifle_(Nuka-World)"],
      "Hunting Rifle":["https://images.fallout.wiki/thumb/a/a2/Standard_hunting_rifle_fo4.png/1200px-Standard_hunting_rifle_fo4.png","https://fallout.wiki/wiki/Hunting_Rifle_(Fallout_4)"],
      "Reba":["https://images.fallout.wiki/thumb/a/a2/Standard_hunting_rifle_fo4.png/1200px-Standard_hunting_rifle_fo4.png","https://fallout.wiki/wiki/Hunting_Rifle_(Fallout_4)"],
      "Reba II":["https://images.fallout.wiki/thumb/a/a2/Standard_hunting_rifle_fo4.png/1200px-Standard_hunting_rifle_fo4.png","https://fallout.wiki/wiki/Hunting_Rifle_(Fallout_4)"],
      "Tinker Tom Special":["https://images.fallout.wiki/thumb/a/a2/Standard_hunting_rifle_fo4.png/1200px-Standard_hunting_rifle_fo4.png","https://fallout.wiki/wiki/Hunting_Rifle_(Fallout_4)"],
      "Minigun":["https://images.fallout.wiki/5/50/Fallout4_Minigun.png","https://fallout.wiki/wiki/Minigun_(Fallout_4)"],
      "Ashmaker":["https://images.fallout.wiki/5/50/Fallout4_Minigun.png","https://fallout.wiki/wiki/Minigun_(Fallout_4)"],
      "Fat Man":["https://images.fallout.wiki/thumb/f/fb/Fallout4_Fat_man.png/1200px-Fallout4_Fat_man.png","https://fallout.wiki/wiki/Fat_Man_(Fallout_4)"],
      "Big Boy":["https://images.fallout.wiki/thumb/f/fb/Fallout4_Fat_man.png/1200px-Fallout4_Fat_man.png","https://fallout.wiki/wiki/Fat_Man_(Fallout_4)"],
      "Nuka-nuke Launcher":["https://images.fallout.wiki/thumb/f/fb/Fallout4_Fat_man.png/1200px-Fallout4_Fat_man.png","https://fallout.wiki/wiki/Fat_Man_(Fallout_4)"],
      "Gauss Rifle":["https://www.gamerguides.com/assets/media/crop768/15/40939/gauss_rifle_icon-720984c7.png","https://www.gamerguides.com/fallout-4/database/weapons/rifles/gauss-rifle"],
      "Plasma Gun":["https://images.fallout.wiki/2/21/Fallout4_plasma_pistol.png","https://fallout.wiki/wiki/Plasma_Gun_(Fallout_4)"],
      "Experiment 18-A":["https://images.fallout.wiki/2/21/Fallout4_plasma_pistol.png","https://fallout.wiki/wiki/Plasma_Gun_(Fallout_4)"],
      "Sentinel's Plasmacaster":["https://images.fallout.wiki/2/21/Fallout4_plasma_pistol.png","https://fallout.wiki/wiki/Plasma_Gun_(Fallout_4)"],
      "Laser Gun":["https://fallout-wiki.com/thumb.php?f=Pistol_laser_fo4.png&width=640","https://fallout-wiki.com/Arme_laser_(Fallout_4)"],
      "Institute Laser":["https://fallout-wiki.com/thumb.php?f=Pistol_laser_fo4.png&width=640","https://fallout-wiki.com/Arme_laser_(Fallout_4)"],
      "Old Faithful":["https://fallout-wiki.com/thumb.php?f=Pistol_laser_fo4.png&width=640","https://fallout-wiki.com/Arme_laser_(Fallout_4)"],
      "Double-barrel Shotgun":["https://www.gamerguides.com/assets/media/15/40980/double_barrel_shotgun_icon-6a910e90.png","https://www.gamerguides.com/fallout-4/database/weapons/shotguns/double-barrel-shotgun"],
      "Combat Shotgun":["https://www.gamerguides.com/assets/media/15/40977/combat_shotgun_icon-23369cb6.png","https://www.gamerguides.com/fallout-4/database/weapons/shotguns/combat-shotgun"],
      "Justice":["https://www.gamerguides.com/assets/media/15/40977/combat_shotgun_icon-23369cb6.png","https://www.gamerguides.com/fallout-4/database/weapons/shotguns/combat-shotgun"],
      "Le Fusil Terribles":["https://img.eso-ui.com/thumb/5/58/Fallout_4_Le_Fusil_Terribles.webp/640px-Fallout_4_Le_Fusil_Terribles.webp","https://wiki.eso-ui.com/index.php/Fallout_4:Le_Fusil_Terribles"],
      "Shishkebab":["https://www.gamerguides.com/assets/media/15/68053/shishkebab_icon-2fa68e5c.png","https://www.gamerguides.com/fallout-4/database/weapons/melee/shishkebab"],
      "Laser Musket":["https://www.gamerguides.com/assets/media/15/73051/laser_musket_icon-11f2a68d.png","https://www.gamerguides.com/fallout-4/database/weapons/energy/laser-musket"],
      "Flamer":["https://images.fallout.wiki/thumb/8/8d/Flamer_%28Fallout_4%29.png/1200px-Flamer_%28Fallout_4%29.png","https://fallout.wiki/wiki/Flamer_(Fallout_4)"],
      "Sergeant Ash":["https://images.fallout.wiki/thumb/8/8d/Flamer_%28Fallout_4%29.png/1200px-Flamer_%28Fallout_4%29.png","https://fallout.wiki/wiki/Flamer_(Fallout_4)"],
      "Gamma Gun":["https://images.fallout.wiki/f/f2/Gamma_gun_%28Fallout_4%29.png","https://fallout.wiki/wiki/Gamma_Gun_(Fallout_4)"],
      "Lorenzo's Artifact Gun":["https://images.fallout.wiki/f/f2/Gamma_gun_%28Fallout_4%29.png","https://fallout.wiki/wiki/Gamma_Gun_(Fallout_4)"],
      "Zeta Gun":["https://images.fallout.wiki/f/f2/Gamma_gun_%28Fallout_4%29.png","https://fallout.wiki/wiki/Gamma_Gun_(Fallout_4)"],
      "Combat Knife":["https://images.fallout.wiki/thumb/2/24/Fallout4_Combat_knife.png/1200px-Fallout4_Combat_knife.png","https://fallout.wiki/wiki/Combat_Knife_(Fallout_4)"],
      "Submachine Gun":["https://www.gamerguides.com/assets/media/crop768/15/68067/submachine_gun_icon-de26029e.png","https://www.gamerguides.com/fallout-4/database/weapons/smgs/submachine-gun"],
      "Silver Submachine Gun":["https://www.gamerguides.com/assets/media/crop768/15/68067/submachine_gun_icon-de26029e.png","https://www.gamerguides.com/fallout-4/database/weapons/smgs/submachine-gun"],
      "Spray N' Pray":["https://www.gamerguides.com/assets/media/crop768/15/68067/submachine_gun_icon-de26029e.png","https://www.gamerguides.com/fallout-4/database/weapons/smgs/submachine-gun"],
      "Alien Blaster Pistol":["https://www.gamerguides.com/assets/media/15/46248/hubs_alien_blaster_icon-c10b0801.png","https://www.gamerguides.com/fallout-4/database/weapons/energy/hubs-alien-blaster"],
      "Hub's Alien Blaster":["https://www.gamerguides.com/assets/media/15/46248/hubs_alien_blaster_icon-c10b0801.png","https://www.gamerguides.com/fallout-4/database/weapons/energy/hubs-alien-blaster"],
      "Cryolator":["https://www.gamerguides.com/assets/media/15/68048/cryolator_icon-d1245ec2.png","https://www.gamerguides.com/fallout-4/database/weapons/heavy-guns/cryolator"],
      "Tesla Rifle":["https://www.gamerguides.com/assets/media/crop768/15/73453/tesla_rifle_icon-2f56327a.png","https://www.gamerguides.com/fallout-4/database/weapons/energy/tesla-rifle"],
      "Harpoon Gun":["https://www.gamerguides.com/assets/media/15/65651/admirals_friend_icon-9d03c90c.png","https://www.gamerguides.com/fallout-4/database/weapons/heavy-guns/harpoon-gun"],
      "Admiral's Friend":["https://www.gamerguides.com/assets/media/15/65651/admirals_friend_icon-9d03c90c.png","https://www.gamerguides.com/fallout-4/database/weapons/heavy-guns/harpoon-gun"],
      "Skipper's Last Stand":["https://www.gamerguides.com/assets/media/15/65651/admirals_friend_icon-9d03c90c.png","https://www.gamerguides.com/fallout-4/database/weapons/heavy-guns/harpoon-gun"],
      "Defender's Harpoon Gun":["https://www.gamerguides.com/assets/media/15/65651/admirals_friend_icon-9d03c90c.png","https://www.gamerguides.com/fallout-4/database/weapons/heavy-guns/harpoon-gun"],
      "Missile Launcher":["https://www.gamerguides.com/assets/media/15/68079/missile_launcher_icon-252b8287.png","https://www.gamerguides.com/fallout-4/database/weapons/heavy-guns/missile-launcher"],
      "Partystarter":["https://www.gamerguides.com/assets/media/15/68079/missile_launcher_icon-252b8287.png","https://www.gamerguides.com/fallout-4/database/weapons/heavy-guns/missile-launcher"],
      "Death From Above":["https://www.gamerguides.com/assets/media/15/68079/missile_launcher_icon-252b8287.png","https://www.gamerguides.com/fallout-4/database/weapons/heavy-guns/missile-launcher"],
      "Broadsider":["https://images.fallout.wiki/9/98/Broadsider.png","https://fallout.wiki/wiki/Broadsider_(Fallout_4)"],
      "Railway Rifle":["https://www.gamerguides.com/assets/media/15/40950/railway_rifle_icon-d4991188.png","https://www.gamerguides.com/fallout-4/database/weapons/rifles/railway-rifle"],
      "Grognak's Axe":["https://www.gamerguides.com/assets/media/crop768/15/85015/grognaks_axe_icon-d5863ee6.png","https://www.gamerguides.com/fallout-4/database/weapons/melee/grognaks-axe"],
      "Baseball Bat":["https://www.gamerguides.com/assets/media/15/85016/baseball_bat_icon-85c5bdc6.png","https://www.gamerguides.com/fallout-4/database/weapons/melee/swatter"],
      "2076 World Series Baseball Bat":["https://www.gamerguides.com/assets/media/15/85016/baseball_bat_icon-85c5bdc6.png","https://www.gamerguides.com/fallout-4/database/weapons/melee/swatter"],
      "Swatter":["https://www.gamerguides.com/assets/media/15/85016/baseball_bat_icon-85c5bdc6.png","https://www.gamerguides.com/fallout-4/database/weapons/melee/swatter"],
      "Rockville Slugger":["https://www.gamerguides.com/assets/media/15/85016/baseball_bat_icon-85c5bdc6.png","https://www.gamerguides.com/fallout-4/database/weapons/melee/swatter"],
      "Deathclaw Gauntlet":["https://www.gamerguides.com/assets/media/crop512/15/68055/deathclaw_gauntlet_icon-3420c895.png","https://www.gamerguides.com/fallout-4/database/weapons/unarmed/deathclaw-gauntlet"],
      "Junk Jet":["https://www.gamerguides.com/assets/media/crop768/15/68050/junk_jet_icon-277fa495.png","https://www.gamerguides.com/fallout-4/database/weapons/heavy-guns/junk-jet"],
      "Gatling Laser":["https://www.gamerguides.com/assets/media/crop768/15/73053/aeternus-1bcfa6ea.png","https://www.gamerguides.com/fallout-4/database/weapons/energy/gatling-laser"],
      "Aeternus":["https://www.gamerguides.com/assets/media/crop768/15/73053/aeternus-1bcfa6ea.png","https://www.gamerguides.com/fallout-4/database/weapons/energy/gatling-laser"],

      "Bottlecap Mine":["https://images.fallout.wiki/thumb/a/a3/Bottlecap_mine_%28Fallout_4%29.png/1200px-Bottlecap_mine_%28Fallout_4%29.png","https://fallout.wiki/wiki/Bottlecap_Mine_(Fallout_4)"],
      "Fragmentation Grenade":["https://images.fallout.wiki/5/51/Fragmentation_grenade_%28Fallout_4%29.png","https://fallout.wiki/wiki/Fragmentation_Grenade_(Fallout_4)"],
      "Cryogenic Grenade":["https://images.fallout.wiki/5/51/Fragmentation_grenade_%28Fallout_4%29.png","https://fallout.wiki/wiki/Fragmentation_Grenade_(Fallout_4)"],
      "Plasma Grenade":["https://images.fallout.wiki/5/51/Fragmentation_grenade_%28Fallout_4%29.png","https://fallout.wiki/wiki/Fragmentation_Grenade_(Fallout_4)"],
      "Pulse Grenade":["https://images.fallout.wiki/5/51/Fragmentation_grenade_%28Fallout_4%29.png","https://fallout.wiki/wiki/Fragmentation_Grenade_(Fallout_4)"],
      "Pipe Revolver":["https://www.gamerguides.com/assets/media/crop768/15/85045/pipe_revolver_rifle_icon-28797637.png","https://www.gamerguides.com/fallout-4/database/weapons/rifles"],
      "Pipe Bolt-action":["https://www.gamerguides.com/assets/media/crop768/15/85045/pipe_revolver_rifle_icon-28797637.png","https://www.gamerguides.com/fallout-4/database/weapons/rifles"]
    },
    armor: {
      raider:["https://i.imgur.com/h6mSQMBg.jpg","https://imgur.com/gallery/fallout-4-armor-types-variations-differences-combat-leather-raider-metal-credit-to-whoever-made-these-was-not-me-b6rjg"],
      combat:["https://gs11.ru/storage/fallout-4/fo4-combat-armor-torso-cut.png","https://gs11.ru/fallout-4/bronja-i-odezhda/boevaja-bronja"],
      leather:["https://gamepedia.cursecdn.com/fallout_gamepedia/6/6c/HeavyLeatherArmor.png","https://fallout.wiki/wiki/Leather_Armor_(Fallout_4)"],
      power:["https://gamezo.gg/wp-content/uploads/2021/10/FO4_Power_Armor_Infobox-101-1024x820.png","https://fallout.wiki/wiki/Power_armor_(Fallout_4)"],
      marine:["https://assets.gamepur.com/wp-content/uploads/2022/10/02081836/fallout-4-marine-armor.jpg","https://gs11.ru/fallout-4/bronja-i-odezhda/bronja-morskoj-pehoty"],
      t60:["https://images.cgames.de/images/gsgp/290/fallout-4-powerr%C3%BCstungen_6296533.jpg","https://www.gamepro.de/artikel/fallout-powerruestungen-ueberblick%2C3415179.html"],
      disciples:["https://images.fallout.wiki/6/6c/DisciplesMetalArmor.png","https://fallout.wiki/wiki/Disciples_Metal_Armor"],
      disciplesSpiked:["https://images.fallout.wiki/0/0c/DisciplesSpikedArmor.png","https://fallout.wiki/wiki/Disciples_Spiked_Armor"],
      trapper:["https://steamuserimages-a.akamaihd.net/ugc/88226010743004432/4A211B92AA6E04D22FD4EBE5B0832A0EA6F41B51/","https://steamcommunity.com/sharedfiles/filedetails/?id=899762138"]
    },
    ammo: {
      "Mini Nuke":["https://www.gamerguides.com/assets/media/crop768/15/65652/mini_nuke_icon-c28d6b06.png","https://www.gamerguides.com/fallout-4/database/ammo/ammo/mini-nuke"],
      ".44 Round":["https://www.gamerguides.com/assets/media/15/67372/44_round_icon-ebd4bace.png","https://www.gamerguides.com/fallout-4/database/ammo/ammo/44-round"],
      ".45-70":["https://www.gamerguides.com/assets/media/15/67373/45_70_caliber_icon-d4e94e82.png","https://www.gamerguides.com/fallout-4/database/ammo/ammo/45-70-caliber"],
      "10mm":["https://www.gamerguides.com/assets/media/15/67375/10mm_round_icon-94ba9f02.png","https://www.gamerguides.com/fallout-4/database/ammo/ammo/10mm-round"],
      "Flare":["https://www.gamerguides.com/assets/media/15/67385/flare_icon-60b8a522.png","https://www.gamerguides.com/fallout-4/database/ammo/ammo/flare"],
      "Shotgun Shell":["https://www.gamerguides.com/assets/media/15/67393/shotgun_shell_icon-acf6f06f.png","https://www.gamerguides.com/fallout-4/database/ammo/ammo/shotgun-shell"],
      "Harpoon":["https://www.gamerguides.com/assets/media/15/65650/harpoon_icon-c1974e04.png","https://www.gamerguides.com/fallout-4/database/ammo/ammo/harpoon"],
      "Railway Spike":["https://www.gamerguides.com/assets/media/15/67391/railway_spike_icon-998ebb56.png","https://www.gamerguides.com/fallout-4/database/ammo/ammo/railway-spike"],
      "Cannonball":["https://media.sketchfab.com/models/f7cbb675de254138ad5fc5d8acf4b6df/thumbnails/f0b88247efe54b40b5747d77b67b16d8/8c65c4f3516e4cb9a0b71db1365b510c.jpeg","https://sketchfab.com/3d-models/fallout-ammo-cannonball-f7cbb675de254138ad5fc5d8acf4b6df"],
      "Fusion Core":["https://www.gamerguides.com/assets/media/crop512/15/65654/fusion_core_icon-e8219e5c.png","https://www.gamerguides.com/fallout-4/database/ammo/ammo/fusion-core"],
      "Fusion Cell":["https://www.gamerguides.com/assets/media/15/67386/fusion_cell_icon-c5bd4ad4.png","https://www.gamerguides.com/fallout-4/database/ammo/ammo/fusion-cell"],
      ".308 Round":["https://vignette.wikia.nocookie.net/fallout/images/b/b1/Fo4_.308_round.png/revision/latest?cb=20170419231346","https://fallout.wiki/wiki/.308_Round_(Fallout_4)"],
      ".38 Round":["https://www.gamerguides.com/assets/media/15/67370/38_round_icon-6b20ef9c.png","https://www.gamerguides.com/fallout-4/database/ammo/ammo/38-round"],
      ".45 Round":["https://www.gamerguides.com/assets/media/crop512/15/68054/45_round_icon-b9e3374a.png","https://www.gamerguides.com/fallout-4/database/ammo/ammo/45-round"],
      "7.62mm":["https://www.gamerguides.com/assets/media/15/67379/762_round_icon-b65ddc75.png","https://www.gamerguides.com/fallout-4/database/ammo/ammo/7-62-round"],
      "Plasma Cartridge":["https://www.gamerguides.com/assets/media/15/67390/plasma_cartridge_icon-852ca7b6.png","https://www.gamerguides.com/fallout-4/database/ammo/ammo/plasma-cartridge"],
      "Missile":["https://fallout-wiki.com/images/3/3c/Fo4_Missile.png","https://fallout-wiki.com/Missile_(Fallout_4)"],
      "Fragmentation Grenade":["https://images.fallout.wiki/5/51/Fragmentation_grenade_%28Fallout_4%29.png","https://fallout.wiki/wiki/Fragmentation_Grenade_(Fallout_4)"],
      "Gamma Round":["https://images.fallout.wiki/1/13/Gamma_round.png","https://fallout.wiki/wiki/Gamma_Round_(Fallout_4)"],
      "2mm EC":["https://www.gamerguides.com/assets/media/15/67376/2mm_electromagnetic_cartridge_icon-fdd82a2e.png","https://www.gamerguides.com/fallout-4/database/ammo/ammo/2mm-electromagnetic-cartridge"],
      "5mm":["https://images.fallout.wiki/7/74/Fo4_5mm_round.png","https://fallout.wiki/wiki/5mm_Round_(Fallout_4)"],
      "5.56mm":["https://www.gamerguides.com/assets/media/15/67377/556_round_icon-64863dec.png","https://www.gamerguides.com/fallout-4/database/ammo/ammo/5-56-round"],
      ".50 Caliber":["https://www.gamerguides.com/assets/media/15/67374/50_caliber_icon-f0bcd3a2.png","https://www.gamerguides.com/fallout-4/database/ammo/ammo/50-caliber"],
      "Cryo Cell":["https://www.gamerguides.com/assets/media/15/67383/cryo_cell_icon-cc62b0bf.png","https://www.gamerguides.com/fallout-4/database/ammo/ammo/cryo-cell"],
      "Flamer Fuel":["https://www.gamerguides.com/assets/media/crop768/15/67384/flamer_fuel_icon-bbedfe6f.png","https://www.gamerguides.com/fallout-4/database/ammo/ammo/flamer-fuel"]
    }
  };
  function imageFor(type,name) {
    let row = images[type] && images[type][name];
    if (!row && type === "armor") {
      if (/^Raider Power/i.test(name)) row = images.armor.power;
      else if (/^Raider\s/i.test(name)) row = images.armor.raider;
      else if (/^Disciples.*Spiked/i.test(name)) row = images.armor.disciplesSpiked;
      else if (/^Disciples/i.test(name)) row = images.armor.disciples;
      else if (/^Trapper/i.test(name)) row = images.armor.trapper;
      else if (/^Combat Armor/i.test(name)) row = images.armor.combat;
      else if (/^Leather/i.test(name)) row = images.armor.leather;
      else if (/^Marine Armor/i.test(name) || name === "Marine Wetsuit") row = images.armor.marine;
      else if (/\b(T-45|T-51|T-60|X-01)\b/i.test(name)) row = /\bT-60\b/i.test(name) ? images.armor.t60 : images.armor.power;
    }
    if (!row && type === "weapons") {
      if (/^(Minigun|Ashmaker)/i.test(name)) row = images.weapons["Minigun"];
      else if (/^(Fat Man|Big Boy|Nuka-nuke Launcher)/i.test(name)) row = images.weapons["Fat Man"];
      else if (/^(Combat Rifle|Overseer's Guardian)/i.test(name)) row = images.weapons["Combat Rifle"];
      else if (/^(Handmade Rifle|The Problem Solver)/i.test(name)) row = images.weapons["Handmade Rifle"];
    }
    return row ? {url:row[0],pageUrl:row[1]} : null;
  }
  window.F4_GET_STATIC_IMAGE = imageFor;
  window.getWikiImage = async (name,type) => imageFor(type || "weapons",name);
  window.filteredItems = (type) => {
    let items = [...state.db[type]];
    if (state.search) items = items.filter((item) => [translateName(type,item),item.name,item.idLabel || "",translateDlcItem(item),item.dlcName || "",item.description || ""].join(" ").toLocaleLowerCase("ru").includes(state.search));
    if (state.category !== "all") items = items.filter((item) => categoryLabel(type,item) === state.category);
    if (state.dlc !== "all") items = items.filter((item) => translateDlcItem(item) === state.dlc);
    if (state.sort === "quest") items.sort((a,b) => Number(Boolean(b.questReward))-Number(Boolean(a.questReward)) || translateName(type,a).localeCompare(translateName(type,b),"ru"));
    else if (state.sort === "id") items.sort((a,b) => (a.idLabel || "").localeCompare(b.idLabel || ""));
    else items.sort((a,b) => translateName(type,a).localeCompare(translateName(type,b),"ru"));
    return items;
  };
  window.cardTemplate = (type,item) => {
    const title = translateName(type,item);
    const code = item.idLabel || "ID уточняется";
    const image = imageFor(type,item.name);
    const imageAttrs = image ? 'data-image-name="' + escapeHtml(item.name) + '" data-image-alt="' + escapeHtml(title) + '" data-image-type="' + type + '"' : "";
    return '<a class="item-card" href="#' + type + '/' + encodeURIComponent(item.id) + '" aria-label="Открыть ' + escapeHtml(title) + '">' +
      '<div class="item-art" ' + imageAttrs + '><span class="art-code">' + escapeHtml(code) + '</span><span class="art-fallback" aria-hidden="true">' + window.iconFor(type) + '</span></div>' +
      '<div class="item-card-body"><div class="item-card-title">' + (item.questReward ? '<span class="quest-star" title="Квестовый предмет">*</span>' : '') + '<span>' + escapeHtml(title) + '</span></div>' +
      '<div class="item-card-meta"><span>' + escapeHtml(categoryLabel(type,item)) + '</span><span>' + escapeHtml(translateDlcItem(item)) + '</span></div>' +
      '<div class="item-card-code ' + (item.dlc ? "dlc-code" : "") + '">' + escapeHtml(code) + '</div></div></a>';
  };
})();