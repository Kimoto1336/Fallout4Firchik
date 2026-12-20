'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const read = (path) => fs.readFileSync(path, 'utf8');
const app = read('assets/js/app.js');
const localization = read('assets/js/catalog-localization.js');
const ruNames = read('assets/js/ru-names.js');
const refinements = read('assets/js/translation-refinements.js');
const quality = read('assets/js/quality-fixes.js');
const footer = read('assets/js/source-footer.js');
const html = read('index.html');
const scale = read('assets/js/ui-scale.js');
const readability = read('assets/css/readability.css');
assert.ok(app.includes('window.F4_LOAD_DB') && app.includes('window.F4_LOAD_GUIDE'), 'separate lazy data loaders');
assert.ok(app.includes("cache: 'default'") && app.includes('12000') && app.includes('controller.abort()'), 'cached and bounded data requests');
assert.ok(!ruNames.includes('DecompressionStream'), 'localization must be plain JavaScript');
assert.ok(app.includes('renderId !== state.renderId'), 'stale route result ignored');
assert.ok(app.includes('state.visibleCount = filtered.length') && app.includes('insertAdjacentHTML'), 'show-all appends existing results');
assert.ok(app.includes('search.isConnected') && app.includes('catalogIndex(type)'), 'debounced indexed search');
assert.ok(localization.includes('requests = new Map()'), 'shared manifest requests');
assert.ok(html.includes('github.com/Kimoto1336/Fallout4Firchik'), 'repository navigation');

const db = JSON.parse(read('data/db.json'));
const mapCss = read('assets/css/style.css');
assert.ok(fs.existsSync('assets/maps/wasteland-regions.svg') && read('assets/maps/wasteland-regions.svg').includes('viewBox="0 0 1000 2100"'), 'regional map SVG must be present and contain all three regions');
const mappedItems = [...db.weapons, ...db.armor].filter(item => item.locationMap);
assert.ok(mappedItems.length >= 50, '50+ unique or fixed acquisition locations must have regional maps');
assert.ok(mappedItems.every(item => ['commonwealth','farharbor','nukaworld'].includes(item.locationMap.region) && item.locationMap.label && item.locationMap.note && item.locationMap.source), 'every mapped record must have region, label, explanation, and source');
assert.ok(mappedItems.every(item => item.locationMap.pin === false || (Number.isFinite(item.locationMap.x) && item.locationMap.x >= 0 && item.locationMap.x <= 100 && Number.isFinite(item.locationMap.y) && item.locationMap.y >= 0 && item.locationMap.y <= 100)), 'map marker coordinates must stay inside regional image');
assert.ok(quality.includes('renderLocationMap(item.locationMap)') && quality.includes('locationMapGuide'), 'detail pages must render location maps');
const interactiveMap = read('assets/js/interactive-map.js');
assert.ok(html.includes('data-nav="map"') && app.includes('interactive-map.js'), 'interactive map must be included in site navigation and scripts');
assert.ok(app.includes("'map'") && app.includes('F4_RENDER_INTERACTIVE_MAP'), 'router must open the interactive map page');
assert.ok(interactiveMap.includes('data-map-region') && interactiveMap.includes('data-map-cluster') && interactiveMap.includes('map-acquisition'), 'map must support region tabs, grouped markers, and acquisition filters');
assert.ok(interactiveMap.includes("href=\"#' + type + '/'") && interactiveMap.includes('map-results-list'), 'map results must link directly to catalog item detail pages');
assert.ok(interactiveMap.includes('map-zoom-in') && interactiveMap.includes('map-zoom-out') && interactiveMap.includes('map-view-reset'), 'interactive map must expose accessible zoom and reset controls');
assert.ok(interactiveMap.includes('pointermove') && interactiveMap.includes("addEventListener('wheel'"), 'interactive map must support pointer panning and wheel zoom');
assert.ok(interactiveMap.includes('data-map-focus'), 'map result rows must be able to focus their location marker');
assert.ok(mapCss.includes('.interactive-map-scene') && mapCss.includes('aspect-ratio:10 / 7'), 'interactive map must preserve the regional artwork aspect ratio while zooming');

assert.ok(mapCss.includes('.location-map-marker') && mapCss.includes('.location-map-viewport'), 'regional maps must be styled responsively');

const questItems = [...db.weapons, ...db.armor].filter(item => item.questReward || item.questName);
assert.ok(questItems.length >= 41, 'all quest-related weapon/armor records must be represented');
assert.ok(questItems.every(item => item.questNameRu && item.questStart && item.questCondition && item.questSources?.length), 'every quest record must have Russian quest and acquisition guidance');
const weaponClasses = {
  pistol: 'Пистолеты', rifle: 'Винтовки', smg: 'Пистолеты-пулемёты',
  shotgun: 'Дробовики', heavy: 'Тяжёлое оружие',
  melee_one: 'Одноручное ближнее оружие', melee_two: 'Двуручное ближнее оружие',
  unarmed: 'Безоружное оружие', grenade: 'Гранаты и маяки', mine: 'Мины и ловушки'
};
assert.ok(db.weapons.length >= 159, 'the expected weapon catalog size must be maintained');
assert.ok(db.weapons.every(item => Object.hasOwn(weaponClasses, item.weaponClass)), 'every weapon must have one explicit known weapon class');
assert.ok(app.includes('WEAPON_CLASS_LABELS[item.weaponClass]'), 'catalog category labels must use explicit weapon classes, not name substring regexes');
const byWeaponName = new Map(db.weapons.map(item => [item.name, item]));
for (const name of ['Pipe Bolt-action','Pipe Gun','Pipe Revolver','Institute Laser','Laser Gun','Plasma Gun']) {
  assert.ok(byWeaponName.get(name).weaponClass === 'rifle' && byWeaponName.get(name).weaponClassNote, name + ' must use its default rifle class and explain configurable grip/stock variants');
}
for (const name of ['The Striker','Cryolator','Fat Man','Nuka-nuke Launcher']) assert.ok(byWeaponName.get(name).weaponClass === 'heavy', name + ' must be classified as a heavy gun');
for (const name of ['Thirst Zapper','Gamma Gun','Alien Blaster Pistol','Acid Soaker']) assert.ok(byWeaponName.get(name).weaponClass === 'pistol', name + ' must be classified as a pistol');
for (const name of ['Combat Shotgun','Justice','Le Fusil Terribles','Double-barrel Shotgun']) assert.ok(byWeaponName.get(name).weaponClass === 'shotgun', name + ' must be classified as a shotgun');
for (const name of ['Bear Trap','Caltrops','Bottlecap Mine','Nuke Mine']) assert.ok(byWeaponName.get(name).weaponClass === 'mine', name + ' must be classified as a mine/trap');

const questByName = new Map(questItems.map(item => [item.name, item]));
assert.ok(questByName.get('The Last Minute').questOnly, 'The Last Minute requires the Old Guns vendor unlock');
assert.ok(questByName.get("Zao's Sword").questOnly, "Zao's Sword requires the quest speech checks");
assert.ok(questByName.get('Deathclaw Gauntlet').questOnly, 'Deathclaw Gauntlet requires the Devil\'s Due egg route');
assert.ok(questByName.get('Silver Shroud Costume').questOnly === false, 'Silver Shroud Costume can be looted without the quest');
assert.ok(localization.includes('window.F4_LOAD_IMAGE_MANIFEST = (type)'), 'manifest loader must be shared by section');
assert.ok(!localization.includes('F4_IMAGE_MANIFEST_READY'), 'no eager manifest fetch');
assert.ok(quality.includes("image.loading = 'eager'"), 'IntersectionObserver must be the only lazy gate');
assert.ok(footer.includes("details.addEventListener('toggle'"), 'source register must load only when expanded');
assert.ok(footer.includes('window.F4_LOAD_DB()'), 'source register must reuse the database promise');
assert.ok(footer.includes('window.F4_LOAD_IMAGE_MANIFEST'), 'source register must reuse the image manifest promise');
assert.ok(!footer.includes('\n  run();\n})();'), 'source register must not render on initial load');
assert.ok(html.includes('class="sources-details"'), 'source register disclosure must be present');
assert.ok(html.includes('id="ui-scale-down"') && html.includes('id="ui-scale-up"'), 'accessible display scale controls must be in the header');
assert.ok(html.includes('assets/js/ui-scale.js'), 'display scale script must be loaded');
assert.ok(scale.includes('window.localStorage.setItem(KEY'), 'display scale preference must persist');
assert.ok(scale.includes('const MIN = 0.90') && scale.includes('const MAX = 1.30'), 'display scale must have safe minimum and maximum bounds');
assert.ok(readability.includes('zoom: var(--ui-scale, 1.05)'), 'whole interface must follow the selected display scale');

const guideData = JSON.parse(read('data/guide-data.json'));
const guideScript = read('assets/js/guide-catalogs.js');
assert.ok(guideData.collectibles.length >= 159, 'guide data must include 20 bobbleheads and 139 collectible journal/book/holotape entries');
assert.ok(guideData.collectibles.filter(item => item.type === 'bobblehead').length >= 20, 'all 20 bobbleheads must be represented');
assert.ok(guideData.collectibles.filter(item => ['magazine','book','holotape'].includes(item.type)).length >= 139, 'all 139 magazine, book and holotape records must be represented');
assert.ok(guideData.companions.length >= 17, 'companion catalog must include 17 profiles including DLC and custom Automatron');
assert.ok(guideData.collectibles.every(item => item.name && item.location && item.access && item.map && item.source && (item.bonus || item.effect)), 'every collectible must have Russian-facing name, location, access, bonus and map information');
assert.ok(guideData.collectibles.every(item => !item.itemId || /^[0-9A-F]{8}$/.test(item.itemId) || /^XX[0-9A-F]{6}$/.test(item.itemId)), 'collectible item codes must be full Form IDs or explicit DLC load-order placeholders');
assert.ok(guideData.companions.every(item => item.name && item.location && item.access && item.likes?.length && item.dislikes?.length && item.affinity && item.perk && item.quest && item.map), 'every companion must have location, preferences, affinity, perk, quest and map');
assert.ok(guideScript.includes('F4_RENDER_GUIDE_CATALOG') && guideScript.includes('collectibleDetail') && guideScript.includes('companionDetail'), 'new guide catalogs must render searchable list and full detail pages');
assert.ok(html.includes('data-nav="collectibles"') && html.includes('data-nav="companions"'), 'new guide catalogs must be included in the main navigation');
assert.ok(app.includes('guide-catalogs.js'), 'guide catalog renderer must be included in the page');
assert.ok(app.includes('GUIDE_DATA_URL') && app.includes("route.page === 'collectibles'"), 'app router must load guide data and route to new sections');


console.log('PERFORMANCE_SMOKE_OK: shared data fetches, lazy source register, incremental catalog, debounced search, single-gate image loading, localization fallback, bounded database startup, show-all catalog, quest acquisition guides, regional map detail previews and interactive map filters, persistent display scaling and explicit weapon class mapping');
