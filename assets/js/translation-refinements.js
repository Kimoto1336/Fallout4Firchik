/* Corrections from Russian Fallout 4 weapon and localization references. */
window.F4_LOCALIZATION_READY = Promise.resolve(window.F4_LOCALIZATION_READY).then((names) => {
  names = names || window.F4_LOCALIZATION || {};
  names.weapons = names.weapons || {};
  names.armor = names.armor || {};
  names.ammo = names.ammo || {};
  names.dlc = names.dlc || {};
  names.quests = names.quests || {};
  window.F4_LOCALIZATION = names;
  Object.assign(names.weapons, {
    'Assault Rifle': 'Штурмовой карабин',
    'Combat Rifle': 'Боевой карабин',
    'Handmade Rifle': 'Самодельный карабин',
    'Institute Laser': 'Институтский карабин',
    'Plasma Gun': 'Плазменный карабин',
    'Justice': 'По заслугам',
    'Pipe Gun': 'Кустарный пистолет',
    'Pipe Bolt-action': 'Кустарный болтовой карабин',
    'Pipe Revolver': 'Кустарный револьвер',
    'Wazer Wifle': 'Уазер-райфл',
    'The Problem Solver': 'Человек, который решает проблемы',
    'The Last Minute': 'В последнюю минуту',
    'Righteous Authority': 'Праведный властелин',
    'Deliverer': 'Спаситель',
    'Gauss Rifle': 'Карабин Гаусса',
    'Hunting Rifle': 'Охотничий карабин',
    'Railway Rifle': 'Гвоздемёт',
    'Syringer': 'Инъекционный карабин',
    'The Striker': 'Страйкер',
    'Nuka-nuke Launcher': 'Ядер-Мёт'
  });
  Object.assign(names.armor, {
    'Marine Armor Chest Piece': 'Броня морской пехоты — нагрудник',
    'Marine Armor Left Arm': 'Броня морской пехоты — левая рука',
    'Marine Armor Right Arm': 'Броня морской пехоты — правая рука',
    'Marine Armor Left Leg': 'Броня морской пехоты — левая нога',
    'Marine Armor Right Leg': 'Броня морской пехоты — правая нога',
    'Marine Wetsuit': 'Гидрокостюм морской пехоты',
    'Marine Tactical Helmet': 'Тактический шлем морской пехоты'
  });
  Object.assign(names.ammo, {
    '7.62mm': 'Патрон калибра 7,62 мм',
    '5.56mm': 'Патрон калибра 5,56 мм',
    '2mm EC': '2-мм электромагнитный картридж',
    'Fusion Cell': 'Ядерная батарея',
    'Fusion Core': 'Ядерный блок',
    'Railway Spike': 'Железнодорожный гвоздь',
    'Shotgun Shell': 'Патрон дробовика',
    'Plasma Cartridge': 'Заряд плазмы',
    'Mini Nuke': 'Ядерный мини-заряд',
    'Flamer Fuel': 'Топливо для огнемёта'
  });
  return names;
}).catch((error) => {
  console.warn('Localization refinements unavailable; using base labels:', error);
  return window.F4_LOCALIZATION || { weapons: {}, armor: {}, ammo: {}, dlc: {}, quests: {} };
});
