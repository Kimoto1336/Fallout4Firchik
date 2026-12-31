'use strict';

const DATA_URL = './data/db.json';
const GUIDE_DATA_URL = './data/guide-data.json';
const meta = window.F4_SITE_META;
window.F4_SITE_VERSION = document.querySelector('meta[name=site-version]')?.content || 'dev';
window.F4_ASSET_URL = (path) => {
  if (document.documentElement?.lang === 'en') {
    path = path.replace(/^\.\/assets\/js\/(?!en\/)(?!ui-language\.js$)/, './assets/js/en/')
      .replace(/^\.\/data\/(?!en\/)(?!all-items\.json$)/, './data/en/');
  }
  return window.F4_SITE_VERSION === 'dev' ? path : path + (path.includes('?') ? '&' : '?') + 'v=' + encodeURIComponent(window.F4_SITE_VERSION);
};
const PAGE_SIZE = 24;

const state = {
  db: null,
  guide: null,
  renderId: 0,
  mapCleanup: null,
  index: new Map(),
  route: { page: 'home', itemId: null },
  search: '',
  category: 'all',
  dlc: 'all',
  sort: 'name',
  visibleCount: PAGE_SIZE,
  searchTimer: null,
  imageCache: new Map(),
  imageObserver: null,
  toastTimer: null,
};

const app = document.getElementById('app');
const toast = document.getElementById('toast');
const sidebar = document.getElementById('sidebar');
const mobileMenuButton = document.getElementById('mobile-menu-button');

const PAGE_INFO = {
  cheats: { title: 'Чит-коды', intro: 'Команды консоли для управления персонажем, миром и объектами. Нажми на команду, чтобы скопировать её.' },
  weapons: { title: 'Оружие', intro: 'Пистолеты, винтовки, дробовики, тяжёлое оружие, гранаты, мины и разные классы ближнего боя. Категории указаны по базовому типу предмета; модификации некоторых платформ могут менять его класс.' },
  armor: { title: 'Броня', intro: 'Комплекты, отдельные детали, силовая броня и экипировка. Для силовой брони есть ссылка на ядерный блок.' },
  ammo: { title: 'Боеприпасы', intro: 'Патроны, энергетические элементы, взрывчатые боеприпасы и топливо с командами для получения.' },
};

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

function getRoute() {
  const raw = (window.location.hash || '#home').slice(1).split('/').filter(Boolean);
  const page = raw[0] || 'home';
  const supported = ['home', 'cheats', 'map', 'items', 'weapons', 'armor', 'ammo', 'collectibles', 'companions', 'bats', 'builds', 'settlements', 'factions'];
  if (!supported.includes(page)) return { page: 'home', itemId: null };
  return { page, itemId: raw[1] || null };
}

function updateNavigation() {
  document.querySelectorAll('[data-nav]').forEach((link) => {
    const active = link.dataset.nav === state.route.page;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  for (const [key, count] of Object.entries(meta.counts)) {
    const node = document.getElementById(key + '-count');
    if (node) node.textContent = count;
  }
}

function closeMobileMenu() {
  sidebar.classList.remove('open');
  mobileMenuButton.setAttribute('aria-expanded', 'false');
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('visible');
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 1900);
}

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const input = document.createElement('textarea');
      input.value = text;
      input.setAttribute('readonly', '');
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.appendChild(input);
      input.select();
      const ok = document.execCommand('copy');
      input.remove();
      if (!ok) throw new Error('copy failed');
    }
    showToast('КОМАНДА СКОПИРОВАНА');
  } catch (error) {
    showToast('Не удалось скопировать — выдели команду вручную');
  }
}

function iconFor(type) {
  return ({ weapons: '⌁', armor: '◈', ammo: '▤' })[type] || '✳';
}

const WEAPON_CLASS_LABELS = {
  "pistol": "Пистолеты",
  "rifle": "Винтовки",
  "smg": "Пистолеты-пулемёты",
  "shotgun": "Дробовики",
  "heavy": "Тяжёлое оружие",
  "melee_one": "Одноручное ближнее оружие",
  "melee_two": "Двуручное ближнее оружие",
  "unarmed": "Безоружное оружие",
  "grenade": "Гранаты и маяки",
  "mine": "Мины и ловушки"
};

function categoryLabel(type, item) {
  if (type === 'weapons') {
    return WEAPON_CLASS_LABELS[item.weaponClass] || 'Не классифицировано';
  }
  if (type === 'armor') {
    if (/power|t-45|t-51|t-60|x-01|tessa|vengeance/i.test(item.name)) return 'Силовая броня';
    if (/dog|muzzle|collar/i.test(item.name)) return 'Броня для Псины';
    if (/helmet|helm|hood|mask|cowl|cap/i.test(item.name)) return 'Головной убор';
    return 'Одежда / броня';
  }
  if (type === 'ammo') return item.ammoType || 'Боеприпасы';
  return 'Общее';
}

function getCommand(item, quantity = '[количество]') {
  // Команду выдачи строим только из полного восьмизначного Form ID.
  const id = String(item.itemId || '').toUpperCase();
  if (/^[0-9A-F]{8}$/.test(id)) return `player.additem ${id} ${quantity}`;
  return null;
}

function commandHelp(item) {
  let base;
  if (!item.itemId && item.contentType) {
    base = `Это содержимое типа ${item.contentType}; индекс лёгкого плагина зависит от набора установленных модулей. Найди точный Form ID в своей игре: help \"${item.name}\" 4.`;
  } else if (!item.itemId) {
    base = `Для этого предмета нет подтверждённого Form ID, поэтому команда не генерируется. Проверь запись в игре: help \"${item.name}\" 4.`;
  } else if (item.dlc) {
    base = `В базе указан полный Form ID ${item.itemId} для стандартного порядка всех шести официальных DLC. Если добавлены Creation Club-плагины или моды, меняющие порядок загрузки, проверь точный ID в своей игре: help \"${item.name}\" 4.`;
  } else {
    base = 'Открой консоль клавишей ~ (раскладка и клавиша зависят от клавиатуры), вставь команду и нажми Enter. Команды additem применимы на ПК.';
  }
  return item.idWarning ? `${base} ${item.idWarning}` : base;
}

function dlcLabel(item) {
  if (window.F4_TRANSLATE_DLC_ITEM) return window.F4_TRANSLATE_DLC_ITEM(item);
  if (item.contentType) return item.contentType;
  return item.dlcName || (item.dlc ? 'DLC' : 'BASE GAME');
}

function searchIcon() {
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.5"></circle><path d="m16 16 4.5 4.5"></path></svg>';
}

function headerBlock(eyebrow, title, description, countText = '') {
  return `
    <div class="page-heading">
      <div class="luna-titlebar"><h1>${escapeHtml(title)}</h1></div>
      <div class="luna-heading-body">
        <div><div class="eyebrow">${escapeHtml(eyebrow)}</div><p>${escapeHtml(description)}</p></div>
        ${countText ? `<div class="heading-meta"><strong>${escapeHtml(countText)}</strong></div>` : ''}
      </div>
    </div>
    <div class="rule"></div>`;
}

function renderHome() {
  const { weapons, armor, ammo, collectibles, companions, commands, map, bats } = meta.counts;
  const count = weapons + armor + ammo + collectibles + companions;
  const officialDlc = meta.officialDlc.map((dlc) => `<span class=\"dlc-chip\"><b>${escapeHtml(dlc.prefix)}</b>${escapeHtml(dlc.name)}</span>`).join('');
  app.innerHTML = `
    <div class="page-wrap">
      <section class="hero">
        <div class="luna-titlebar hero-kicker">ПОЛЕВОЙ СПРАВОЧНИК · СОСТОЯНИЕ: АКТИВЕН</div>
        <div class="hero-copy">
          <h1>Добро пожаловать<br>в <em>Содружество.</em></h1>
          <p>Твой русскоязычный справочник Fallout 4: оружие, броня, коллекционные находки, компаньоны, карты и консольные команды.</p>
          <div class="hero-actions">
            <a class="button button-primary" href="#items">Открыть все предметы <span>↗</span></a>
            <a class="button" href="#cheats">Команды консоли <span>⌘</span></a>
          </div>
        </div>
        <div class="hero-art" aria-hidden="true">
          <div class="pip-ring"><span class="pip-tick t1"></span><span class="pip-tick t2"></span><span class="pip-tick t3"></span><div class="pip-core">FO4</div></div>
          <div class="hero-coordinate">42° 15′ N / 71° 03′ W</div>
        </div>
      </section>

      <div class="section-row"><h2 class="section-title">РАЗДЕЛЫ АРХИВА</h2><span class="section-aside">${count} ПРЕДМЕТОВ И ПРОФИЛЕЙ</span></div>
      <div class="category-grid">
        <a class="category-card" href="#cheats"><span class="cat-count">${commands} КОМАНД</span><span class="cat-icon" aria-hidden="true"></span><h3>Чит-коды</h3><p>Команды и консольные функции</p></a>
        <a class="category-card" href="#map"><span class="cat-count">${map} МЕСТ</span><span class="cat-icon" aria-hidden="true"></span><h3>Интерактивная карта</h3><p>Регионы и места находок</p></a>
        <a class="category-card" href="#items"><span class="cat-icon" aria-hidden="true"></span><h3>Все предметы</h3><p>Единый каталог Form ID, ресурсов и команд</p></a>
        <a class="category-card" href="#weapons"><span class="cat-count">${weapons} ПРЕДМ.</span><span class="cat-icon" aria-hidden="true"></span><h3>Оружие</h3><p>Стволы, энергетика и ближний бой</p></a>
        <a class="category-card" href="#armor"><span class="cat-count">${armor} ПРЕДМ.</span><span class="cat-icon" aria-hidden="true"></span><h3>Броня</h3><p>Защита, одежда и силовые рамы</p></a>
        <a class="category-card" href="#ammo"><span class="cat-count">${ammo} ПРЕДМ.</span><span class="cat-icon" aria-hidden="true"></span><h3>Боеприпасы</h3><p>Патроны, топливо и ядерные блоки</p></a>
        <a class="category-card" href="#collectibles"><span class="cat-count">${collectibles} НАХОДОК</span><span class="cat-icon" aria-hidden="true"></span><h3>Коллекция</h3><p>Пупсы, журналы, комиксы и игры для Пип-Боя</p></a>
        <a class="category-card" href="#companions"><span class="cat-count">${companions} СПУТНИКОВ</span><span class="cat-icon" aria-hidden="true"></span><h3>Компаньоны</h3><p>Места встречи, предпочтения, отношения и задания</p></a>
        <a class="category-card" href="#builds"><span class="cat-icon" aria-hidden="true"></span><h3>Билды персонажей</h3><p>SPECIAL, перки и испытания для новичков и ветеранов</p></a>
        <a class="category-card" href="#settlements"><span class="cat-icon" aria-hidden="true"></span><h3>Калькулятор поселений</h3><p>Потребности жителей и список материалов</p></a>
        <a class="category-card" href="#factions"><span class="cat-icon" aria-hidden="true"></span><h3>Фракции и задания</h3><p>Вступление, награды, развилки и скрытие спойлеров</p></a>
        <a class="category-card" href="#bats"><span class="cat-count">${bats} TXT</span><span class="cat-icon" aria-hidden="true"></span><h3>BAT / TXT файлы</h3><p>Материалы, патроны, медикаменты и прокачка персонажа</p></a>
      </div>

      <div class="section-row"><h2 class="section-title">ОФИЦИАЛЬНЫЕ ДОПОЛНЕНИЯ</h2><span class="section-aside">6 / 6 В БАЗЕ</span></div>
      <div class="dlc-coverage">${officialDlc}</div>

      <div class="section-row"><h2 class="section-title">БЫСТРАЯ ПАМЯТКА</h2><span class="section-aside">ПЕРЕД ИСПОЛЬЗОВАНИЕМ</span></div>
      <div class="note-strip"><span class="note-symbol">i</span><div><strong>Важно:</strong> команды консоли работают в PC-версии. Перед изменением мира или инвентаря создай отдельное сохранение. Для официальных DLC указан стандартный полный Form ID. Если установлены Creation Club или моды, проверь точный код командой help "название" 4.</div></div>
      <div class="note-strip"><span class="note-symbol">✳</span><div>Изображения загружаются только при совпадении с предметом. Если точной картинки нет или источник недоступен, остаётся встроенная иконка категории.</div></div>
    </div>`;
}

function renderCatalog(type) {
  state.search = '';
  state.category = 'all';
  state.dlc = 'all';
  state.sort = 'name';
  state.visibleCount = PAGE_SIZE;
  const info = PAGE_INFO[type];
  const records = state.db[type];
  const categories = [...new Set(catalogIndex(type).map(row => row.category))].sort((a,b) => a.localeCompare(b, 'ru'));
  const filterOptions = ['<option value="all">Все категории</option>', ...categories.map((category) => `<option value="${escapeHtml(category)}">${escapeHtml(category)}</option>`)].join('');
  const dlcValues = [...new Set(catalogIndex(type).map(row => row.dlc))].sort((a,b) => a.localeCompare(b, 'ru'));
  const dlcOptions = ['<option value="all">Все дополнения</option>', ...dlcValues.map((value) => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`)].join('');
  app.innerHTML = `
    <div class="page-wrap" data-catalog="${type}">
      ${headerBlock('АРХИВ / 0' + ({cheats:1,weapons:2,armor:3,ammo:4}[type]), info.title, info.intro, `${records.length} ЗАПИСЕЙ`)}
      <div class="toolbar">
        <label class="search-box">${searchIcon()}<input class="search-input" id="catalog-search" type="search" placeholder="Поиск по названию или Form ID…" autocomplete="off" aria-label="Поиск по каталогу"></label>
        <select class="filter-select" id="catalog-filter" aria-label="Фильтр по категории">${filterOptions}</select>
        <select class="filter-select" id="catalog-dlc-filter" aria-label="Фильтр по дополнению">${dlcOptions}</select>
        <select class="filter-select" id="catalog-sort" aria-label="Сортировка"><option value="name">По названию</option><option value="quest">Сначала квестовые *</option><option value="id">По Form ID</option></select>
        <div class="result-count" id="result-count"></div>
      </div>
      <div class="item-grid" id="item-grid" aria-live="polite"></div>
      <div class="more-row" id="more-row"></div>
      ${type === 'ammo' ? window.F4_WEAPON_AMMO.renderExtraAmmo() : ''}
      ${type === 'weapons' ? '<div class="note-strip"><span class="note-symbol">*</span><div>Звёздочкой отмечены уникальные предметы, связанные с квестами. Подробность и название задания указаны в карточке предмета.</div></div>' : ''}
      ${type === 'armor' ? '<div class="note-strip"><span class="note-symbol">*</span><div>Звёздочкой отмечены квестовые награды и предметы, которые добываются в ходе заданий.</div></div><div class="note-strip"><span class="note-symbol">i</span><div>Ядерный блок нужен для питания надетой силовой брони, а не для каждой отдельной детали как расходник. Ссылка на блок в карточке — быстрый переход к его ID и команде выдачи.</div></div>' : ''}
      ${type === 'ammo' ? '<div class="note-strip"><span class="note-symbol">i</span><div>Включён ядерный блок: он не является обычным патроном, но используется силовой бронёй и поэтому вынесен сюда как отдельная связанная запись.</div></div>' : ''}
    </div>`;

  const search = document.getElementById('catalog-search');
  const filter = document.getElementById('catalog-filter');
  const dlcFilter = document.getElementById('catalog-dlc-filter');
  const sort = document.getElementById('catalog-sort');
  search.addEventListener('input', () => {
    state.search = normalizeSearch(search.value);
    state.visibleCount = PAGE_SIZE;
    window.clearTimeout(state.searchTimer);
    state.searchTimer = window.setTimeout(() => { if (search.isConnected) updateCatalog(type); }, 85);
  });
  filter.addEventListener('change', () => { state.category = filter.value; state.visibleCount = PAGE_SIZE; updateCatalog(type); });
  dlcFilter.addEventListener('change', () => { state.dlc = dlcFilter.value; state.visibleCount = PAGE_SIZE; updateCatalog(type); });
  sort.addEventListener('change', () => { state.sort = sort.value; state.visibleCount = PAGE_SIZE; updateCatalog(type); });
  window.F4_WEAPON_AMMO.bindAmmoQuantity(app);
  updateCatalog(type);
}

function normalizeSearch(value) {
  return String(value || '').trim().toLocaleLowerCase('ru').replace(/ё/g, 'е');
}
function catalogIndex(type) {
  if (!state.index.has(type)) {
    const rows = state.db[type].map(item => {
      const name = window.displayName(type, item);
      const category = categoryLabel(type,item);
      const dlc = window.dlcLabel(item);
      return { item, name, category, dlc, search: normalizeSearch([name,item.name,item.idLabel,category,dlc,item.dlcName,item.description,type === 'weapons' ? window.F4_WEAPON_AMMO.ammoSearch(item) : ''].join(' ')) };
    });
    const byName = (a,b) => a.name.localeCompare(b.name, 'ru');
    state.index.set(type, { name: rows.sort(byName), quest: [...rows].sort((a,b) => Number(Boolean(b.item.questReward))-Number(Boolean(a.item.questReward)) || byName(a,b)), id: [...rows].sort((a,b) => (a.item.idLabel || '').localeCompare(b.item.idLabel || '') || byName(a,b)) });
  }
  return state.index.get(type)[state.sort] || state.index.get(type).name;
}
function filteredItems(type) {
  return catalogIndex(type).filter(row => (!state.search || row.search.includes(state.search)) && (state.category === 'all' || row.category === state.category) && (state.dlc === 'all' || row.dlc === state.dlc)).map(row => row.item);
}

function updateCatalog(type) {
  const filtered = filteredItems(type);
  const visible = filtered.slice(0, Math.min(state.visibleCount, filtered.length));
  const grid = document.getElementById('item-grid');
  const count = document.getElementById('result-count');
  const more = document.getElementById('more-row');
  if (!grid || !count || !more) return;

  count.innerHTML = `ПОКАЗАНО <strong>${visible.length}</strong> / ${filtered.length}`;
  grid.innerHTML = visible.length ? visible.map((item) => window.cardTemplate(type, item)).join('') : `
    <div class="empty-state"><div><strong>Ничего не найдено</strong><span>Измени запрос или сбрось выбранную категорию.</span></div></div>`;
  more.innerHTML = filtered.length > visible.length
    ? `<button class="button" id="show-all">Показать всё <span>↓</span></button>`
    : '';
  const showAllButton = document.getElementById('show-all');
  if (showAllButton) showAllButton.addEventListener('click', () => {
    state.visibleCount = filtered.length;
    grid.insertAdjacentHTML('beforeend', filtered.slice(visible.length).map(item => window.cardTemplate(type,item)).join(''));
    count.innerHTML = `ПОКАЗАНО <strong>${filtered.length}</strong> / ${filtered.length}`;
    more.replaceChildren();
    observeImages(grid);
  });
  observeImages(grid);
}

function renderCheats() {
  app.innerHTML = `
    <div class="page-wrap">
      ${headerBlock('АРХИВ / 01', PAGE_INFO.cheats.title, PAGE_INFO.cheats.intro, `${state.db.commands.length} КОМАНД`)}
      <div class="toolbar">
        <label class="search-box">${searchIcon()}<input class="search-input" id="cheat-search" type="search" placeholder="Найти команду…" autocomplete="off" aria-label="Поиск по командам"></label>
        <div class="result-count" id="cheat-count"></div>
      </div>
      <div class="cheat-list" id="cheat-list"></div>
      <div class="note-strip"><span class="note-symbol">!</span><div>Консольные команды доступны на ПК. Некоторые команды меняют состояние мира и квестов. Перед применением сохраняйся отдельно; на консолях PlayStation и Xbox ввод таких команд штатно недоступен.</div></div>
    </div>`;
  const input = document.getElementById('cheat-search');
  input.addEventListener('input', () => updateCheats(input.value.trim().toLocaleLowerCase('ru')));
  updateCheats('');
}

function updateCheats(query) {
  const items = state.db.commands.filter((command) => `${command.name} ${command.command} ${command.description}`.toLocaleLowerCase('ru').includes(query));
  document.getElementById('cheat-count').innerHTML = `<strong>${items.length}</strong> / ${state.db.commands.length} КОМАНД`;
  document.getElementById('cheat-list').innerHTML = items.map((item, index) => `
    <article class="cheat-card">
      <div class="cheat-card-top"><h3>${escapeHtml(item.name)}</h3><span class="cheat-index">CMD / ${String(index+1).padStart(2,'0')}</span></div>
      <p>${escapeHtml(item.description)}</p>
      <div class="cheat-command"><code>${escapeHtml(item.command)}</code><button type="button" data-copy="${escapeHtml(item.command)}">КОПИРОВАТЬ</button></div>
    </article>`).join('') || '<div class="empty-state"><div><strong>Команда не найдена</strong><span>Попробуй другое название или часть синтаксиса.</span></div></div>';
}

const sectionScripts = { items: 'all-items.js', map: 'interactive-map.js', collectibles: 'guide-catalogs.js', companions: 'guide-catalogs.js', bats: 'console-batches.js', builds: 'player-tools.js', settlements: 'player-tools.js', factions: 'player-tools.js' };
const scriptRequests = new Map();
function loadSectionScript(file) {
  if (!file) return Promise.resolve();
  if (!scriptRequests.has(file)) {
    const promise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = window.F4_ASSET_URL('./assets/js/' + file);
      script.onload = resolve;
      script.onerror = () => { script.remove(); reject(new Error('Не удалось загрузить раздел.')); };
      document.head.appendChild(script);
    }).catch(error => { scriptRequests.delete(file); throw error; });
    scriptRequests.set(file, promise);
  }
  return scriptRequests.get(file);
}
function decodeId(id) { try { return decodeURIComponent(id); } catch { return id; } }
async function render() {
  const renderId = ++state.renderId;
  if (state.searchTimer) { window.clearTimeout(state.searchTimer); state.searchTimer = null; }
  if (state.imageObserver) { state.imageObserver.disconnect(); state.imageObserver = null; }
  if (state.mapCleanup) { state.mapCleanup(); state.mapCleanup = null; }
  const route = state.route = getRoute();
  document.body.setAttribute('data-background', route.page);
  closeMobileMenu();
  updateNavigation();
  const isGuide = route.page === 'collectibles' || route.page === 'companions';
  const needsGuide = isGuide || route.page === 'items';
  const needsDb = ['items','weapons','armor','ammo','map','cheats','bats'].includes(route.page);
  if ((needsDb && !state.db) || (needsGuide && !state.guide) || (sectionScripts[route.page] && !scriptRequests.has(sectionScripts[route.page]))) {
    app.innerHTML = '<div class="loading-state"><div class="loader"></div><p>ЗАГРУЗКА РАЗДЕЛА…</p></div>';
  }
  try {
    await Promise.all([needsDb ? window.F4_LOAD_DB() : null, needsGuide ? window.F4_LOAD_GUIDE() : null, loadSectionScript(sectionScripts[route.page]), route.page === 'bats' ? loadSectionScript('player-tools.js') : null]);
    if (renderId !== state.renderId) return;
    if (route.page === 'home') window.renderHome();
    else if (route.page === 'cheats') renderCheats();
    else if (['builds','settlements','factions'].includes(route.page)) {
      const data = await window.F4_PLAYER_TOOLS.load(route.page);
      if (renderId !== state.renderId) return;
      if (route.page === 'builds') window.F4_PLAYER_TOOLS.renderBuilds(data);
      else if (route.page === 'settlements') window.F4_PLAYER_TOOLS.renderSettlements(data);
      else window.F4_PLAYER_TOOLS.renderFactions(data);
    }
    else if (route.page === 'items') {
      const data = await window.F4_ALL_ITEMS.load();
      if (renderId !== state.renderId) return;
      window.F4_ALL_ITEMS.render(state.db,state.guide,data);
    }
    else if (route.page === 'bats') {
      window.F4_RENDER_CONSOLE_BATCHES();
      window.F4_PLAYER_TOOLS.renderBatchGenerator(state.db,decodeId(route.itemId||''));
    }
    else if (route.page === 'map') state.mapCleanup = window.F4_RENDER_INTERACTIVE_MAP(state.db, route.itemId);
    else if (isGuide) window.F4_RENDER_GUIDE_CATALOG(state.guide, route.page, route.itemId);
    else if (route.itemId) window.renderDetail(route.page, decodeId(route.itemId));
    else renderCatalog(route.page);
    window.scrollTo({ top: 0, behavior: 'auto' });
  } catch (error) {
    if (renderId !== state.renderId) return;
    app.innerHTML = `<div class="page-wrap"><div class="empty-state"><div><strong>Не удалось загрузить раздел</strong><span>${escapeHtml(error.message)}</span><button type="button" class="button" id="retry-section">Повторить</button></div></div></div>`;
    document.getElementById('retry-section').addEventListener('click', render);
  }
}

function observeImages(root) {
  if (!root) return;
  if (state.imageObserver) state.imageObserver.disconnect();
  const targets = root.querySelectorAll('[data-local-image-name], [data-image-name]');
  if (!targets.length) return;
  if ('IntersectionObserver' in window) {
    state.imageObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          observer.unobserve(entry.target);
          window.loadImageInto(entry.target);
        }
      });
    }, { rootMargin: '360px 0px' });
    targets.forEach((element) => { if (element.dataset.imageLoaded !== 'yes') state.imageObserver.observe(element); });
  } else {
    targets.forEach(window.loadImageInto);
  }
}

document.addEventListener('click', (event) => {
  const copyButton = event.target.closest('[data-copy]');
  if (copyButton) {
    event.preventDefault();
    event.stopPropagation();
    copyText(copyButton.dataset.copy);
  }
});

window.addEventListener('hashchange', render);
mobileMenuButton.addEventListener('click', () => {
  const isOpen = sidebar.classList.toggle('open');
  mobileMenuButton.setAttribute('aria-expanded', String(isOpen));
});

document.querySelectorAll('[data-nav]').forEach((link) => link.addEventListener('click', closeMobileMenu));

async function fetchJson(path) {
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  let timeoutId;
  try {
    const load = async () => {
      const response = await fetch(window.F4_ASSET_URL(path), { cache: 'default', ...(controller ? {signal: controller.signal} : {}) });
      if (!response.ok) throw new Error('HTTP ' + response.status + ': ' + path);
      return response.json();
    };
    return await Promise.race([load(), new Promise((_, reject) => {
      timeoutId = window.setTimeout(() => { if (controller) controller.abort(); reject(new Error('Сервер не ответил за 12 секунд.')); }, 12000);
    })]);
  } finally { window.clearTimeout(timeoutId); }
}
window.F4_FETCH_JSON = fetchJson;
let dbPromise, guidePromise;
window.F4_LOAD_DB = () => dbPromise ||= fetchJson(DATA_URL).then(data => {
  if (!['weapons','armor','ammo','commands'].every(key => Array.isArray(data[key]))) throw new Error('Основная база повреждена.');
  state.db = data; return data;
}).catch(error => { dbPromise = null; throw error; });
window.F4_LOAD_GUIDE = () => guidePromise ||= fetchJson(GUIDE_DATA_URL).then(data => {
  if (!Array.isArray(data.collectibles) || !Array.isArray(data.companions)) throw new Error('Данные справочника повреждены.');
  state.guide = data; return data;
}).catch(error => { guidePromise = null; throw error; });
// All deferred scripts must be initialized before the first render.
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render, {once:true});
else if (document.readyState === 'interactive') document.addEventListener('DOMContentLoaded', render, {once:true});
else render();
