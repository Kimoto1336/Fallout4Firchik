/* Russian-first collectible and companion catalog for Fallout4Firchik. */
(() => {
  'use strict';

  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const regionNames = {
    commonwealth: 'Содружество',
    farharbor: 'Фар-Харбор',
    nukaworld: 'Нука-Уорлд'
  };
  const offsets = {
    commonwealth: '0%',
    farharbor: '-33.333333%',
    nukaworld: '-66.666667%'
  };
  const sourceNames = {
    bobblehead: 'Пупсы',
    magazine: 'Журналы и комиксы',
    book: 'Книга',
    holotape: 'Голозаписи',
    human: 'Человек',
    ghoul: 'Гуль',
    synth: 'Синт',
    robot: 'Робот',
    dog: 'Пёс',
    supermutant: 'Супермутант'
  };

  const iconMarkup = (key) => {
    const paths = {
      bobblehead: '<path d="M36 16c-9 0-16 7-16 17v7c0 6 3 10 8 13l-2 9h28l-2-9c5-3 8-7 8-13v-7c0-10-7-17-16-17z"/><path d="M28 37h3m18 0h-3M34 48q8 6 16 0M30 16l-3-6m25 6 3-6M39 16v-7"/><path d="M31 62v10m18-10v10M24 76h32"/>',
      magazine: '<path d="M23 15h42v64H23z"/><path d="M30 23h28v36H30zM30 67h28M36 29h16M36 36h16M36 43h12"/><path d="M18 20v64h42"/>',
      book: '<path d="M12 23q17-8 36 2 19-10 36-2v48q-17-7-36 3-19-10-36-3z"/><path d="M48 25v49M20 34q12-4 21 2M20 44q12-4 21 2M76 34q-12-4-21 2M76 44q-12-4-21 2"/>',
      holotape: '<rect x="17" y="23" width="62" height="49" rx="5"/><rect x="24" y="30" width="48" height="21" rx="2"/><circle cx="34" cy="60" r="4"/><circle cx="62" cy="60" r="4"/><path d="M42 60h12M31 18h34"/>',
      human: '<circle cx="48" cy="24" r="13"/><path d="M24 81V67c0-15 10-25 24-25s24 10 24 25v14M35 46l-7 18m35-18 7 18M40 81V61m16 20V61"/>',
      ghoul: '<path d="M29 31q0-16 19-16t19 16v16q0 13-19 18-19-5-19-18z"/><path d="M35 33l7 2m16-2-7 2M40 49l8-4 8 4M32 65l-8 16m40-16 8 16M39 63v17m18-17v17"/>',
      synth: '<path d="M27 20h42v50H27z"/><path d="M36 31h8m8 0h8M36 46h22M39 70v10m18-10v10M19 80h58"/><circle cx="39" cy="38" r="2"/><circle cx="57" cy="38" r="2"/>',
      robot: '<rect x="25" y="24" width="46" height="42" rx="8"/><path d="M48 14v10M39 43h3m12 0h3M39 55h18M18 37h7m46 0h7M35 66v14m26-14v14M27 80h42"/>',
      dog: '<path d="M23 35l-9-15 18 5q16-9 32 0l18-5-8 19q3 11-5 19l6 13H62l-8-13H39l-8 13H19l8-17q-8-8-4-19z"/><circle cx="39" cy="39" r="2"/><circle cx="57" cy="39" r="2"/><path d="M43 51q5 5 10 0"/>',
      supermutant: '<path d="M22 33q0-18 26-18t26 18v15q-6 20-26 20T22 48z"/><path d="M33 39h8m14 0h8M38 54l10-5 10 5M28 65l-9 16m53-16 9 16M38 65v16m20-16v16"/>'
    };
    return '<svg viewBox="0 0 96 96" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">' + (paths[key] || paths.magazine) + '</g></svg>';
  };


  // Игровые изображения уже лежат в assets/images/companions и подключаются прямым локальным путём.
  const companionImage = (item, eager = false) => {
    const path = item.imagePath ? window.F4_ASSET_URL(item.imagePath) : '';
    if (!path) return '';
    return '<img class="guide-character-image" src="' + escapeHtml(path) + '" alt="' + escapeHtml(item.name || 'Компаньон Fallout 4') + '" loading="' + (eager ? 'eager' : 'lazy') + '" decoding="async">';
  };
  const wireCompanionImages = (root) => {
    if (!root) return;
    root.querySelectorAll('.guide-character-image').forEach((image) => {
      const container = image.closest('.guide-companion-art, .guide-companion-visual');
      if (!container || image.dataset.imageEventsBound === 'yes') return;
      image.dataset.imageEventsBound = 'yes';
      const loaded = () => {
        container.classList.add('has-character-image');
        container.classList.remove('companion-artwork-missing');
      };
      const failed = () => {
        image.remove();
        container.classList.add('companion-artwork-missing');
      };
      image.addEventListener('load', loaded, { once: true });
      image.addEventListener('error', failed, { once: true });
      if (image.complete) {
        if (image.naturalWidth > 0) loaded();
        else failed();
      }
    });
  };

  const collectibleImage = (item, eager = false) => {
    const path = item.imagePath ? window.F4_ASSET_URL(item.imagePath) : '';
    if (!path) return '';
    return '<img class="guide-collectible-image" src="' + escapeHtml(path) + '" alt="' + escapeHtml(item.name || 'Коллекционный предмет Fallout 4') + '" loading="' + (eager ? 'eager' : 'lazy') + '" decoding="async">';
  };
  const wireCollectibleImages = (root) => {
    if (!root) return;
    root.querySelectorAll('.guide-collectible-image').forEach((image) => {
      const container = image.closest('.guide-collectible-art, .guide-collectible-visual');
      if (!container || image.dataset.imageEventsBound === 'yes') return;
      image.dataset.imageEventsBound = 'yes';
      const loaded = () => {
        container.classList.add('has-collectible-image');
        container.classList.remove('collectible-artwork-missing');
      };
      const failed = () => {
        image.remove();
        container.classList.add('collectible-artwork-missing');
      };
      image.addEventListener('load', loaded, { once: true });
      image.addEventListener('error', failed, { once: true });
      if (image.complete) {
        if (image.naturalWidth > 0) loaded();
        else failed();
      }
    });
  };

  const getMapPanel = (map, title) => {
    if (!map) return '';
    const region = regionNames[map.region] || 'Регион';
    const hasPin = map.pin !== false && Number.isFinite(Number(map.x)) && Number.isFinite(Number(map.y));
    const marker = hasPin
      ? '<span class="guide-map-marker" style="--guide-x:' + Number(map.x) + '%;--guide-y:' + Number(map.y) + '" role="img" aria-label="Ориентир: ' + escapeHtml(map.label || title) + '"><span></span></span>'
      : '<span class="guide-map-no-pin">ТОЧНАЯ МЕТКА НЕ ОТМЕЧЕНА</span>';
    const offset = offsets[map.region] || offsets.commonwealth;
    return '<section class="data-panel guide-detail-map">' +
      '<div class="panel-heading"><span>КАРТА МЕСТА НАХОЖДЕНИЯ</span><span>' + region.toLocaleUpperCase('ru') + '</span></div>' +
      '<div class="guide-map-viewport"><img src="./assets/maps/wasteland-regions.svg" alt="Схема региона ' + escapeHtml(region) + '" style="--guide-map-offset:' + offset + '">' + marker + '<span class="guide-map-compass" aria-hidden="true">N ↑</span></div>' +
      '<div class="guide-map-caption"><strong>' + escapeHtml(map.label || map.location || title) + '</strong>' +
      '<p>' + (hasPin ? (map.precision === 'приблизительная' ? 'Ориентировочная метка района. ' + escapeHtml(map.note || 'Точное положение внутри здания не обозначается.') : 'Метка показывает примерный район поиска.') : 'Место указано текстом; координата для метки не подтверждена.') + ' Схема авторская и не заменяет внутриигровую карту.</p>' +
      '<a class="inline-link" href="#map/' + map.region + '">Открыть интерактивную карту региона ↗</a></div>' +
      '</section>';
  };

  const commandPanel = (item) => {
    if (!item.command) {
      const lookup = 'help "' + item.name + '" 4';
      return '<section class="data-panel"><div class="panel-heading"><span>КОНСОЛЬ / ПОЛУЧИТЬ ПРЕДМЕТ</span><span>ПК</span></div><div class="command-panel"><p class="command-help">Подтверждённый Form ID для этой записи не указан. Не подставляй случайный код. В консоли ПК можно проверить название командой:</p><div class="command-row"><code class="command-code">' + escapeHtml(lookup) + '</code><button class="copy-button" type="button" data-copy="' + escapeHtml(lookup) + '">КОПИРОВАТЬ</button></div><p class="command-help">' + escapeHtml(item.commandNote || 'Для контента дополнительных модулей код может зависеть от установленного набора плагинов.') + '</p></div></section>';
    }
    return '<section class="data-panel"><div class="panel-heading"><span>КОНСОЛЬ / ПОЛУЧИТЬ ПРЕДМЕТ</span><span>ПК</span></div><div class="command-panel"><div class="command-row"><code class="command-code">' + escapeHtml(item.command) + '</code><button class="copy-button" type="button" data-copy="' + escapeHtml(item.command) + '">КОПИРОВАТЬ</button></div><p class="command-help">' + escapeHtml(item.commandNote || 'Команда работает на ПК. Перед применением создай отдельное сохранение.') + '</p></div></section>';
  };

  const collectibleDetail = (item) => {
    const icon = iconMarkup(item.imageKey || 'magazine');
    const artwork = collectibleImage(item, true) || icon;
    const isBobble = item.type === 'bobblehead';
    return '<div class="page-wrap guide-page">' +
      '<div class="detail-topline"><a class="back-link" href="#collectibles"><span>←</span> НАЗАД К КОЛЛЕКЦИИ</a><span class="detail-kicker">КОЛЛЕКЦИЯ / ' + escapeHtml(item.category || '') + '</span></div>' +
      '<div class="detail-layout guide-detail-layout"><div class="guide-detail-visual guide-collectible-visual guide-icon-' + escapeHtml(item.imageKey || item.type) + '">' + artwork + '<span class="guide-detail-stamp">' + escapeHtml(item.idLabel || item.type) + '</span></div>' +
      '<div class="detail-info"><div class="detail-title-row"><h1>' + escapeHtml(item.name) + '</h1></div>' +
      '<p class="detail-description">' + escapeHtml(item.description || item.bonus || item.effect || 'Коллекционная запись Fallout 4.') + '</p>' +
      '<div class="guide-fact-grid">' +
      '<div class="guide-fact"><span>МЕСТО</span><strong>' + escapeHtml(item.location) + '</strong></div>' +
      '<div class="guide-fact"><span>ТИП</span><strong>' + escapeHtml(sourceNames[item.type] || item.type) + '</strong></div>' +
      '<div class="guide-fact"><span>СЕРИЯ</span><strong>' + escapeHtml(item.series || item.category || '') + '</strong></div>' +
      '<div class="guide-fact"><span>ДОПОЛНЕНИЕ</span><strong>' + escapeHtml(item.addon === 'base' ? 'Базовая игра' : item.addon === 'farharbor' ? 'Фар-Харбор' : item.addon === 'nukaworld' ? 'Нука-Уорлд' : item.addon === 'creation' ? 'Creation Club / Anniversary' : 'Базовая игра') + '</strong></div>' +
      '</div>' +
      '<section class="data-panel"><div class="panel-heading"><span>БОНУС / ЭФФЕКТ</span><span>ПОСЛЕ ПОДБОРА</span></div><div class="command-panel"><p class="guide-large-effect">' + escapeHtml(item.bonus || item.effect || '') + '</p><p class="command-help">Бонус коллекционного выпуска применяется после его подбора или чтения. Для серий, где эффект накапливается, каждый следующий выпуск добавляет новый ранг.</p></div></section>' +
      '<section class="data-panel"><div class="panel-heading"><span>КАК НАЙТИ</span><span>' + (isBobble ? 'ПУПС' : 'ВЫПУСК') + '</span></div><div class="command-panel"><h3 class="guide-section-subtitle">' + escapeHtml(item.location) + '</h3><p class="command-help">' + escapeHtml(item.detail || '') + '</p><div class="guide-access"><strong>УСЛОВИЕ ДОСТУПА</strong><p>' + escapeHtml(item.access || 'Свободный доступ.') + '</p></div></div></section>' +
      commandPanel(item) +
      '<div class="source-line">Источник данных: <a href="' + escapeHtml(item.source || '#') + '" target="_blank" rel="noopener noreferrer">открыть руководство ↗</a></div>' +
      '<div class="source-line">Источник изображения: <a href="' + escapeHtml(item.imageSourcePage || 'https://fallout-wiki.com/Magazines_de_Fallout_4') + '" target="_blank" rel="noopener noreferrer">открыть Fallout Wiki ↗</a></div>' +
      '</div></div>' + getMapPanel(item.map, item.name) +
      '<div class="note-strip"><span class="note-symbol">i</span><div>Схема показывает ориентировочный район, а не точное положение предмета внутри здания. Для DLC-кодов с префиксом XX нужно подставить фактический индекс плагина в твоей игре.</div></div>' +
      '</div>';
  };

  const companionDetail = (item) => {
    const likes = (item.likes || []).map((x) => '<li>' + escapeHtml(x) + '</li>').join('');
    const dislikes = (item.dislikes || []).map((x) => '<li>' + escapeHtml(x) + '</li>').join('');
    return '<div class="page-wrap guide-page">' +
      '<div class="detail-topline"><a class="back-link" href="#companions"><span>←</span> НАЗАД К КОМПАНЬОНАМ</a><span class="detail-kicker">КОМПАНЬОН / ' + escapeHtml(item.dlc || 'Базовая игра') + '</span></div>' +
      '<div class="detail-layout guide-detail-layout"><div class="guide-detail-visual guide-companion-visual">' + companionImage(item, true) + '<span class="guide-detail-stamp">СПУТНИК / 2287</span></div>' +
      '<div class="detail-info"><h1>' + escapeHtml(item.name) + '</h1><p class="detail-description">' + escapeHtml(item.detail || '') + '</p>' +
      '<section class="data-panel"><div class="panel-heading"><span>ГДЕ НАЙТИ</span><span>' + escapeHtml(item.dlc || 'БАЗОВАЯ ИГРА').toLocaleUpperCase('ru') + '</span></div><div class="command-panel"><h3 class="guide-section-subtitle">' + escapeHtml(item.location) + '</h3><p class="command-help">' + escapeHtml(item.access || '') + '</p></div></section>' +
      '<section class="data-panel"><div class="panel-heading"><span>ОТНОШЕНИЯ</span><span>ПРЕДПОЧТЕНИЯ</span></div><div class="guide-like-columns"><div><h3>НРАВИТСЯ</h3><ul>' + likes + '</ul></div><div><h3>НЕ НРАВИТСЯ</h3><ul>' + dislikes + '</ul></div></div><p class="command-help guide-affinity-note">' + escapeHtml(item.affinity || '') + '</p></section>' +
      '<section class="data-panel"><div class="panel-heading"><span>ЛИЧНЫЙ ПЕРК</span><span>НАГРАДА</span></div><div class="command-panel"><p class="guide-large-effect">' + escapeHtml(item.perk || 'Отдельный перк не предусмотрен.') + '</p></div></section>' +
      '<section class="data-panel"><div class="panel-heading"><span>ЛИЧНОЕ ЗАДАНИЕ</span><span>ИСТОРИЯ</span></div><div class="command-panel"><p class="command-help">' + escapeHtml(item.quest || 'Отдельного личного задания нет.') + '</p></div></section>' +
      '<div class="source-line">Источник изображения: <a href="' + escapeHtml(item.imageSourcePage || '#') + '" target="_blank" rel="noopener noreferrer">игровой файл Fallout Wiki ↗</a></div>' +
      '<div class="source-line">Источники сведений: <a href="' + escapeHtml(item.source || '#') + '" target="_blank" rel="noopener noreferrer">компаньоны и отношения ↗</a></div>' +
      '</div></div>' + getMapPanel(item.map, item.name) +
      '<div class="note-strip"><span class="note-symbol">i</span><div>Предпочтения повышают или снижают близость, когда компаньон сопровождает героя. У некоторых персонажей, включая Псину, Аду и собранных автоматронов, обычной шкалы близости нет.</div></div>' +
      '</div>';
  };

  const collectibleCard = (item) => {
    const typeLabel = sourceNames[item.type] || 'Коллекция';
    const commandStatus = item.command ? (item.itemId && item.itemId.startsWith('XX') ? 'КОД ДОПОЛНЕНИЯ · НУЖЕН ИНДЕКС' : 'КОД ПОДТВЕРЖДЁН') : 'КОД НЕ ПОДТВЕРЖДЁН';
    return '<a class="guide-card" href="#collectibles/' + encodeURIComponent(item.id) + '">' +
      '<div class="guide-card-art guide-collectible-art guide-icon-' + escapeHtml(item.imageKey || item.type) + '">' + (collectibleImage(item) || iconMarkup(item.imageKey || item.type)) + '<span>' + escapeHtml(item.idLabel || item.type.toLocaleUpperCase('ru')) + '</span></div>' +
      '<div class="guide-card-body"><div class="guide-card-kicker">' + escapeHtml(typeLabel) + ' · ' + escapeHtml(item.category || '') + '</div>' +
      '<h3>' + escapeHtml(item.name) + '</h3><p>' + escapeHtml(item.description || item.bonus || item.effect || '') + '</p>' +
      '<div class="guide-card-location"><span>⌖</span>' + escapeHtml(item.location || 'Место уточняется') + '</div>' +
      '<div class="guide-card-footer"><span>' + escapeHtml(commandStatus) + '</span><span>ОТКРЫТЬ ↗</span></div></div></a>';
  };

  const companionCard = (item) => {
    return '<a class="guide-card" href="#companions/' + encodeURIComponent(item.id) + '">' +
      '<div class="guide-card-art guide-companion-art">' + companionImage(item) + '<span>' + escapeHtml(item.dlc || 'БАЗОВАЯ ИГРА').toLocaleUpperCase('ru') + '</span></div>' +
      '<div class="guide-card-body"><div class="guide-card-kicker">' + escapeHtml(sourceNames[item.type] || 'Компаньон') + ' · ' + escapeHtml(item.dlc || '') + '</div>' +
      '<h3>' + escapeHtml(item.name) + '</h3><p>' + escapeHtml(item.perk || 'Особого перка отношений нет.') + '</p>' +
      '<div class="guide-card-location"><span>⌖</span>' + escapeHtml(item.location || 'Место встречи уточняется') + '</div>' +
      '<div class="guide-card-footer"><span>' + escapeHtml(item.affinity && item.affinity.includes('Не использует') || item.affinity && item.affinity.includes('Нет стандартной') ? 'БЕЗ ШКАЛЫ БЛИЗОСТИ' : 'ЕСТЬ СИСТЕМА ОТНОШЕНИЙ') + '</span><span>ПРОФИЛЬ ↗</span></div></div></a>';
  };

  const renderList = (db, page) => {
    const isCollectibles = page === 'collectibles';
    const records = isCollectibles ? (db.collectibles || []) : (db.companions || []);
    const title = isCollectibles ? 'Пупсы, журналы и комиксы' : 'Компаньоны';
    const intro = isCollectibles
      ? 'Полная коллекция пупсов, выпусков журналов, комиксов, книг и голозаписей. Для каждой находки указаны бонус, место, условие доступа, схема региона и команда выдачи, когда известен Form ID.'
      : 'Профили спутников Содружества, Фар-Харбора, Нука-Уорлда и Автоматрона: где встретить, как завербовать, что повышает близость, чего избегать и какой перк или личное задание открывается.';
    const kindOptions = isCollectibles
      ? ['<option value="all">Все виды коллекции</option>','<option value="bobblehead">Пупсы</option>','<option value="magazine">Журналы и комиксы</option>','<option value="book">Книги</option>','<option value="holotape">Голозаписи и игры</option>'].join('')
      : ['<option value="all">Все типы компаньонов</option>','<option value="human">Люди</option>','<option value="ghoul">Гули</option>','<option value="synth">Синты</option>','<option value="robot">Роботы</option>','<option value="dog">Псы</option>','<option value="supermutant">Супермутанты</option>'].join('');
    const addonLabels = { base:'Базовая игра', farharbor:'Фар-Харбор', nukaworld:'Нука-Уорлд', creation:'Дополнительный контент / Юбилейное издание' };
    const addonLabel = (value) => addonLabels[value] || value || 'Базовая игра';
    const dlcOptions = ['<option value="all">Все игры и дополнения</option>', ...[...new Set(records.map(x => x.addon || x.dlc || 'Базовая игра'))].sort((a,b)=>addonLabel(a).localeCompare(addonLabel(b),'ru')).map(x=>'<option value="'+escapeHtml(x)+'">'+escapeHtml(addonLabel(x))+'</option>')].join('');
    appRoot.innerHTML =
      '<div class="page-wrap guide-page">' +
      '<div class="page-heading"><div><div class="eyebrow">АРХИВ / ' + (isCollectibles ? '06' : '07') + '</div><h1>' + title + '</h1><p>' + intro + '</p></div><div class="heading-meta"><strong>' + records.length + '</strong><span>·</span><span>' + (isCollectibles ? 'КОЛЛЕКЦИОННЫХ ЗАПИСЕЙ' : 'ПРОФИЛЕЙ') + '</span></div></div><div class="rule"></div>' +
      '<div class="toolbar guide-toolbar"><label class="search-box">' + searchSvg + '<input class="search-input" id="guide-search" type="search" placeholder="' + (isCollectibles ? 'Поиск по названию, серии или месту…' : 'Поиск по имени, локации или заданию…') + '" autocomplete="off" aria-label="Поиск по справочнику"></label>' +
      '<select class="filter-select" id="guide-kind" aria-label="Фильтр по типу">' + kindOptions + '</select>' +
      '<select class="filter-select" id="guide-dlc" aria-label="Фильтр по дополнению">' + dlcOptions + '</select><div class="result-count" id="guide-count"></div></div>' +
      '<div class="guide-quick-filters" id="guide-quick-filters">' +
      (isCollectibles ? '<button class="guide-quick active" type="button" data-quick="all">Все записи</button><button class="guide-quick" type="button" data-quick="bobblehead">Пупсы · 20</button><button class="guide-quick" type="button" data-quick="magazine">Журналы и комиксы</button><button class="guide-quick" type="button" data-quick="holotape">Игры для Пип-Боя</button>' : '<button class="guide-quick active" type="button" data-quick="all">Все компаньоны</button><button class="guide-quick" type="button" data-quick="human">Люди</button><button class="guide-quick" type="button" data-quick="robot">Роботы</button><button class="guide-quick" type="button" data-quick="synth">Синты</button>') +
      '</div><div class="guide-grid" id="guide-grid" aria-live="polite"></div><div class="more-row" id="guide-more"></div>' +
      (isCollectibles ? '<div class="note-strip"><span class="note-symbol">i</span><div>В текущем справочнике 20 пупсов и 139 коллекционных записей: 121 журнал/книга базовой игры, голозапись «Красная угроза», пять выпусков «Альманаха островитянина», пять «Мусорщик!» и семь выпусков контента дополнительного контента / юбилейного издания. DLC-код с XX требует замены на индекс плагина из порядка загрузки.</div></div>' : '<div class="note-strip"><span class="note-symbol">i</span><div>Близость растёт от одобряемых действий и диалогов. Персонажи без стандартной шкалы отношений явно отмечены в карточке; перки Данса и некоторых других спутников могут зависеть от сюжетных условий.</div></div>') +
      '</div>';

    const search = appRoot.querySelector('#guide-search');
    const kind = appRoot.querySelector('#guide-kind');
    const dlc = appRoot.querySelector('#guide-dlc');
    const grid = appRoot.querySelector('#guide-grid');
    const count = appRoot.querySelector('#guide-count');
    const more = appRoot.querySelector('#guide-more');
    let quick = 'all';
    let visible = 36;
    let searchTimer;
    const sorted = [...records].sort((a,b) => a.name.localeCompare(b.name,'ru'));
    const normalize = v => String(v || '').trim().toLocaleLowerCase('ru').replace(/ё/g,'е');
    const searchIndex = new Map(sorted.map(item => [item, normalize([item.name,item.originalName,item.itemId,item.idLabel,item.category,item.series,item.location,item.detail,item.bonus,item.effect,item.access,item.perk,item.quest,item.dlc].join(' '))]));

    const filtered = () => {
      const q = normalize(search.value);
      return sorted.filter((item) => {
        const addon = item.addon || item.dlc || 'Базовая игра';
        if (kind.value !== 'all' && (kind.value === 'magazine' ? !['magazine','book'].includes(item.type) : item.type !== kind.value)) return false;
        if (dlc.value !== 'all' && addon !== dlc.value) return false;
        if (quick !== 'all' && (quick === 'magazine' ? !['magazine','book'].includes(item.type) : item.type !== quick)) return false;
        if (q) {
          const haystack = searchIndex.get(item);
          if (!haystack.includes(q)) return false;
        }
        return true;
      });
    };

    const wireImages = () => isCollectibles ? wireCollectibleImages(grid) : wireCompanionImages(grid);
    const update = () => {
      const matches = filtered();
      const shown = matches.slice(0,visible);
      count.innerHTML = 'НАЙДЕНО <strong>' + matches.length + '</strong> / ' + records.length;
      grid.innerHTML = shown.length ? shown.map(isCollectibles ? collectibleCard : companionCard).join('') :
        '<div class="empty-state"><div><strong>Ничего не найдено</strong><span>Измени запрос или сбрось фильтры.</span></div></div>';
      more.innerHTML = matches.length > visible ? '<button type="button" class="button" id="guide-show-all">Показать все найденные записи <span>↓</span></button>' : '';
      const all = more.querySelector('#guide-show-all');
      if (all) all.addEventListener('click', () => { grid.insertAdjacentHTML('beforeend', matches.slice(shown.length).map(isCollectibles ? collectibleCard : companionCard).join('')); visible = matches.length; more.replaceChildren(); wireImages(); });
      wireImages();
    };

    search.addEventListener('input', () => { visible=36; clearTimeout(searchTimer); searchTimer=setTimeout(() => { if (search.isConnected) update(); }, 85); });
    kind.addEventListener('change', () => { quick='all'; appRoot.querySelectorAll('[data-quick]').forEach(x=>x.classList.toggle('active',x.dataset.quick==='all')); visible=36; update(); });
    dlc.addEventListener('change', () => { visible=36; update(); });
    appRoot.querySelectorAll('[data-quick]').forEach(button => button.addEventListener('click', () => {
      quick = button.dataset.quick;
      kind.value = 'all';
      appRoot.querySelectorAll('[data-quick]').forEach(x=>x.classList.toggle('active',x===button));
      visible=36;
      update();
    }));
    update();
  };

  const searchSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.5"></circle><path d="m16 16 4.5 4.5"></path></svg>';
  const appRoot = document.getElementById('app');

  window.F4_RENDER_GUIDE_CATALOG = (db, page, itemId) => {
    const isCollectibles = page === 'collectibles';
    const records = isCollectibles ? (db.collectibles || []) : (db.companions || []);
    if (itemId) {
      let id;
      try { id = decodeURIComponent(itemId); } catch (error) { id = itemId; }
      const item = records.find(x => x.id === id);
      if (!item) {
        appRoot.innerHTML = '<div class="page-wrap">' +
          '<div class="empty-state"><div><strong>Запись не найдена</strong><span>Возможно, ссылка устарела.</span></div></div>' +
          '<a class="button" href="#' + page + '">Вернуться к списку</a></div>';
        return;
      }
      appRoot.innerHTML = isCollectibles ? collectibleDetail(item) : companionDetail(item);
      if (isCollectibles) wireCollectibleImages(appRoot);
     else wireCompanionImages(appRoot);
      return;
    }
    renderList(db,page);
    if (isCollectibles) wireCollectibleImages(appRoot);
    else wireCompanionImages(appRoot);
  };
})();