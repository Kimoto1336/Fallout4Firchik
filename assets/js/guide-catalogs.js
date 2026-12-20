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


  // Персональные эмблемы компаньонов: силуэт и характерная деталь каждого персонажа.
  const companionPortraits = {
    cait: '<path d="M30 31 22 15l13 8 5-16 8 14 10-12 3 17 11-7-7 18\"/><path d="M30 35c0-12 8-19 18-19s18 7 18 19v13c0 12-8 21-18 21S30 60 30 48z\"/><path d="M36 43h5m14 0h5M40 56q8 5 16 0M39 69l-5 11m28-11 5 11M25 84q2-13 15-15h16q13 2 15 15\"/><path d="M25 27 16 35l9 5\"/>',
    codsworth: '<circle cx="48" cy="42" r="24\"/><path d="M48 18V9m-5 0h10M24 34 14 29m58 5 10-5M24 52 13 58m59-6 11 6M35 38h5m16 0h5\"/><circle cx="48" cy="43" r="5\"/><path d="M39 53q9 7 18 0M38 66l-9 12m29-12 9 12M33 78h30M40 70l8 6 8-6\"/>',
    curie: '<path d="M30 28q-1-12 10-16 13-6 24 4l7 14M27 28q-9-8-2-16 8-8 16-2M66 25q12-8 15 4l-8 8\"/><path d="M30 36q0-15 18-15t18 15v13q0 13-18 18-18-5-18-18z\"/><circle cx="39" cy="42" r="6\"/><circle cx="57" cy="42" r="6\"/><path d="M45 42h6M42 56q6 4 12 0M38 68l-7 13m27-13 7 13M29 82h38M35 72l13 7 13-7\"/>',
    danse: '<path d="M22 40 27 20l13-8h16l13 8 5 20-7 7v12l-19 11-19-11V47z\"/><path d="M30 32h36l-4 16H34zM38 39h6m8 0h6M48 12V5m-8 64-6 13m18-13 6 13M22 82h52\"/><path d="m27 20-9-5 2 14m49-9 9-5-2 14\"/>',
    deacon: '<path d="M18 28q4-16 30-17 26 1 30 17l-9 4H27zM13 32h70M30 35q0-8 18-8t18 8v15q0 16-18 21-18-5-18-21z\"/><circle cx="40" cy="44" r="5\"/><circle cx="56" cy="44" r="5\"/><path d="M45 44h6m-9 13q6-4 12 0M33 65l-8 17m38-17 8 17M25 82h46M35 59l-5 8m31-8 5 8\"/>',
    dogmeat: '<path d="M23 35 13 18l20 7q15-9 31 0l18-7-7 20q4 12-5 20l7 13H62l-8-13H39l-8 13H19l8-17q-8-8-4-19z\"/><circle cx="39" cy="39" r="2\"/><circle cx="57" cy="39" r="2\"/><path d="M43 51q5 5 10 0M29 27l-6-7m44 7 6-7\"/>',
    hancock: '<path d="M27 27 22 13q26-8 52 0l-5 14M18 28h60M31 34q0-12 17-12t17 12v15q0 15-17 21-17-6-17-21z\"/><path d="m37 42 6 2m16-2-6 2M40 57l8-5 8 5M35 48l-5 8m31-8 5 8M29 69l-8 13m46-13 8 13M22 82h52\"/><path d="m28 38-5 5 6 4m39-9 5 5-6 4\"/>',
    maccready: '<path d="M25 31q2-19 23-20 21 1 23 20l-8 3H33zM20 34h56\"/><path d="M31 38q0-12 17-12t17 12v12q0 14-17 20-17-6-17-20z\"/><path d="M36 43h6m12 0h6M41 56q7 3 14 0M33 68l-6 14m38-14 6 14M26 82h44M61 28l12-8\"/><path d="M67 22h12v7H67z\"/>',
    nick: '<path d="M19 28q4-17 29-18 25 1 29 18l-8 4H27zM13 33h70\"/><path d="M30 36q0-12 18-12t18 12v14q0 14-18 20-18-6-18-20z\"/><path d="M34 43h10m8 0h10M43 56l5-3 5 3M29 47l-5 6 7 5m35-11 5 6-7 5M34 68l-8 14m36-14 8 14M24 82h48\"/><path d="m55 26 8 6-6 8 8 8-7 8\"/>',
    piper: '<path d="M25 30q-1-16 23-19 24 3 23 19l-8 3H33zM20 33h56\"/><path d="M31 37q0-12 17-12t17 12v13q0 14-17 20-17-6-17-20z\"/><path d="M36 43h6m12 0h6M41 57q7 4 14 0M31 31 23 42l4 20-8 18m46-49 8 11-4 20 8 18M25 82h46\"/><path d="M25 47q-8 10-3 22m49-22q8 10 3 22\"/>',
    preston: '<path d="M21 29 27 13l12 7 9-11 9 11 12-7 6 16-9 4H30zM17 34h62\"/><path d="M31 38q0-12 17-12t17 12v12q0 14-17 20-17-6-17-20z\"/><path d="M37 43h5m12 0h5M41 56q7 4 14 0M34 68l-8 14m44-14 8 14M24 82h48M42 65l6 5 6-5\"/><path d="M44 31h8v6h-8z\"/>',
    strong: '<path d="M29 27 18 11l18 8 12-12 12 12 18-8-11 16\"/><path d="M22 35q0-17 26-17t26 17v16q-6 20-26 20T22 51z\"/><path d="M32 40h9m14 0h9M37 55l11-5 11 5M28 67l-10 15m60-15 10 15M36 68v14m24-14v14M18 82h60\"/><path d="m32 29-6 6m38-6 6 6\"/>',
    x688: '<path d="M27 32q0-19 21-19t21 19v17q0 15-21 21-21-6-21-21z\"/><path d="M31 35h34v12H31zM37 41h7m8 0h7M40 58h16M32 67l-7 15m46-15 7 15M25 82h46\"/><path d="M18 38h9m42 0h9M48 13V6m-6 0h12\"/><circle cx="48" cy="53" r="2\"/>',
    ada: '<path d="M25 28 37 15h22l12 13v30L58 71H38L25 58z\"/><circle cx="48" cy="42" r="10\"/><path d="M48 10V4m-5 0h10M25 38H13m70 0H71M38 71l-8 12m28-12 8 12M22 83h52M25 50l-12 8 6 12m52-20 12 8-6 12\"/><path d="M41 42h14m-7-7v14\"/>',
    longfellow: '<path d="M13 31q8-19 35-19t35 19l-8 4H21zM9 36h78\"/><path d="M31 39q0-12 17-12t17 12v12q0 14-17 22-17-8-17-22z\"/><path d="M36 44h6m12 0h6M39 58l9 7 9-7M35 67l-9 15m44-15 9 15M25 82h46M32 31l-8 7m40-7 8 7\"/>',
    gage: '<path d="M21 34 17 19l12 6 7-12 12 10 12-10 7 12 12-6-4 15\"/><path d="M27 37q0-13 21-13t21 13v14q0 13-21 20-21-7-21-20z\"/><path d="M31 41h34v10H31zM37 46h6m10 0h6M41 59l7-4 7 4M34 70l-8 12m44-12 8 12M24 82h48\"/><path d="m27 36-8-6m50 6 8-6\"/>',
    automatron: '<rect x="25" y="23" width="46" height="44" rx="8\"/><path d="M48 12v11m-7-11h14M34 36h8m12 0h8M38 49h20M40 67l-5 15m26-15 5 15M24 82h48M25 30l-10-7m56 7 10-7\"/><circle cx="48" cy="43" r="5\"/><path d="M17 48h8m46 0h8\"/>'
  };
  const companionIconMarkup = (item) => {
    const portrait = companionPortraits[item.id] || '<circle cx="48" cy="31" r="15"/><path d="M20 82V68c0-15 12-25 28-25s28 10 28 25v14z"/>';
    return '<svg viewBox="0 0 96 96" role="img" aria-label="' + escapeHtml(item.name || 'Компаньон') + '"><g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">' + portrait + '</g></svg>';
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
    const isBobble = item.type === 'bobblehead';
    return '<div class="page-wrap guide-page">' +
      '<div class="detail-topline"><a class="back-link" href="#collectibles"><span>←</span> НАЗАД К КОЛЛЕКЦИИ</a><span class="detail-kicker">КОЛЛЕКЦИЯ / ' + escapeHtml(item.category || '') + '</span></div>' +
      '<div class="detail-layout guide-detail-layout"><div class="guide-detail-visual guide-icon-' + escapeHtml(item.imageKey || item.type) + '">' + icon + '<span class="guide-detail-stamp">' + escapeHtml(item.idLabel || item.type) + '</span></div>' +
      '<div class="detail-info"><div class="detail-title-row"><h1>' + escapeHtml(item.name) + '</h1></div>' +
      '<p class="detail-description">' + escapeHtml(item.bonus || item.effect || 'Коллекционная запись Fallout 4.') + '</p>' +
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
      '</div></div>' + getMapPanel(item.map, item.name) +
      '<div class="note-strip"><span class="note-symbol">i</span><div>Схема показывает ориентировочный район, а не точное положение предмета внутри здания. Для DLC-кодов с префиксом XX нужно подставить фактический индекс плагина в твоей игре.</div></div>' +
      '</div>';
  };

  const companionDetail = (item) => {
    const likes = (item.likes || []).map((x) => '<li>' + escapeHtml(x) + '</li>').join('');
    const dislikes = (item.dislikes || []).map((x) => '<li>' + escapeHtml(x) + '</li>').join('');
    return '<div class="page-wrap guide-page">' +
      '<div class="detail-topline"><a class="back-link" href="#companions"><span>←</span> НАЗАД К КОМПАНЬОНАМ</a><span class="detail-kicker">КОМПАНЬОН / ' + escapeHtml(item.dlc || 'Базовая игра') + '</span></div>' +
      '<div class="detail-layout guide-detail-layout"><div class="guide-detail-visual guide-icon-' + escapeHtml(item.type) + '">' + companionIconMarkup(item) + '<span class="guide-detail-stamp">СПУТНИК / 2287</span></div>' +
      '<div class="detail-info"><h1>' + escapeHtml(item.name) + '</h1><p class="detail-description">' + escapeHtml(item.detail || '') + '</p>' +
      '<section class="data-panel"><div class="panel-heading"><span>ГДЕ НАЙТИ</span><span>' + escapeHtml(item.dlc || 'БАЗОВАЯ ИГРА').toLocaleUpperCase('ru') + '</span></div><div class="command-panel"><h3 class="guide-section-subtitle">' + escapeHtml(item.location) + '</h3><p class="command-help">' + escapeHtml(item.access || '') + '</p></div></section>' +
      '<section class="data-panel"><div class="panel-heading"><span>ОТНОШЕНИЯ</span><span>ПРЕДПОЧТЕНИЯ</span></div><div class="guide-like-columns"><div><h3>НРАВИТСЯ</h3><ul>' + likes + '</ul></div><div><h3>НЕ НРАВИТСЯ</h3><ul>' + dislikes + '</ul></div></div><p class="command-help guide-affinity-note">' + escapeHtml(item.affinity || '') + '</p></section>' +
      '<section class="data-panel"><div class="panel-heading"><span>ЛИЧНЫЙ ПЕРК</span><span>НАГРАДА</span></div><div class="command-panel"><p class="guide-large-effect">' + escapeHtml(item.perk || 'Отдельный перк не предусмотрен.') + '</p></div></section>' +
      '<section class="data-panel"><div class="panel-heading"><span>ЛИЧНОЕ ЗАДАНИЕ</span><span>ИСТОРИЯ</span></div><div class="command-panel"><p class="command-help">' + escapeHtml(item.quest || 'Отдельного личного задания нет.') + '</p></div></section>' +
      '<div class="source-line">Источники: <a href="' + escapeHtml(item.source || '#') + '" target="_blank" rel="noopener noreferrer">сведения о компаньонах и отношениях ↗</a></div>' +
      '</div></div>' + getMapPanel(item.map, item.name) +
      '<div class="note-strip"><span class="note-symbol">i</span><div>Предпочтения повышают или снижают близость, когда компаньон сопровождает героя. У некоторых персонажей, включая Псину, Аду и собранных автоматронов, обычной шкалы близости нет.</div></div>' +
      '</div>';
  };

  const collectibleCard = (item) => {
    const typeLabel = sourceNames[item.type] || 'Коллекция';
    const commandStatus = item.command ? (item.itemId && item.itemId.startsWith('XX') ? 'КОД ДОПОЛНЕНИЯ · НУЖЕН ИНДЕКС' : 'КОД ПОДТВЕРЖДЁН') : 'КОД НЕ ПОДТВЕРЖДЁН';
    return '<a class="guide-card" href="#collectibles/' + encodeURIComponent(item.id) + '">' +
      '<div class="guide-card-art guide-icon-' + escapeHtml(item.imageKey || item.type) + '">' + iconMarkup(item.imageKey || item.type) + '<span>' + escapeHtml(item.idLabel || item.type.toLocaleUpperCase('ru')) + '</span></div>' +
      '<div class="guide-card-body"><div class="guide-card-kicker">' + escapeHtml(typeLabel) + ' · ' + escapeHtml(item.category || '') + '</div>' +
      '<h3>' + escapeHtml(item.name) + '</h3><p>' + escapeHtml(item.bonus || item.effect || '') + '</p>' +
      '<div class="guide-card-location"><span>⌖</span>' + escapeHtml(item.location || 'Место уточняется') + '</div>' +
      '<div class="guide-card-footer"><span>' + escapeHtml(commandStatus) + '</span><span>ОТКРЫТЬ ↗</span></div></div></a>';
  };

  const companionCard = (item) => {
    return '<a class="guide-card" href="#companions/' + encodeURIComponent(item.id) + '">' +
      '<div class="guide-card-art guide-icon-' + escapeHtml(item.type) + '">' + companionIconMarkup(item) + '<span>' + escapeHtml(item.dlc || 'БАЗОВАЯ ИГРА').toLocaleUpperCase('ru') + '</span></div>' +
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

    const filtered = () => {
      const q = search.value.trim().toLocaleLowerCase('ru');
      return records.filter((item) => {
        const addon = item.addon || item.dlc || 'Базовая игра';
        if (kind.value !== 'all' && item.type !== kind.value) return false;
        if (dlc.value !== 'all' && addon !== dlc.value) return false;
        if (quick !== 'all' && (quick === 'magazine' ? !['magazine','book'].includes(item.type) : item.type !== quick)) return false;
        if (q) {
          const haystack = [item.name,item.originalName,item.category,item.series,item.location,item.detail,item.bonus,item.effect,item.access,item.perk,item.quest,item.dlc].join(' ').toLocaleLowerCase('ru');
          if (!haystack.includes(q)) return false;
        }
        return true;
      }).sort((a,b) => a.name.localeCompare(b.name,'ru'));
    };

    const update = () => {
      const matches = filtered();
      const shown = matches.slice(0,visible);
      count.innerHTML = 'НАЙДЕНО <strong>' + matches.length + '</strong> / ' + records.length;
      grid.innerHTML = shown.length ? shown.map(isCollectibles ? collectibleCard : companionCard).join('') :
        '<div class="empty-state"><div><strong>Ничего не найдено</strong><span>Измени запрос или сбрось фильтры.</span></div></div>';
      more.innerHTML = matches.length > visible ? '<button type="button" class="button" id="guide-show-all">Показать все найденные записи <span>↓</span></button>' : '';
      const all = more.querySelector('#guide-show-all');
      if (all) all.addEventListener('click', () => { visible = matches.length; update(); });
    };

    search.addEventListener('input', () => { visible=36; update(); });
    kind.addEventListener('change', () => { visible=36; update(); });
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
      return;
    }
    renderList(db,page);
  };
})();