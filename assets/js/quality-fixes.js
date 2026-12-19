/* Fallout4Firchik quality patch: RU labels, exact item artwork and always-visible SVG fallbacks. */
(() => {
  'use strict';

  const names = window.F4_LOCALIZATION || {};
  const ru = (type, item) => (window.F4_TRANSLATE_NAME && window.F4_TRANSLATE_NAME(type, item)) || names[type]?.[item?.name] || names.weapons?.[item?.name] || names.armor?.[item?.name] || names.ammo?.[item?.name] || item?.name || '';
  const label = (value) => (window.F4_TRANSLATE_DLC && window.F4_TRANSLATE_DLC(value)) || names.dlc?.[value] || value || '';
  const quest = (value) => names.quests?.[value] || value || '';
  const mapFiles = { commonwealth: './assets/maps/wasteland-regions.svg', farharbor: './assets/maps/wasteland-regions.svg', nukaworld: './assets/maps/wasteland-regions.svg' };
  const mapRegions = { commonwealth: 'Содружество', farharbor: 'Фар-Харбор', nukaworld: 'Нука-Уорлд' };
  const mapOffsets = { commonwealth: '0%', farharbor: '-33.333333%', nukaworld: '-66.666667%' };
  const renderLocationMap = (map) => {
    if (!map || !mapFiles[map.region]) return '';
    const hasPin = map.pin !== false && Number.isFinite(Number(map.x)) && Number.isFinite(Number(map.y)) && Number(map.x) >= 0 && Number(map.x) <= 100 && Number(map.y) >= 0 && Number(map.y) <= 100;
    const marker = hasPin ? `<span class="location-map-marker" style="--map-x:${Number(map.x)}%;--map-y:${Number(map.y)}%" role="img" aria-label="Метка района: ${escapeHtml(map.label || 'место находки')}"><span></span></span>` : '<span class="location-map-no-pin">ТОЧКА ПОЯВЛЕНИЯ МЕНЯЕТСЯ</span>';
    const source = map.source ? `<p class="location-map-source"><a class="inline-link" href="${escapeHtml(map.source)}" target="_blank" rel="noopener noreferrer">Проверить описание локации ↗</a></p>` : '';
    const interactive = `<p class="location-map-source"><a class="inline-link" href="#map/${map.region}">Открыть интерактивную карту региона ↗</a></p>`;
    return `<section class="data-panel location-map-panel"><div class="panel-heading"><span>КАРТА МЕСТА НАХОДКИ</span><span>${map.precision === 'динамическая' ? 'ТОЧКА НЕ ФИКСИРОВАНА' : 'РАЙОННАЯ МЕТКА'}</span></div><div class="location-map-viewport"><img class="location-map-image" src="${mapFiles[map.region]}" style="--map-offset:${mapOffsets[map.region]}" alt="Схема региона ${mapRegions[map.region]}: ${escapeHtml(map.label || 'район поиска')}" loading="lazy" decoding="async">${marker}<span class="location-map-compass" aria-hidden="true">N ↑</span></div><div class="location-map-caption"><strong>${escapeHtml(map.label || mapRegions[map.region])}</strong><p>${escapeHtml(map.note || 'На схеме указан район поиска предмета.')}</p><small>Авторская схема региона, не внутренняя карта здания. Метка показывает район; точное положение предмета внутри комплекса, подвала или под водой ищи по описанию задания.</small>${source}${interactive}</div></section>`;
  };

  window.displayName = (type, item) => ru(type, item);
  window.displayQuestName = quest;
  window.localizeLabel = label;
  window.dlcLabel = (item) => window.F4_TRANSLATE_DLC_ITEM ? window.F4_TRANSLATE_DLC_ITEM(item) : (item.contentType ? label(item.contentType) : label(item.dlcName || (item.dlc ? 'DLC' : 'BASE GAME')));
  window.localizedItemName = (item) => ru(item.category || 'weapons', item);
  window.commandHelp = (item) => {
    const name = ru(item.category || 'weapons', item);
    let text;
    if (!item.itemId && item.contentType) {
      text = `Это содержимое типа ${label(item.contentType)}; индекс лёгкого плагина зависит от набора установленных модулей. Найди точный Form ID в своей игре: help "${name}" 4.`;
    } else if (!item.itemId) {
      text = `Для этого предмета нет подтверждённого Form ID, поэтому команда не генерируется. Проверь запись в игре: help "${name}" 4.`;
    } else if (item.dlc) {
      text = `В базе указан полный Form ID ${item.itemId} для стандартного порядка всех шести официальных DLC. Если добавлены Creation Club-плагины или моды, меняющие порядок загрузки, проверь точный ID в своей игре: help "${name}" 4.`;
    } else {
      text = 'Открой консоль клавишей ~ (раскладка и клавиша зависят от клавиатуры), вставь команду и нажми Enter. Команды additem применимы на ПК.';
    }
    return item.idWarning ? `${text} ${item.idWarning}` : text;
  };

  window.iconFor = (type) => {
    const path = {
      weapons: '<path d="M12 47h52l9-8 8 5-7 9H62l-5 8H43l-4-9H12z"/><path d="M23 47v-9h24v9M47 53l-4 16h-9l-1-16M73 44l7-6 5 2-4 8"/>',
      armor: '<path d="M48 10 77 22v22c0 19-12 31-29 42C31 75 19 63 19 44V22z"/><path d="M48 22v51M29 37h38M35 55l13 12 13-12"/>',
      ammo: '<path d="M37 15h22v12l5 9v39a11 11 0 0 1-11 11h-10a11 11 0 0 1-11-11V36l5-9z"/><path d="M37 27h22M33 43h30M33 63h30"/>'
    }[type] || '<circle cx="48" cy="48" r="31"/><path d="M48 26v44M26 48h44"/>';
    return `<svg viewBox="0 0 96 96" role="presentation" focusable="false"><g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">${path}</g></svg>`;
  };

  window.filteredItems = (type) => {
    let items = [...state.db[type]];
    if (state.search) {
      items = items.filter((item) => `${ru(type, item)} ${item.name} ${item.idLabel || ''} ${label(item.dlcName || '')} ${item.description || ''}`.toLocaleLowerCase('ru').includes(state.search));
    }
    if (state.category !== 'all') items = items.filter((item) => categoryLabel(type, item) === state.category);
    if (state.dlc !== 'all') items = items.filter((item) => window.dlcLabel(item) === state.dlc);
    if (state.sort === 'quest') items.sort((a, b) => Number(Boolean(b.questReward)) - Number(Boolean(a.questReward)) || ru(type, a).localeCompare(ru(type, b), 'ru'));
    else if (state.sort === 'id') items.sort((a, b) => (a.idLabel || '').localeCompare(b.idLabel || ''));
    else items.sort((a, b) => ru(type, a).localeCompare(ru(type, b), 'ru'));
    return items;
  };

  window.cardTemplate = (type, item) => {
    const category = categoryLabel(type, item);
    const code = item.idLabel || 'ID уточняется';
    const title = ru(type, item);
    return `
      <a class="item-card" href="#${type}/${encodeURIComponent(item.id)}" aria-label="Открыть ${escapeHtml(title)}">
        <div class="item-art" data-local-image-name="${escapeHtml(item.name)}" data-local-image-type="${type}" data-local-image-alt="${escapeHtml(title)}">
          <span class="art-code">${escapeHtml(code)}</span>${item.artworkReference ? '<span class="art-code" style="top:auto;right:8px;bottom:8px;left:auto;color:#d4b36b">ВИЗУАЛЬНЫЙ АНАЛОГ</span>' : ''}
          <span class="art-fallback" aria-hidden="true">${window.iconFor(type)}</span>
        </div>
        <div class="item-card-body">
          <div class="item-card-title">${item.questReward ? '<span class="quest-star" title="Квестовый предмет">*</span>' : ''}<span>${escapeHtml(title)}</span></div>
          <div class="item-card-meta"><span>${escapeHtml(category)}</span><span>${escapeHtml(window.dlcLabel(item))}</span></div>
          <div class="item-card-code ${item.dlc ? 'dlc-code' : ''}">${escapeHtml(code)}</div>
        </div>
      </a>`;
  };

  window.getWikiImage = async (searchName, type = 'weapons') => {
    if (typeof window.F4_LOAD_IMAGE_MANIFEST === 'function') await window.F4_LOAD_IMAGE_MANIFEST();
    else if (window.F4_IMAGE_MANIFEST_READY) await window.F4_IMAGE_MANIFEST_READY;
    const normalized = String(searchName || '').replace(/\s+Fallout 4$/i, '').trim();
    return typeof window.F4_GET_STATIC_IMAGE === 'function'
      ? window.F4_GET_STATIC_IMAGE(type, normalized)
      : null;
  };

  window.loadImageInto = async (container) => {
    const name = container.dataset.localImageName || container.dataset.imageName;
    const type = container.dataset.localImageType || container.dataset.imageType || 'weapons';
    if (!name || container.dataset.imageLoaded === 'yes') return;
    container.dataset.imageLoaded = 'yes';
    const result = await window.getWikiImage(name, type);
    if (!result || !container.isConnected) return;
    const detail = container.classList.contains('detail-visual');
    for (const src of (result.candidates || [result.url]).filter(Boolean)) {
      const image = document.createElement('img');
      image.src = src;
      image.alt = container.dataset.localImageAlt || container.dataset.imageAlt || name;
      image.className = detail ? 'detail-image' : '';
      image.loading = 'eager';
      image.decoding = 'async';
      container.appendChild(image);
      try {
        await image.decode();
        if (!image.naturalWidth || !image.naturalHeight) throw new Error('Empty image');
        container.classList.add('has-image');
        if (detail && result.pageUrl) {
          const link = document.createElement('a');
          link.href = result.pageUrl;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.className = 'detail-visual-corner';
          const usingReference = Boolean(result.referenceUrl && src === result.referenceUrl);
          link.textContent = usingReference
            ? `АНАЛОГ · ${result.referenceCreator} · ${result.referenceLicense} ↗`
            : 'ИСТОЧНИК ИЗОБРАЖЕНИЯ ↗';
          link.title = usingReference ? result.referenceNote : 'Страница источника изображения';
          container.querySelector('.detail-visual-corner')?.replaceWith(link);
        }
        return;
      } catch (error) {
        image.remove();
      }
    }
  };

  window.renderDetail = (type, id) => {
    const item = state.db[type].find((entry) => entry.id === id);
    if (!item) {
      app.innerHTML = `<div class="page-wrap">${headerBlock('АРХИВ / ОШИБКА', 'Предмет не найден', 'Возможно, ссылка устарела или запись была удалена.')}<a class="button" href="#${type}">Вернуться в каталог</a></div>`;
      return;
    }
    const command = getCommand(item, '1');
    const stats = item.stats || {};
    const rows = [];
    if (type === 'weapons') {
      rows.push(['Класс оружия', categoryLabel(type, item)]);
      if (stats.damage != null) rows.push(['Базовый урон', stats.damage]);
      if (stats.fireRate != null) rows.push(['Скорострельность', stats.fireRate]);
      if (stats.magazine != null) rows.push(['Магазин', stats.magazine]);
      if (stats.range != null) rows.push(['Дальность', stats.range]);
      if (stats.accuracy != null) rows.push(['Точность', stats.accuracy]);
      if (stats.ammo) rows.push(['Боеприпас', (window.F4_TRANSLATE_NAME && window.F4_TRANSLATE_NAME('ammo', {name: stats.ammo})) || names.ammo?.[stats.ammo] || stats.ammo]);
      if (stats.weight != null) rows.push(['Вес', stats.weight]);
      if (stats.value != null) rows.push(['Стоимость', stats.value]);
    } else if (type === 'armor') {
      if (stats.damageResistance != null) rows.push(['Сопр. урону', stats.damageResistance]);
      if (stats.energyResistance != null) rows.push(['Сопр. энергии', stats.energyResistance]);
      if (stats.radiationResistance != null) rows.push(['Сопр. радиации', stats.radiationResistance]);
      if (stats.weight != null) rows.push(['Вес', stats.weight]);
      if (stats.value != null) rows.push(['Стоимость', stats.value]);
    } else if (type === 'ammo') {
      rows.push(['Тип', item.ammoType || 'Боеприпасы']);
      rows.push(['Form ID', item.idLabel]);
    }

    let relationship = '';
    if (type === 'weapons' && item.ammoLinkId) {
      const linked = state.db.ammo.find((ammo) => ammo.id === item.ammoLinkId);
      if (linked) relationship = `<div class="command-help">Боеприпас: <a class="inline-link" href="#ammo/${encodeURIComponent(linked.id)}">${escapeHtml(ru('ammo', linked))} ↗</a></div>`;
    }
    if (type === 'armor' && item.requiresAmmoId) {
      const core = state.db.ammo.find((ammo) => ammo.id === item.requiresAmmoId);
      if (core) relationship = `<div class="command-help">Питание силовой брони: <a class="inline-link" href="#ammo/${encodeURIComponent(core.id)}">${escapeHtml(ru('ammo', core))} · ${escapeHtml(core.idLabel)} ↗</a></div>`;
    }
    const flag = item.questReward
      ? (item.questOnly === false
        ? '<span class="item-flag">* СВЯЗАНО С ЗАДАНИЕМ</span>'
        : '<span class="item-flag">* КВЕСТОВЫЙ СПОСОБ</span>')
      : '';
    const description = item.description || 'Подробное описание для этой записи пока не добавлено.';
    const questGuide = item.questName ? `<section class="data-panel"><div class="panel-heading"><span>КАК ПОЛУЧИТЬ</span><span>${item.questOnly === false ? 'ЗАДАНИЕ НЕ ОБЯЗАТЕЛЬНО' : 'КВЕСТОВЫЙ СПОСОБ'}</span></div><div class="command-panel"><p class="command-help"><strong>Задание:</strong> ${escapeHtml(item.questNameRu || quest(item.questName))}</p><p class="command-help"><strong>Как открыть:</strong> ${escapeHtml(item.questStart || 'Начни задание у указанного персонажа или по маркеру журнала.')}</p><p class="command-help"><strong>Условие получения:</strong> ${escapeHtml(item.questCondition || 'Выполни связанный этап и проверь указанное место или награду.')}</p>${(item.questSources || []).length ? `<p class="command-help"><strong>Источники:</strong> ${item.questSources.map((url,index) => `<a class="inline-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">источник ${index+1} ↗</a>`).join(' · ')}</p>` : ''}</div></section>` : '';
    const locationMapGuide = renderLocationMap(item.locationMap);
    const artworkNotice = item.artworkReference ? `<div class="note-strip"><span class="note-symbol">i</span><div>${escapeHtml(item.artworkReferenceNote || 'Иллюстрация-аналог, не точная модель Fallout 4.')} Автор: ${escapeHtml(item.artworkReferenceCreator || '')}. Лицензия: ${escapeHtml(item.artworkReferenceLicense || '')}. <a class="inline-link" href="${escapeHtml(item.artworkReferencePage || '#')}" target="_blank" rel="noopener noreferrer">страница файла ↗</a></div></div>` : '';
    const noStats = type !== 'ammo' && !rows.length;
    const title = ru(type, item);
    app.innerHTML = `
      <div class="page-wrap">
        <div class="detail-topline"><a class="back-link" href="#${type}"><span>←</span> НАЗАД К СПИСКУ</a><span class="detail-kicker">${escapeHtml(({weapons:'ОРУЖИЕ',armor:'БРОНЯ',ammo:'БОЕПРИПАСЫ'})[type])} / ${escapeHtml(window.dlcLabel(item))}</span></div>
        <div class="detail-layout">
          <div class="detail-visual" data-local-image-name="${escapeHtml(item.name)}" data-local-image-alt="${escapeHtml(title)}" data-local-image-type="${type}">
            <span class="detail-visual-label">ПРЕДМЕТ / ${escapeHtml(item.idLabel)}</span>
            <span class="art-fallback" aria-hidden="true">${window.iconFor(type)}</span>
            <span class="detail-visual-corner">СОДРУЖЕСТВО · 2287</span>
          </div>
          <div class="detail-info">
            <div class="detail-title-row"><h1>${escapeHtml(title)}</h1>${flag}</div>
            <p class="detail-description">${escapeHtml(description)}${item.itemNote ? `<br><br><strong>Примечание:</strong> ${escapeHtml(item.itemNote)}` : ''}${item.weaponClassNote ? `<br><br><strong>О классе:</strong> ${escapeHtml(item.weaponClassNote)}` : ''}${item.specialEffect ? `<br><br><strong>Особенность:</strong> ${escapeHtml(item.specialEffect)}.` : ''}${item.questName ? `<br><br><strong>Связанное задание:</strong> ${escapeHtml(item.questNameRu || quest(item.questName))}.` : ''}</p>
            ${artworkNotice}
            ${questGuide}
            ${locationMapGuide}
            <section class="data-panel">
              <div class="panel-heading"><span>ХАРАКТЕРИСТИКИ</span><span>${rows.length ? 'БАЗОВЫЕ ДАННЫЕ' : 'НЕТ ПРОВЕРЕННЫХ ЧИСЕЛ'}</span></div>
              ${rows.length ? `<div class="stats-grid">${rows.map(([labelText,value]) => `<div class="stat"><div class="stat-label">${escapeHtml(labelText)}</div><div class="stat-value">${escapeHtml(value)}</div></div>`).join('')}</div>` : '<div class="command-panel"><div class="command-help">Для этой записи числовые характеристики в текущей версии архива не подтверждены. Значения не подставляются автоматически, чтобы не показывать выдуманные цифры.</div></div>'}
            </section>
            ${noStats ? '<div class="note-strip"><span class="note-symbol">i</span><div>Уровень персонажа сам по себе не задаёт отдельную линейку характеристик для этого предмета. Урон и защита меняются от модификаций, ранга улучшения, легендарных эффектов и конкретного варианта экипировки.</div></div>' : ''}
            <section class="data-panel">
              <div class="panel-heading"><span>КОНСОЛЬ / ПОЛУЧИТЬ ПРЕДМЕТ</span><span>ТОЛЬКО ПК</span></div>
              <div class="command-panel">
                <div class="command-row"><code class="command-code">${escapeHtml(command || 'Form ID не указан')}</code>${command ? `<button class="copy-button" type="button" data-copy="${escapeHtml(command)}">КОПИРОВАТЬ</button>` : ''}</div>
                <p class="command-help">${escapeHtml(window.commandHelp(item))}</p>${relationship}
              </div>
            </section>
            <div class="source-line">Источник ID: <a href="${escapeHtml(item.sourceUrl || '#')}" target="_blank" rel="noopener noreferrer">открыть справочник ↗</a>${stats.source ? ` · Характеристики: <a href="${escapeHtml(stats.source)}" target="_blank" rel="noopener noreferrer">источник ↗</a>` : ''}</div>
          </div>
        </div>
      </div>`;
    observeImages(app);
  };

  const originalRender = window.render;
  window.render = (...args) => {
    const ready = window.F4_LOCALIZATION_READY;
    if (!window.F4_LOCALIZATION_LOADED && ready && typeof ready.then === 'function') {
      let timeoutId;
      const fallback = new Promise((resolve) => {
        timeoutId = window.setTimeout(resolve, 2500);
      });
      const localization = Promise.resolve(ready).catch((error) => {
        console.warn('Continuing without optional localization:', error);
      });
      Promise.race([localization, fallback]).then(() => {
        window.clearTimeout(timeoutId);
        originalRender(...args);
      });
      return;
    }
    return originalRender(...args);
  };

  const originalHome = window.renderHome;
  window.renderHome = () => {
    originalHome();
    const rows = state.db.meta.officialDlc || [];
    document.querySelectorAll('.dlc-chip').forEach((chip, index) => {
      const data = rows[index];
      const strong = chip.querySelector('b');
      if (!data || !strong) return;
      chip.replaceChildren(strong, document.createTextNode(label(data.name)));
    });
    const notes = document.querySelectorAll('.note-strip');
    if (notes[1]) notes[1].textContent = 'Изображения загружаются только при совпадении с предметом. Если точной картинки нет или источник недоступен, остаётся встроенная иконка категории.';
  };
})();
