/* Fallout4Firchik quality patch: RU labels, exact item artwork and always-visible SVG fallbacks. */
(() => {
  'use strict';

  const names = window.F4_LOCALIZATION || {};
  const ru = (type, item) => (window.F4_TRANSLATE_NAME && window.F4_TRANSLATE_NAME(type, item)) || names[type]?.[item?.name] || names.weapons?.[item?.name] || names.armor?.[item?.name] || names.ammo?.[item?.name] || item?.name || '';
  const label = (value) => (window.F4_TRANSLATE_DLC && window.F4_TRANSLATE_DLC(value)) || names.dlc?.[value] || value || '';
  const quest = (value) => names.quests?.[value] || value || '';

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
      <a class="item-card" href="#${type}/${encodeURIComponent(item.id)}" data-image-name="${escapeHtml(item.name)}" data-image-alt="${escapeHtml(title)}" data-image-type="${type}" aria-label="Открыть ${escapeHtml(title)}">
        <div class="item-art">
          <span class="art-code">${escapeHtml(code)}</span>
          <span class="art-fallback" aria-hidden="true">${window.iconFor(type)}</span>
        </div>
        <div class="item-card-body">
          <div class="item-card-title">${item.questReward ? '<span class="quest-star" title="Квестовый предмет">*</span>' : ''}<span>${escapeHtml(title)}</span></div>
          <div class="item-card-meta"><span>${escapeHtml(category)}</span><span>${escapeHtml(window.dlcLabel(item))}</span></div>
          <div class="item-card-code ${item.dlc ? 'dlc-code' : ''}">${escapeHtml(code)}</div>
        </div>
      </a>`;
  };

  const exactTokens = (value) => String(value || '')
    .replace(/^File:/i, '').replace(/\.[a-z0-9]{2,5}$/i, '')
    .replace(/\b([tx])[- ]+(\d+)\b/gi, '$1$2').replace(/\bhelm\b/gi, 'helmet').replace(/\barmour\b/gi, 'armor')
    .toLocaleLowerCase('en').replace(/[^a-z0-9]+/g, ' ').trim().split(/\s+/)
    .filter((token) => token && !['the','of','and','fallout','4','icon','image','file','render','artwork'].includes(token));

  const fetchJson = async (api, params) => {
    const url = new URL(api);
    Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
    const response = await fetch(url, { mode: 'cors', credentials: 'omit', cache: 'force-cache', headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(`Wiki API ${response.status}`);
    return response.json();
  };

  const imageFromItemPage = async (englishName) => {
    const title = `Fallout_4:${String(englishName).replaceAll(' ', '_')}`;
    const payload = await fetchJson('https://wiki.eso-ui.com/api.php', {
      action: 'query', titles: title, prop: 'pageimages', piprop: 'thumbnail', pithumbsize: '560', redirects: '1',
      format: 'json', formatversion: '2', origin: '*'
    });
    const page = payload?.query?.pages?.find((entry) => !entry.missing);
    if (!page?.thumbnail?.source) return null;
    return { url: page.thumbnail.source, pageUrl: `https://wiki.eso-ui.com/index.php/${encodeURIComponent(page.title.replaceAll(' ', '_'))}` };
  };

  const imageFromExactFile = async (englishName) => {
    const payload = await fetchJson('https://fallout.wiki/api.php', {
      action: 'query', list: 'search', srsearch: `intitle:"${englishName}"`, srnamespace: '6', srlimit: '12',
      format: 'json', formatversion: '2', origin: '*'
    });
    const expected = exactTokens(englishName);
    const candidates = (payload?.query?.search || []).filter((candidate) => {
      if (/\b(screenshot|gameplay|walkthrough|location|map|inventory|pip.?boy|menu|crafting|guide)\b/i.test(candidate.title)) return false;
      const actual = new Set(exactTokens(candidate.title));
      return expected.length && expected.every((token) => actual.has(token));
    });
    if (!candidates.length) return null;
    candidates.sort((a, b) => exactTokens(b.title).length - exactTokens(a.title).length);
    const title = candidates[0].title;
    const info = await fetchJson('https://fallout.wiki/api.php', {
      action: 'query', titles: title, prop: 'imageinfo', iiprop: 'url', iiurlwidth: '520',
      format: 'json', formatversion: '2', origin: '*'
    });
    const image = info?.query?.pages?.[0]?.imageinfo?.[0];
    if (!image?.thumburl && !image?.url) return null;
    return { url: image.thumburl || image.url, pageUrl: `https://fallout.wiki/wiki/${encodeURIComponent(title.replaceAll(' ', '_'))}` };
  };

  window.getWikiImage = (searchName) => {
    if (state.imageCache.has(searchName)) return state.imageCache.get(searchName);
    const promise = (async () => {
      try { const exact = await imageFromItemPage(searchName); if (exact) return exact; } catch (error) { /* try the second source */ }
      try { return await imageFromExactFile(searchName); } catch (error) { return null; }
    })();
    state.imageCache.set(searchName, promise);
    return promise;
  };

  window.loadImageInto = async (container) => {
    const searchName = container.dataset.imageName;
    if (!searchName || container.dataset.imageLoaded === 'yes') return;
    container.dataset.imageLoaded = 'yes';
    const result = await window.getWikiImage(searchName, container.dataset.imageType || 'weapons');
    if (!result || !container.isConnected) return;
    const detail = container.classList.contains('detail-visual');
    const image = document.createElement('img');
    image.src = result.url;
    image.alt = container.dataset.imageAlt || searchName;
    image.className = detail ? 'detail-image' : '';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.addEventListener('load', () => container.classList.add('has-image'), { once: true });
    image.addEventListener('error', () => image.remove(), { once: true });
    container.appendChild(image);
    if (detail) {
      const link = document.createElement('a');
      link.href = result.pageUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.className = 'detail-visual-corner';
      link.textContent = 'ИСТОЧНИК ИЗОБРАЖЕНИЯ ↗';
      container.querySelector('.detail-visual-corner')?.replaceWith(link);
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
    const flag = item.questReward ? '<span class="item-flag">* КВЕСТОВЫЙ ПРЕДМЕТ</span>' : '';
    const description = item.description || 'Подробное описание для этой записи пока не добавлено.';
    const noStats = type !== 'ammo' && !rows.length;
    const title = ru(type, item);
    app.innerHTML = `
      <div class="page-wrap">
        <div class="detail-topline"><a class="back-link" href="#${type}"><span>←</span> НАЗАД К СПИСКУ</a><span class="detail-kicker">${escapeHtml(({weapons:'ОРУЖИЕ',armor:'БРОНЯ',ammo:'БОЕПРИПАСЫ'})[type])} / ${escapeHtml(window.dlcLabel(item))}</span></div>
        <div class="detail-layout">
          <div class="detail-visual" data-image-name="${escapeHtml(item.name)}" data-image-alt="${escapeHtml(title)}" data-image-type="${type}">
            <span class="detail-visual-label">ПРЕДМЕТ / ${escapeHtml(item.idLabel)}</span>
            <span class="art-fallback" aria-hidden="true">${window.iconFor(type)}</span>
            <span class="detail-visual-corner">СОДРУЖЕСТВО · 2287</span>
          </div>
          <div class="detail-info">
            <div class="detail-title-row"><h1>${escapeHtml(title)}</h1>${flag}</div>
            <p class="detail-description">${escapeHtml(description)}${item.specialEffect ? `<br><br><strong>Особенность:</strong> ${escapeHtml(item.specialEffect)}.` : ''}${item.questName ? `<br><br><strong>Связанное задание:</strong> ${escapeHtml(quest(item.questName))}.` : ''}</p>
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
    if (!window.F4_LOCALIZATION_LOADED && window.F4_LOCALIZATION_READY) {
      window.F4_LOCALIZATION_READY.then(() => originalRender(...args));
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
