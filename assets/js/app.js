'use strict';

const DATA_URL = './data/db.json?v=20261219.10';
const GUIDE_DATA_URL = './data/guide-data.json?v=20261220.6';
const PAGE_SIZE = 24;

const state = {
  db: null,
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
  const supported = ['home', 'cheats', 'map', 'weapons', 'armor', 'ammo', 'collectibles', 'companions', 'bats'];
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
  if (state.db) {
    document.getElementById('weapons-count').textContent = state.db.weapons.length;
    document.getElementById('armor-count').textContent = state.db.armor.length;
    document.getElementById('ammo-count').textContent = state.db.ammo.length;
    const mapCount = document.getElementById('map-count');
    if (mapCount) mapCount.textContent = [...state.db.weapons, ...state.db.armor].filter((item) => item.locationMap).length;
    const collectiblesCount = document.getElementById('collectibles-count');
    if (collectiblesCount) collectiblesCount.textContent = (state.db.collectibles || []).length;
    const companionsCount = document.getElementById('companions-count');
    if (companionsCount) companionsCount.textContent = (state.db.companions || []).length;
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
      <div>
        <div class="eyebrow">${escapeHtml(eyebrow)}</div>
        <h1>${escapeHtml(title)}</h1>
        <p>${escapeHtml(description)}</p>
      </div>
      ${countText ? `<div class="heading-meta"><strong>${escapeHtml(countText)}</strong><span>·</span><span>DATABASE INDEX</span></div>` : ''}
    </div>
    <div class="rule"></div>`;
}

function renderHome() {
  const count = state.db.weapons.length + state.db.armor.length + state.db.ammo.length + (state.db.collectibles || []).length + (state.db.companions || []).length;
  const officialDlc = (state.db.meta.officialDlc || []).map((dlc) => `<span class=\"dlc-chip\"><b>${escapeHtml(dlc.prefix)}</b>${escapeHtml(dlc.name)}</span>`).join('');
  app.innerHTML = `
    <div class="page-wrap">
      <section class="hero">
        <div class="hero-copy">
          <div class="hero-kicker">ПОЛЕВОЙ СПРАВОЧНИК · СОСТОЯНИЕ: АКТИВЕН</div>
          <h1>Добро пожаловать<br>в <em>Содружество.</em></h1>
          <p>Твой русскоязычный справочник Fallout 4: оружие, броня, коллекционные находки, компаньоны, карты и консольные команды.</p>
          <div class="hero-actions">
            <a class="button button-primary" href="#weapons">Открыть каталог оружия <span>↗</span></a>
            <a class="button" href="#cheats">Команды консоли <span>⌘</span></a>
          </div>
        </div>
        <div class="hero-art" aria-hidden="true">
          <div class="pip-ring"><span class="pip-tick t1"></span><span class="pip-tick t2"></span><span class="pip-tick t3"></span><div class="pip-core">FO4</div></div>
          <div class="hero-coordinate">42° 15′ N / 71° 03′ W</div>
        </div>
      </section>

      <div class="section-row"><h2 class="section-title">РАЗДЕЛЫ АРХИВА</h2><span class="section-aside">${count} ЗАПИСЕЙ В БАЗЕ</span></div>
      <div class="category-grid">
        <a class="category-card" href="#cheats"><span class="cat-count">23 CMD</span><span class="cat-icon">⌘</span><h3>Чит-коды</h3><p>Команды и консольные функции</p></a>
        <a class="category-card" href="#weapons"><span class="cat-count">${state.db.weapons.length} ITEMS</span><span class="cat-icon">⌁</span><h3>Оружие</h3><p>Стволы, энергетика и ближний бой</p></a>
        <a class="category-card" href="#armor"><span class="cat-count">${state.db.armor.length} ITEMS</span><span class="cat-icon">◈</span><h3>Броня</h3><p>Защита, одежда и силовые рамы</p></a>
        <a class="category-card" href="#ammo"><span class="cat-count">${state.db.ammo.length} ПРЕДМ.</span><span class="cat-icon">▤</span><h3>Боеприпасы</h3><p>Патроны, топливо и ядерные блоки</p></a>
        <a class="category-card" href="#collectibles"><span class="cat-count">${(state.db.collectibles || []).length} НАХОДОК</span><span class="cat-icon">✦</span><h3>Коллекция</h3><p>Пупсы, журналы, комиксы и игры для Пип-Боя</p></a>
        <a class="category-card" href="#companions"><span class="cat-count">${(state.db.companions || []).length} СПУТНИКОВ</span><span class="cat-icon">♙</span><h3>Компаньоны</h3><p>Места встречи, предпочтения, отношения и задания</p></a>
        <a class="category-card" href="#bats"><span class="cat-count">14 TXT</span><span class="cat-icon">⌁</span><h3>BAT / TXT файлы</h3><p>Материалы, патроны, медикаменты и прокачка персонажа</p></a>
      </div>

      <div class="section-row"><h2 class="section-title">ОФИЦИАЛЬНЫЕ ДОПОЛНЕНИЯ</h2><span class="section-aside">6 / 6 В БАЗЕ</span></div>
      <div class="dlc-coverage">${officialDlc}</div>

      <div class="section-row"><h2 class="section-title">БЫСТРАЯ ПАМЯТКА</h2><span class="section-aside">ПЕРЕД ИСПОЛЬЗОВАНИЕМ</span></div>
      <div class="note-strip"><span class="note-symbol">i</span><div><strong>Важно:</strong> команды консоли работают в PC-версии. Перед изменением мира или инвентаря создай отдельное сохранение. Для официальных DLC указан стандартный полный Form ID. Если установлены Creation Club или моды, проверь точный код командой help "название" 4.</div></div>
      <div class="note-strip"><span class="note-symbol">✳</span><div>Изображения предметов подтягиваются при просмотре из открытого Fallout Wiki. Если сторонний источник недоступен, карточка покажет лаконичную заглушку — каталог и коды продолжат работать.</div></div>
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
  const categories = [...new Set(records.map((item) => categoryLabel(type, item)))].sort((a,b) => a.localeCompare(b, 'ru'));
  const filterOptions = ['<option value="all">Все категории</option>', ...categories.map((category) => `<option value="${escapeHtml(category)}">${escapeHtml(category)}</option>`)].join('');
  const dlcValues = [...new Set(records.map(dlcLabel))].sort((a,b) => a.localeCompare(b, 'ru'));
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
      ${type === 'weapons' ? '<div class="note-strip"><span class="note-symbol">*</span><div>Звёздочкой отмечены уникальные предметы, связанные с квестами. Подробность и название задания указаны в карточке предмета.</div></div>' : ''}
      ${type === 'armor' ? '<div class="note-strip"><span class="note-symbol">*</span><div>Звёздочкой отмечены квестовые награды и предметы, которые добываются в ходе заданий.</div></div><div class="note-strip"><span class="note-symbol">i</span><div>Ядерный блок нужен для питания надетой силовой брони, а не для каждой отдельной детали как расходник. Ссылка на блок в карточке — быстрый переход к его ID и команде выдачи.</div></div>' : ''}
      ${type === 'ammo' ? '<div class="note-strip"><span class="note-symbol">i</span><div>Включён ядерный блок: он не является обычным патроном, но используется силовой бронёй и поэтому вынесен сюда как отдельная связанная запись.</div></div>' : ''}
    </div>`;

  const search = document.getElementById('catalog-search');
  const filter = document.getElementById('catalog-filter');
  const dlcFilter = document.getElementById('catalog-dlc-filter');
  const sort = document.getElementById('catalog-sort');
  search.addEventListener('input', () => {
    state.search = search.value.trim().toLocaleLowerCase('ru');
    state.visibleCount = PAGE_SIZE;
    window.clearTimeout(state.searchTimer);
    state.searchTimer = window.setTimeout(() => updateCatalog(type), 85);
  });
  filter.addEventListener('change', () => { state.category = filter.value; state.visibleCount = PAGE_SIZE; updateCatalog(type); });
  dlcFilter.addEventListener('change', () => { state.dlc = dlcFilter.value; state.visibleCount = PAGE_SIZE; updateCatalog(type); });
  sort.addEventListener('change', () => { state.sort = sort.value; state.visibleCount = PAGE_SIZE; updateCatalog(type); });
  updateCatalog(type);
}

function filteredItems(type) {
  let items = [...state.db[type]];
  if (state.search) {
    items = items.filter((item) => `${item.name} ${item.idLabel} ${item.dlcName || ''} ${item.description || ''}`.toLocaleLowerCase('ru').includes(state.search));
  }
  if (state.category !== 'all') items = items.filter((item) => categoryLabel(type, item) === state.category);
  if (state.dlc !== 'all') items = items.filter((item) => dlcLabel(item) === state.dlc);
  if (state.sort === 'quest') items.sort((a,b) => Number(Boolean(b.questReward)) - Number(Boolean(a.questReward)) || a.name.localeCompare(b.name));
  else if (state.sort === 'id') items.sort((a,b) => (a.idLabel || '').localeCompare(b.idLabel || ''));
  else items.sort((a,b) => a.name.localeCompare(b.name, 'ru'));
  return items;
}

function cardTemplate(type, item) {
  const category = categoryLabel(type, item);
  const isDlc = Boolean(item.dlc);
  const code = item.idLabel || 'ID уточняется';
  return `
    <a class="item-card" href="#${type}/${encodeURIComponent(item.id)}" data-image-name="${escapeHtml(item.imageQuery || item.name)}" data-image-type="${type}" aria-label="Открыть ${escapeHtml(item.name)}">
      <div class="item-art">
        <span class="art-code">${escapeHtml(code)}</span>
        <span class="art-fallback" aria-hidden="true">${iconFor(type)}</span>
      </div>
      <div class="item-card-body">
        <div class="item-card-title">${item.questReward ? '<span class="quest-star" title="Квестовый предмет">*</span>' : ''}<span>${escapeHtml(item.name)}</span></div>
        <div class="item-card-meta"><span>${escapeHtml(category)}</span><span>${escapeHtml(dlcLabel(item))}</span></div>
        <div class="item-card-code ${isDlc ? 'dlc-code' : ''}">${escapeHtml(code)}</div>
      </div>
    </a>`;
}

function updateCatalog(type) {
  const filtered = filteredItems(type);
  const visible = filtered.slice(0, Math.min(state.visibleCount, filtered.length));
  const grid = document.getElementById('item-grid');
  const count = document.getElementById('result-count');
  const more = document.getElementById('more-row');
  if (!grid || !count || !more) return;

  count.innerHTML = `ПОКАЗАНО <strong>${visible.length}</strong> / ${filtered.length}`;
  grid.innerHTML = visible.length ? visible.map((item) => cardTemplate(type, item)).join('') : `
    <div class="empty-state"><div><strong>Ничего не найдено</strong><span>Измени запрос или сбрось выбранную категорию.</span></div></div>`;
  more.innerHTML = filtered.length > visible.length
    ? `<button class="button" id="show-all">Показать всё <span>↓</span></button>`
    : '';
  const showAllButton = document.getElementById('show-all');
  if (showAllButton) showAllButton.addEventListener('click', () => {
    state.visibleCount = filtered.length;
    updateCatalog(type);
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

function renderDetail(type, id) {
  const item = state.db[type].find((entry) => entry.id === id);
  if (!item) {
    app.innerHTML = `<div class="page-wrap">${headerBlock('АРХИВ / ОШИБКА', 'Предмет не найден', 'Возможно, ссылка устарела или запись была удалена.')}<a class="button" href="#${type}">Вернуться в каталог</a></div>`;
    return;
  }
  const command = getCommand(item, '1');
  const stats = item.stats || {};
  const statRows = [];
  if (type === 'weapons') {
    if (stats.damage != null) statRows.push(['Базовый урон', stats.damage]);
    if (stats.fireRate != null) statRows.push(['Скорострельность', stats.fireRate]);
    if (stats.magazine != null) statRows.push(['Магазин', stats.magazine]);
    if (stats.range != null) statRows.push(['Дальность', stats.range]);
    if (stats.accuracy != null) statRows.push(['Точность', stats.accuracy]);
    if (stats.ammo) statRows.push(['Боеприпас', stats.ammo]);
    if (stats.weight != null) statRows.push(['Вес', stats.weight]);
    if (stats.value != null) statRows.push(['Стоимость', stats.value]);
  } else if (type === 'armor') {
    if (stats.damageResistance != null) statRows.push(['Сопр. урону', stats.damageResistance]);
    if (stats.energyResistance != null) statRows.push(['Сопр. энергии', stats.energyResistance]);
    if (stats.radiationResistance != null) statRows.push(['Сопр. радиации', stats.radiationResistance]);
    if (stats.weight != null) statRows.push(['Вес', stats.weight]);
    if (stats.value != null) statRows.push(['Стоимость', stats.value]);
  } else if (type === 'ammo') {
    statRows.push(['Тип', item.ammoType || 'Боеприпасы']);
    statRows.push(['Form ID', item.idLabel]);
  }

  let relationship = '';
  if (type === 'weapons' && item.ammoLinkId) {
    const linkedAmmo = state.db.ammo.find((ammo) => ammo.id === item.ammoLinkId);
    if (linkedAmmo) relationship = `<div class="command-help">Боеприпас: <a class="inline-link" href="#ammo/${encodeURIComponent(linkedAmmo.id)}">${escapeHtml(linkedAmmo.name)} ↗</a></div>`;
  }
  if (type === 'armor' && item.requiresAmmoId) {
    const core = state.db.ammo.find((ammo) => ammo.id === item.requiresAmmoId);
    if (core) relationship = `<div class="command-help">Питание силовой брони: <a class="inline-link" href="#ammo/${encodeURIComponent(core.id)}">${escapeHtml(core.name)} · ${escapeHtml(core.idLabel)} ↗</a></div>`;
  }
  const questTag = item.questReward ? `<span class="item-flag">* КВЕСТОВЫЙ ПРЕДМЕТ</span>` : '';
  const description = item.description || 'Подробное описание для этой записи пока не добавлено.';
  const noStats = type !== 'ammo' && !statRows.length;
  const imageName = item.name;

  app.innerHTML = `
    <div class="page-wrap">
      <div class="detail-topline"><a class="back-link" href="#${type}"><span>←</span> НАЗАД К СПИСКУ</a><span class="detail-kicker">${escapeHtml(type.toUpperCase())} / ${escapeHtml(dlcLabel(item))}</span></div>
      <div class="detail-layout">
        <div class="detail-visual" data-local-image-name="${escapeHtml(item.name)}" data-local-image-type="${type}" data-local-image-alt="${escapeHtml(item.name)}">
          <span class="detail-visual-label">ARCHIVE PREVIEW / ${escapeHtml(item.idLabel)}</span>
          <span class="art-fallback" aria-hidden="true">${iconFor(type)}</span>
          <span class="detail-visual-corner">COMMONWEALTH · 2287</span>
        </div>
        <div class="detail-info">
          <div class="detail-title-row"><h1>${escapeHtml(item.name)}</h1>${questTag}</div>
          <p class="detail-description">${escapeHtml(description)}${item.specialEffect ? `<br><br><strong>Особенность:</strong> ${escapeHtml(item.specialEffect)}.` : ''}${item.questName ? `<br><br><strong>Связанное задание:</strong> ${escapeHtml(item.questName)}.` : ''}</p>
          <section class="data-panel">
            <div class="panel-heading"><span>ХАРАКТЕРИСТИКИ</span><span>${statRows.length ? 'БАЗОВЫЕ ДАННЫЕ' : 'НЕТ ПРОВЕРЕННЫХ ЧИСЕЛ'}</span></div>
            ${statRows.length ? `<div class="stats-grid">${statRows.map(([label,value]) => `<div class="stat"><div class="stat-label">${escapeHtml(label)}</div><div class="stat-value">${escapeHtml(value)}</div></div>`).join('')}</div>` : `<div class="command-panel"><div class="command-help">Для этой записи числовые характеристики в текущей версии архива не подтверждены. Значения не подставляются автоматически, чтобы не показывать выдуманные цифры.</div></div>`}
          </section>
          ${noStats ? `<div class="note-strip"><span class="note-symbol">i</span><div>Уровень персонажа сам по себе не задаёт отдельную линейку характеристик для этого предмета. Урон и защита меняются от модификаций, ранга улучшения, легендарных эффектов и конкретного варианта экипировки.</div></div>` : ''}
          <section class="data-panel">
            <div class="panel-heading"><span>КОНСОЛЬ / ПОЛУЧИТЬ ПРЕДМЕТ</span><span>PC ONLY</span></div>
            <div class="command-panel">
              <div class="command-row"><code class="command-code">${escapeHtml(command || 'Form ID не указан')}</code>${command ? `<button class="copy-button" type="button" data-copy="${escapeHtml(command)}">КОПИРОВАТЬ</button>` : ''}</div>
              <p class="command-help">${escapeHtml(commandHelp(item))}</p>
              ${relationship}
            </div>
          </section>
          <div class="source-line">Источник ID: <a href="${escapeHtml(item.sourceUrl || '#')}" target="_blank" rel="noopener noreferrer">открыть справочник ↗</a>${stats.source ? ` · Характеристики: <a href="${escapeHtml(stats.source)}" target="_blank" rel="noopener noreferrer">источник ↗</a>` : ''}</div>
        </div>
      </div>
    </div>`;
  observeImages(app);
}

function render() {
  if (state.searchTimer) { window.clearTimeout(state.searchTimer); state.searchTimer = null; }
  if (state.imageObserver) { state.imageObserver.disconnect(); state.imageObserver = null; }
  state.route = getRoute();
  closeMobileMenu();
  updateNavigation();
  if (!state.db) return;
  if (state.route.itemId && ['weapons','armor','ammo'].includes(state.route.page)) {
    renderDetail(state.route.page, decodeURIComponent(state.route.itemId));
  } else if (state.route.page === 'home') {
    renderHome();
  } else if (state.route.page === 'cheats') {
    renderCheats();
  } else if (state.route.page === 'bats') {
    if (typeof window.F4_RENDER_CONSOLE_BATCHES === 'function') window.F4_RENDER_CONSOLE_BATCHES();
    else app.innerHTML = '<div class="page-wrap"><div class="empty-state"><div><strong>Раздел BAT / TXT не загрузился</strong><span>Обнови страницу.</span></div></div></div>';
  } else if (state.route.page === 'map') {
    if (typeof window.F4_RENDER_INTERACTIVE_MAP === 'function') window.F4_RENDER_INTERACTIVE_MAP(state.db, state.route.itemId);
    else app.innerHTML = '<div class="page-wrap"><div class="empty-state"><div><strong>Карта не загрузилась</strong><span>Обнови страницу или открой каталог.</span></div></div></div>';
  } else if (state.route.page === 'collectibles' || state.route.page === 'companions') {
    if (typeof window.F4_RENDER_GUIDE_CATALOG === 'function') window.F4_RENDER_GUIDE_CATALOG(state.db, state.route.page, state.route.itemId);
    else app.innerHTML = '<div class="page-wrap"><div class="empty-state"><div><strong>Раздел справочника не загрузился</strong><span>Обнови страницу.</span></div></div></div>';
  } else {
    renderCatalog(state.route.page);
  }
  updateNavigation();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

async function getWikiImage(searchName, type = 'weapons') {
  const normalized = String(searchName || '').replace(/\s+Fallout 4$/i, '').trim();
  const cacheKey = `${type}:${normalized}`;
  if (state.imageCache.has(cacheKey)) return state.imageCache.get(cacheKey);
  const result = typeof window.F4_GET_STATIC_IMAGE === 'function'
    ? window.F4_GET_STATIC_IMAGE(type, normalized)
    : null;
  state.imageCache.set(cacheKey, Promise.resolve(result));
  return result;
}

function createImageElement(src, alt, className) {
  const img = document.createElement('img');
  img.src = src;
  img.alt = alt;
  img.className = className;
  img.loading = 'eager';
  img.decoding = 'async';
  img.referrerPolicy = 'no-referrer';
  img.addEventListener('error', () => img.remove(), { once: true });
  return img;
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
          loadImageInto(entry.target);
        }
      });
    }, { rootMargin: '360px 0px' });
    targets.forEach((element) => state.imageObserver.observe(element));
  } else {
    targets.forEach(loadImageInto);
  }
}

async function loadImageInto(container) {
  const name = container.dataset.localImageName || container.dataset.imageName;
  const type = container.dataset.localImageType || container.dataset.imageType || 'weapons';
  if (!name || container.dataset.imageLoaded === 'yes') return;
  container.dataset.imageLoaded = 'yes';
  const result = await getWikiImage(name, type);
  if (!result || !container.isConnected) return;
  const isDetail = container.classList.contains('detail-visual');
  const candidates = (result.candidates || [result.url]).filter(Boolean);
  for (const src of candidates) {
    const img = createImageElement(src, container.dataset.localImageAlt || container.dataset.imageAlt || name, isDetail ? 'detail-image' : '');
    container.appendChild(img);
    try {
      await img.decode();
      if (!img.naturalWidth || !img.naturalHeight) throw new Error('Image has empty dimensions');
      container.classList.add('has-image');
      if (isDetail && result.pageUrl) {
        const link = document.createElement('a');
        link.href = result.pageUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.className = 'detail-visual-corner';
        link.textContent = 'ИСТОЧНИК ИЗОБРАЖЕНИЯ ↗';
        container.querySelector('.detail-visual-corner')?.replaceWith(link);
      }
      return;
    } catch (error) {
      img.remove();
    }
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

async function fetchDatabase() {
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  let timeoutId;
  const load = async () => {
    const options = { cache: 'default' };
    if (controller) options.signal = controller.signal;
    const [response, guideResponse] = await Promise.all([fetch(DATA_URL, options), fetch(GUIDE_DATA_URL, options)]);
    if (!response.ok) throw new Error(`Не удалось загрузить основную базу: ${response.status}`);
    if (!guideResponse.ok) throw new Error(`Не удалось загрузить справочники: ${guideResponse.status}`);
    const [database, guideData] = await Promise.all([response.json(), guideResponse.json()]);
    if (!database || !Array.isArray(database.weapons) || !Array.isArray(database.armor) || !Array.isArray(database.ammo)) {
      throw new Error('Структура data/db.json повреждена.');
    }
    if (!guideData || !Array.isArray(guideData.collectibles) || !Array.isArray(guideData.companions)) {
      throw new Error('Структура data/guide-data.json повреждена.');
    }
    database.collectibles = guideData.collectibles;
    database.companions = guideData.companions;
    database.guideSources = guideData.sources || [];
    return database;
  };
  try {
    return await Promise.race([
      load(),
      new Promise((_, reject) => {
        timeoutId = window.setTimeout(() => {
          if (controller) controller.abort();
          reject(new Error('База не ответила за 12 секунд. Проверь интернет-соединение и обнови страницу.'));
        }, 12000);
      })
    ]);
  } finally {
    window.clearTimeout(timeoutId);
  }
}

window.F4_DB_READY = window.F4_DB_READY || fetchDatabase();

async function init() {
  try {
    state.db = await window.F4_DB_READY;
    render();
  } catch (error) {
    app.innerHTML = `
      <div class="page-wrap">
        <div class="empty-state"><div><strong>Не удалось загрузить архив</strong><span>${escapeHtml(error.message)}<br>Убедись, что сайт открыт через локальный веб-сервер или GitHub Pages, а файл data/db.json находится в репозитории.</span></div></div>
      </div>`;
  }
}

init();
