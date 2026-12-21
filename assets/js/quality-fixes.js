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

  // Resolve every weapon's ammo from the shared catalog; special IDs are kept in a
  // separate, text-only reference table so no unverified artwork is introduced.
  let ammoIndexDb, ammoIndex;
  function ammoLookup(db = state.db) {
    if (ammoIndexDb !== db) {
      ammoIndexDb = db;
      ammoIndex = new Map([...(db.ammo || []).map(item => [item.id, {item, catalog:true}]), ...(db.ammoExtras || []).map(item => [item.id, {item, catalog:false}])]);
    }
    return ammoIndex;
  }
  const ammoName = item => item.nameRu || ru('ammo', item);
  function ammoOptions(item, db = state.db) {
    const profile = item.ammoProfile || {};
    const lookup = ammoLookup(db);
    const resolve = (options = []) => options.flatMap(option => {
      const row = lookup.get(option.id);
      return row ? [{...row, condition:option.condition}] : [];
    });
    return {primary:resolve(profile.primary), alternatives:resolve(profile.alternatives)};
  }
  function ammoSummary(item, db = state.db) {
    const profile = item.ammoProfile || {};
    if (profile.label) return profile.label;
    const {primary} = ammoOptions(item,db);
    return primary.map(row=>ammoName(row.item)).join(' / ') || 'Не установлено';
  }
  function ammoSearch(item, db = state.db) {
    const {primary,alternatives} = ammoOptions(item,db);
    return [ammoSummary(item,db), ...[...primary,...alternatives].flatMap(({item,condition})=>[ammoName(item),item.name,item.itemId,condition])].join(' ');
  }
  function ammoCommand(id, qty) {
    return /^[0-9A-F]{8}$/.test(String(id)) && id !== '00000000' && !id.startsWith('FF') && /^\d+$/.test(String(qty)) && Number(qty)>=1 && Number(qty)<=99999
      ? 'player.additem '+id+' '+Number(qty) : null;
  }
  function weaponAmmoCard(item) {
    const profile = item.ammoProfile || {};
    const {primary,alternatives} = ammoOptions(item);
    const single = primary.length === 1 && primary[0].item.itemId;
    return '<div class="item-ammo-line"><strong>Боеприпасы:</strong> '+escapeHtml(ammoSummary(item))+
      (single ? '<small>Form ID: <code>'+escapeHtml(single)+'</code>'+(alternatives.length?' · есть варианты':'')+'</small>' : primary.length ? '<small>Все коды в карточке</small>' : '')+'</div>';
  }
  function ammoCodeRow({item,catalog,condition}, quantity) {
    const command=ammoCommand(item.itemId,quantity);
    const title=ammoName(item), source=escapeHtml(item.sourceUrl || 'https://falloutcheats.com/items/ammunition');
    return '<div class="ammo-code-entry" data-ammo-id="'+escapeHtml(item.itemId || '')+'"><div class="ammo-code-heading"><div><strong>'+
      (catalog?'<a class="inline-link" href="#ammo/'+encodeURIComponent(item.id)+'">'+escapeHtml(title)+' ↗</a>':escapeHtml(title))+
      '</strong><small>'+escapeHtml(condition || item.name)+'</small></div><span class="ammo-form-id">'+escapeHtml(item.idLabel || item.itemId || 'ID не указан')+'</span></div>'+
      (command?'<div class="command-row"><code class="command-code" data-ammo-command>'+escapeHtml(command)+'</code><button class="copy-button" type="button" data-ammo-copy data-copy="'+escapeHtml(command)+'" aria-label="Копировать код: '+escapeHtml(title)+'">КОПИРОВАТЬ</button></div>':'<p class="command-help">Нет подтверждённого кода.</p>')+
      (item.dlc?'<p class="command-help">DLC: '+escapeHtml(window.dlcLabel(item))+' · стандартный префикс '+escapeHtml(item.dlcPrefix || item.itemId?.slice(0,2))+'; при другом порядке загрузки проверь Form ID в игре: <code>help &quot;'+escapeHtml(item.name)+'&quot; 4</code>.</p>':'')+
      (item.note?'<p class="command-help">'+escapeHtml(item.note)+'</p>':'')+
      '<p class="ammo-source"><a class="inline-link" href="'+source+'" target="_blank" rel="noopener noreferrer">Источник Form ID ↗</a>'+
      (item.verificationUrl?' · <a class="inline-link" href="'+escapeHtml(item.verificationUrl)+'" target="_blank" rel="noopener noreferrer">Сведения о предмете ↗</a>':'')+'</p></div>';
  }
  function renderAmmoPanel({title,profile,primary=[],alternatives=[],intro,defaultQty=100}) {
    const mode=profile?.mode || 'ammo';
    const sources = [...new Set([profile?.sourceUrl,profile?.variantSourceUrl].filter(Boolean))];
    const note = [intro,profile?.note].filter(Boolean).map(text=>'<p class="command-help">'+escapeHtml(text)+'</p>').join('');
    return '<section class="data-panel weapon-ammo-panel" data-ammo-panel><div class="panel-heading"><span>'+escapeHtml(title)+'</span><span>PC · КОНСОЛЬ</span></div><div class="command-panel">'+
      (mode !== 'ammo' ? '<p class="ammo-summary">'+escapeHtml(profile.label)+'</p>'+note : note+
        '<div class="ammo-qty-row"><label>Количество для всех команд <input data-ammo-quantity type="number" min="1" max="99999" step="1" value="'+defaultQty+'" inputmode="numeric"></label><small data-ammo-status role="status">Измени число, затем скопируй нужную команду.</small></div>'+
        (primary.length?'<h3 class="ammo-section-title">Штатные / подходящие боеприпасы</h3>'+primary.map(row=>ammoCodeRow(row,defaultQty)).join(''):'')+
        (alternatives.length?'<h3 class="ammo-section-title">Только после изменения игровой модификации</h3>'+alternatives.map(row=>ammoCodeRow(row,defaultQty)).join(''):'')+
        (!primary.length&&!alternatives.length?'<p class="command-help">Нет подтверждённых вариантов.</p>':'')+
        '<p class="command-help">Перед вводом консольной команды сделай отдельное сохранение. Веса и ограничения режима «Выживание» учитывай самостоятельно.</p>')+
      (sources.length?'<p class="ammo-source">Совместимость: '+sources.map((url,i)=>'<a class="inline-link" href="'+escapeHtml(url)+'" target="_blank" rel="noopener noreferrer">источник '+(i+1)+' ↗</a>').join(' · ')+'</p>':'')+'</div></section>';
  }
  function renderWeaponAmmo(item) {
    const profile=item.ammoProfile || {mode:'none',label:'Не установлено',note:'Совместимость не подтверждена.'};
    return renderAmmoPanel({title:'БОЕПРИПАСЫ / КОДЫ ВЫДАЧИ',profile,...ammoOptions(item)});
  }
  function renderSpecialAmmo(type) {
    const db=state.db;
    const groups={
      'syringer-ammo':db.weapons.find(item=>item.id==='syringer'),
      'junk':db.weapons.find(item=>item.id==='junk-jet')
    };
    const weapon=groups[type];
    return weapon ? renderAmmoPanel({title:'ПОДХОДЯЩИЕ ПРЕДМЕТЫ / КОДЫ ВЫДАЧИ',profile:weapon.ammoProfile,...ammoOptions(weapon)}) : '';
  }
  function renderExtraAmmo() {
    const rows=(state.db.ammoExtras || []).map(item=>({item,catalog:false,condition:item.name}));
    return rows.length?'<details class="ammo-extra-disclosure"><summary>Специальные боеприпасы и дополнительные коды ('+rows.length+')</summary>'+
      renderAmmoPanel({title:'СПЕЦИАЛЬНЫЕ БОЕПРИПАСЫ',primary:rows,intro:'Дополнительные коды для шприцемёта, Жаждоутолителя, Кислотного пистолета, Nuka-Nuke и примера хлама. Записи без отдельных иллюстраций.'})+'</details>':'';
  }
  function bindAmmoQuantity(root) {
    root.querySelectorAll('[data-ammo-panel]').forEach(panel=>{
      const input=panel.querySelector('[data-ammo-quantity]');
      if(!input)return;
      input.addEventListener('input',()=>{
        const valid=/^\d+$/.test(input.value)&&Number(input.value)>=1&&Number(input.value)<=99999;
        panel.querySelector('[data-ammo-status]').textContent=valid?'Количество в командах обновлено.':'Введи целое число от 1 до 99999.';
        input.setAttribute('aria-invalid',String(!valid));
        panel.querySelectorAll('[data-ammo-id]').forEach(row=>{
          const code=row.querySelector('[data-ammo-command]'), button=row.querySelector('[data-ammo-copy]');
          if(!code||!button)return;
          const command=ammoCommand(row.dataset.ammoId,input.value);
          code.textContent=command||'Укажи допустимое количество';
          button.disabled=!command;
          button.dataset.copy=command||'';
        });
      });
    });
  }
  window.F4_WEAPON_AMMO = {ammoOptions,ammoSummary,ammoSearch,ammoCommand,renderWeaponAmmo,renderExtraAmmo,bindAmmoQuantity};

  window.cardTemplate = (type, item) => {
    const category = categoryLabel(type, item);
    const code = item.idLabel || 'ID уточняется';
    const title = ru(type, item);
    return `
      <a class="item-card" href="#${type}/${encodeURIComponent(item.id)}" aria-label="Открыть ${escapeHtml(title)}">
        <div class="item-art" data-local-image-name="${escapeHtml(item.name)}" data-local-image-type="${type}" data-local-image-alt="${escapeHtml(title)}">
          <span class="art-code">${escapeHtml(code)}</span>
          <span class="art-fallback" aria-hidden="true">${window.iconFor(type)}</span>
        </div>
        <div class="item-card-body">
          <div class="item-card-title">${item.questReward ? '<span class="quest-star" title="Квестовый предмет">*</span>' : ''}<span>${escapeHtml(title)}</span></div>
          <div class="item-card-meta"><span>${escapeHtml(category)}</span><span>${escapeHtml(window.dlcLabel(item))}</span></div>
          ${type === 'weapons' ? weaponAmmoCard(item) : ''}
          <div class="item-card-code ${item.dlc ? 'dlc-code' : ''}">${escapeHtml(code)}</div>
        </div>
      </a>`;
  };

  window.getWikiImage = async (searchName, type = 'weapons') => {
    try {
      await window.F4_LOAD_IMAGE_MANIFEST(type);
      return window.F4_GET_STATIC_IMAGE(type, String(searchName || '').trim());
    } catch (error) {
      return null;
    }
  };

  window.loadImageInto = async (container) => {
    const name = container.dataset.localImageName || container.dataset.imageName;
    const type = container.dataset.localImageType || container.dataset.imageType || 'weapons';
    if (!name || container.dataset.imageLoaded === 'yes') return;
    container.dataset.imageLoaded = 'yes';
    const result = await window.getWikiImage(name, type);
    if (!result || !container.isConnected) return;
    const detail = container.classList.contains('detail-visual');
    const candidates = detail ? result.detailCandidates : result.candidates;
    for (const src of (candidates || [result.url]).filter(Boolean)) {
      if (!container.isConnected) return;
      const remote = src !== result.localUrl && /^https:\/\//.test(src);
      const schematic = !remote && result.isSchematic;
      const kind = remote ? result.displayKind : result.localKind;
      const label = schematic ? 'СХЕМА' : kind === 'set' ? 'КОМПЛЕКТ' : kind === 'analogue' ? 'АНАЛОГ' : '';
      const image = document.createElement('img');
      image.alt = (container.dataset.localImageAlt || container.dataset.imageAlt || name) + (label ? ' (' + label.toLowerCase() + ')' : '');
      image.className = detail ? 'detail-image' : '';
      image.loading = 'eager';
      image.decoding = 'async';
      if (remote) image.referrerPolicy = 'no-referrer';
      let timer;
      try {
        const loaded = new Promise((resolve, reject) => {
          image.onload = resolve;
          image.onerror = reject;
          image.src = remote ? src : window.F4_ASSET_URL(src);
          if (image.complete && image.naturalWidth) resolve();
        });
        const decoded = typeof image.decode === 'function' ? loaded.then(() => image.decode()) : loaded;
        await Promise.race([decoded, new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Image timeout')), remote ? 6000 : 10000); })]);
        if (!container.isConnected) return;
        if (!image.naturalWidth || !image.naturalHeight) throw new Error('Empty image');
        const frame = document.createElement('div');
        frame.className = 'art-picture';
        const bounds = remote ? (src === result.detailUrl ? result.detailBounds : result.displayBounds) : result.localBounds;
        if (Array.isArray(bounds) && bounds.length === 6 && bounds[0] === image.naturalWidth && bounds[1] === image.naturalHeight) {
          const [width,height,x,y,w,h] = bounds;
          if (w > 0 && h > 0 && x >= 0 && y >= 0 && x+w <= width && y+h <= height) {
            image.className += ' art-trimmed';
            image.style.setProperty('--trim-width', width/w);
            image.style.setProperty('--trim-height', width/h);
            image.style.setProperty('--trim-x', -(x+w/2)/width*100 + '%');
            image.style.setProperty('--trim-y', -(y+h/2)/height*100 + '%');
          }
        }
        frame.appendChild(image);
        container.appendChild(frame);
        container.classList.add('has-image');
        if (label) container.classList.add('has-art-caption');
        if (label && !detail) {
          const badge = document.createElement('span'); badge.className = 'art-code schematic-label'; badge.textContent = label;
          badge.title = remote ? result.displayNote : result.localNote || 'Не точная игровая модель'; container.appendChild(badge);
        }
        if (detail) {
          const page = remote ? result.pageUrl : schematic ? result.sourceReferencePage : result.localPageUrl;
          const link = document.createElement(page ? 'a' : 'span');
          if (page) { link.href = page; link.target = '_blank'; link.rel = 'noopener noreferrer'; }
          link.className = 'detail-visual-corner';
          link.textContent = schematic ? (page ? 'СХЕМА · ФОТО В ИСТОЧНИКЕ ↗' : 'СХЕМАТИЧНАЯ ИЛЛЮСТРАЦИЯ') : remote ? (label || 'ИГРОВОЕ ИЗОБРАЖЕНИЕ') + ' · ' + result.displayCredit + ' ↗' : (label ? label + ' · ' : '') + 'ИСТОЧНИК ↗';
          link.title = schematic ? 'Не точная игровая модель' : remote ? result.displayNote || 'Страница источника изображения' : result.localNote || 'Страница источника изображения';
          container.querySelector('.detail-visual-corner')?.replaceWith(link);
          const full = document.createElement('a');
          full.href = image.src;
          full.target = '_blank';
          full.rel = 'noopener noreferrer';
          full.className = 'art-open';
          full.textContent = 'Увеличить ↗';
          full.setAttribute('aria-label','Открыть изображение в полном размере');
          container.appendChild(full);
          if (remote) {
            container.closest('.detail-layout')?.querySelector('.artwork-reference-note')?.remove();
          }
        }
        return;
      } catch (error) {
        image.remove();
        image.removeAttribute('src');
      } finally {
        clearTimeout(timer);
      }
    }
    // Do not substitute an unrelated model when no accurate artwork is available.
    if (container.isConnected) {
      const badge = document.createElement('span');
      badge.className = detail ? 'detail-visual-corner' : 'art-code schematic-label';
      badge.textContent = 'НЕТ ФОТО';
      if (detail) container.querySelector('.detail-visual-corner')?.replaceWith(badge);
      else container.appendChild(badge);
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
      rows.push(['Боеприпасы', ammoSummary(item)]);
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
    const artworkNotice = item.artworkReference ? `<div class="note-strip artwork-reference-note"><span class="note-symbol">i</span><div>${escapeHtml(item.artworkReferenceNote || 'Внешняя иллюстрация-аналог, не точная модель Fallout 4.')} Внешний аналог — по ссылке. Автор: ${escapeHtml(item.artworkReferenceCreator || '')}. Лицензия: ${escapeHtml(item.artworkReferenceLicense || '')}. <a class="inline-link" href="${escapeHtml(item.artworkReferencePage || '#')}" target="_blank" rel="noopener noreferrer">страница файла ↗</a></div></div>` : '';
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
                <p class="command-help">${escapeHtml(window.commandHelp(item))}</p><a class="button" href="#bats/${encodeURIComponent(type+':'+item.id)}">Добавить в генератор TXT</a>${relationship}
              </div>
            </section>
            ${type === 'weapons' ? renderWeaponAmmo(item) : type === 'ammo' ? renderSpecialAmmo(item.id) : ''}
            <div class="source-line">Источник ID: <a href="${escapeHtml(item.sourceUrl || '#')}" target="_blank" rel="noopener noreferrer">открыть справочник ↗</a>${stats.source ? ` · Характеристики: <a href="${escapeHtml(stats.source)}" target="_blank" rel="noopener noreferrer">источник ↗</a>` : ''}</div>
          </div>
        </div>
      </div>`;
    bindAmmoQuantity(app);
    observeImages(app);
  };

  const originalHome = window.renderHome;
  window.renderHome = () => {
    originalHome();
    const rows = window.F4_SITE_META.officialDlc || [];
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
