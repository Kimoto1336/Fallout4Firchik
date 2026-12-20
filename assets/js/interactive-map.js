/* Interactive Fallout 4 regional map: readable markers, map navigation and direct catalog links. */
(() => {
  'use strict';

  const regions = [
    { id: 'commonwealth', name: 'Содружество', offset: '0%' },
    { id: 'farharbor', name: 'Фар-Харбор', offset: '-33.333333%' },
    { id: 'nukaworld', name: 'Нука-Уорлд', offset: '-66.666667%' }
  ];
  const regionNames = Object.fromEntries(regions.map((region) => [region.id, region.name]));
  const escapeMapHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const displayName = (type, item) => (window.displayName && window.displayName(type, item))
    || (window.F4_TRANSLATE_NAME && window.F4_TRANSLATE_NAME(type, item))
    || item.name;
  const requiresQuestProgress = (item) => Boolean(item.questReward || (item.questName && item.questOnly !== false));
  const russianPlural = (number, one, few, many) => {
    const value = Math.abs(number) % 100;
    const last = value % 10;
    if (value > 10 && value < 20) return many;
    if (last > 1 && last < 5) return few;
    if (last === 1) return one;
    return many;
  };

  window.F4_RENDER_INTERACTIVE_MAP = (db, initialRegion) => {
    const root = document.getElementById('app');
    const allItems = [
      ...(db.weapons || []).filter((item) => item.locationMap).map((item) => ({ type: 'weapons', item })),
      ...(db.armor || []).filter((item) => item.locationMap).map((item) => ({ type: 'armor', item }))
    ];
    const regionCounts = Object.fromEntries(regions.map((region) => [
      region.id, allItems.filter((entry) => entry.item.locationMap.region === region.id).length
    ]));
    const filters = {
      region: regions.some((region) => region.id === initialRegion) ? initialRegion : 'commonwealth',
      type: 'all',
      acquisition: 'all',
      query: '',
      selectedCluster: null,
      selectedDynamic: false
    };
    const view = { scale: 1, x: 0, y: 0 };

    root.innerHTML =
      '<div class="page-wrap">' +
        '<div class="page-heading"><div><div class="eyebrow">АРХИВ / 05</div><h1>Интерактивная карта</h1><p>Выбери регион, найди предмет и посмотри, где он находится. Карту можно приближать и перетаскивать; подпись района появляется при выборе метки.</p></div>' +
        '<div class="heading-meta"><strong>' + allItems.length + '</strong><span>·</span><span>МЕСТ НАХОДОК</span></div></div>' +
        '<div class="rule"></div>' +
        '<div class="map-filter-toolbar">' +
          '<label class="map-filter-field">ПОИСК ПО МЕСТУ ИЛИ ПРЕДМЕТУ<input id="map-search" type="search" placeholder="Например, Криолятор или Форт-Хаген…" autocomplete="off"></label>' +
          '<label class="map-filter-field">ТИП ПРЕДМЕТА<select id="map-type"><option value="all">Оружие и броня</option><option value="weapons">Только оружие</option><option value="armor">Только броня</option></select></label>' +
          '<label class="map-filter-field">СПОСОБ ПОЛУЧЕНИЯ<select id="map-acquisition"><option value="all">Все способы</option><option value="quest">Задание / награда</option><option value="world">Найти в мире</option><option value="dynamic">Динамическое появление</option></select></label>' +
          '<button type="button" class="map-reset-button" id="map-reset">СБРОСИТЬ ФИЛЬТРЫ</button>' +
        '</div>' +
        '<div class="map-region-tabs" role="group" aria-label="Выбор региона">' +
          regions.map((region) => '<button type="button" class="map-region-tab' + (filters.region === region.id ? ' active' : '') + '" data-map-region="' + region.id + '" aria-pressed="' + (filters.region === region.id) + '">' + region.name + '<small>' + regionCounts[region.id] + '</small></button>').join('') +
        '</div>' +
        '<div class="interactive-map-layout">' +
          '<section class="interactive-map-main">' +
            '<div class="interactive-map-heading"><span id="map-region-heading">' + regionNames[filters.region].toUpperCase() + '</span><span id="map-place-count"></span></div>' +
            '<div class="map-navigation-toolbar">' +
              '<div class="map-zoom-controls" role="group" aria-label="Масштаб карты">' +
                '<button type="button" id="map-zoom-out" aria-label="Уменьшить масштаб" title="Уменьшить масштаб">−</button>' +
                '<output id="map-zoom-value" aria-live="polite">100%</output>' +
                '<button type="button" id="map-zoom-in" aria-label="Увеличить масштаб" title="Увеличить масштаб">+</button>' +
                '<button type="button" id="map-view-reset" class="map-view-reset">СБРОСИТЬ ВИД</button>' +
              '</div>' +
              '<span class="map-drag-hint">ПЕРЕТАСКИВАЙ КАРТУ · КОЛЁСИКО МЫШИ — МАСШТАБ</span>' +
            '</div>' +
            '<div class="interactive-map-viewport" id="interactive-map-viewport" tabindex="0" role="region" aria-label="Карта региона. Перетаскивайте мышью или пальцем; используйте кнопки масштаба.">' +
              '<div class="interactive-map-scene" id="interactive-map-scene">' +
                '<img class="interactive-map-image" id="interactive-map-image" src="./assets/maps/wasteland-regions.svg" alt="Схематичная карта региона Fallout 4">' +
                '<div class="interactive-map-marker-layer" id="interactive-map-markers"></div>' +
              '</div>' +
              '<span class="map-viewport-compass" aria-hidden="true">N ↑</span>' +
              '<span class="map-viewport-scale" id="map-viewport-scale">СХЕМА · НЕ В МАСШТАБЕ</span>' +
            '</div>' +
            '<div class="interactive-map-legend"><span><strong class="map-legend-pin">●</strong> место находки</span><span><strong class="map-legend-count">3</strong> число предметов в районе</span><span><strong class="map-legend-active">●</strong> выбранный район</span></div>' +
            '<div class="map-selected-location" id="map-selected-location" aria-live="polite"></div>' +
            '<div class="map-map-help">Выбери метку или нажми «НА КАРТЕ» в списке находок, чтобы увидеть район и связанные с ним предметы.</div>' +
          '</section>' +
          '<aside class="interactive-map-results"><div class="interactive-map-heading"><span>НАХОДКИ В РЕГИОНЕ</span><span class="map-results-count" id="map-results-count"></span></div><div class="map-results-list" id="map-results-list" aria-live="polite"></div></aside>' +
        '</div>' +
        '<div class="note-strip map-disclaimer"><span class="note-symbol">i</span><div>Это авторская схема регионов, а не точная внутриигровая навигация. Метки обозначают ориентировочный район, а не координаты внутри здания или под водой. Динамические появления не получают ложную фиксированную метку.</div></div>' +
      '</div>';

    const search = root.querySelector('#map-search');
    const typeSelect = root.querySelector('#map-type');
    const acquisitionSelect = root.querySelector('#map-acquisition');
    const tabs = root.querySelector('.map-region-tabs');
    const viewport = root.querySelector('#interactive-map-viewport');
    const scene = root.querySelector('#interactive-map-scene');
    const image = root.querySelector('#interactive-map-image');
    const markerLayer = root.querySelector('#interactive-map-markers');
    const selectedPanel = root.querySelector('#map-selected-location');
    const resultsCount = root.querySelector('#map-results-count');
    const resultsList = root.querySelector('#map-results-list');
    const zoomValue = root.querySelector('#map-zoom-value');
    const zoomIn = root.querySelector('#map-zoom-in');
    const zoomOut = root.querySelector('#map-zoom-out');

    const filterItems = () => {
      const query = filters.query.toLocaleLowerCase('ru');
      return allItems.filter(({ type, item }) => {
        const map = item.locationMap;
        if (map.region !== filters.region) return false;
        if (filters.type !== 'all' && type !== filters.type) return false;
        if (filters.acquisition === 'quest' && !requiresQuestProgress(item)) return false;
        if (filters.acquisition === 'world' && (requiresQuestProgress(item) || map.pin === false)) return false;
        if (filters.acquisition === 'dynamic' && map.pin !== false) return false;
        if (query) {
          const haystack = [item.name, displayName(type, item), item.description, item.questName, item.questNameRu, map.label, map.note, regionNames[map.region]].join(' ').toLocaleLowerCase('ru');
          if (!haystack.includes(query)) return false;
        }
        return true;
      }).sort((a, b) => displayName(a.type, a.item).localeCompare(displayName(b.type, b.item), 'ru'));
    };

    const clustersFor = (items) => {
      const clusters = new Map();
      items.filter(({ item }) => item.locationMap.pin !== false).forEach((entry) => {
        const map = entry.item.locationMap;
        const key = String(Number(map.x)) + ':' + String(Number(map.y));
        if (!clusters.has(key)) clusters.set(key, { key, x: Number(map.x), y: Number(map.y), label: map.label, entries: [] });
        clusters.get(key).entries.push(entry);
      });
      return [...clusters.values()];
    };

    const linkFor = ({ type, item }) => {
      const name = displayName(type, item);
      const category = type === 'weapons' ? 'ОРУЖИЕ' : 'БРОНЯ';
      return '<a href="#' + type + '/' + encodeURIComponent(item.id) + '"><span>' + escapeMapHtml(name) + '</span><small>' + category + '</small></a>';
    };

    const clampView = () => {
      const maxX = Math.max(0, (viewport.clientWidth * (view.scale - 1)) / 2);
      const maxY = Math.max(0, (viewport.clientHeight * (view.scale - 1)) / 2);
      view.x = Math.max(-maxX, Math.min(maxX, view.x));
      view.y = Math.max(-maxY, Math.min(maxY, view.y));
    };

    const applyView = () => {
      clampView();
      scene.style.setProperty('--map-scale', String(view.scale));
      scene.style.setProperty('--pan-x', view.x + 'px');
      scene.style.setProperty('--pan-y', view.y + 'px');
      zoomValue.textContent = Math.round(view.scale * 100) + '%';
      zoomIn.disabled = view.scale >= 2.4;
      zoomOut.disabled = view.scale <= 1;
    };

    const setZoom = (nextScale, clientX, clientY) => {
      const previous = view.scale;
      const next = Math.max(1, Math.min(2.4, nextScale));
      if (next === previous) return;
      if (Number.isFinite(clientX) && Number.isFinite(clientY)) {
        const rect = viewport.getBoundingClientRect();
        const focusX = clientX - rect.left - rect.width / 2;
        const focusY = clientY - rect.top - rect.height / 2;
        const ratio = next / previous;
        view.x = focusX + (view.x - focusX) * ratio;
        view.y = focusY + (view.y - focusY) * ratio;
      } else {
        view.x *= next / previous;
        view.y *= next / previous;
      }
      view.scale = next;
      applyView();
    };

    const resetView = () => {
      view.scale = 1;
      view.x = 0;
      view.y = 0;
      applyView();
    };

    const renderMapContent = () => {
      const items = filterItems();
      const clusters = clustersFor(items);
      const dynamicItems = items.filter(({ item }) => item.locationMap.pin === false);
      if (!clusters.some((cluster) => cluster.key === filters.selectedCluster)) {
        filters.selectedCluster = clusters[0]?.key || null;
      }
      if (!dynamicItems.length) filters.selectedDynamic = false;

      tabs.querySelectorAll('[data-map-region]').forEach((button) => {
        const active = button.dataset.mapRegion === filters.region;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      image.style.setProperty('--map-offset', regions.find((region) => region.id === filters.region).offset);
      root.querySelector('#map-region-heading').textContent = regionNames[filters.region].toUpperCase();

      const selectedCluster = clusters.find((cluster) => cluster.key === filters.selectedCluster);
      markerLayer.innerHTML = clusters.map((cluster) => {
        const active = cluster.key === filters.selectedCluster;
        const number = cluster.entries.length > 1 ? cluster.entries.length : '•';
        const label = cluster.label || 'Место находки';
        const title = label + ': ' + cluster.entries.map((entry) => displayName(entry.type, entry.item)).join(', ');
        const labelSide = cluster.x > 56 ? ' label-left' : '';
        return '<button type="button" class="world-map-pin' + (active ? ' active' : '') + labelSide + '" data-map-cluster="' + escapeMapHtml(cluster.key) + '" data-label="' + escapeMapHtml(label) + '" style="--map-x:' + cluster.x + '%;--map-y:' + cluster.y + '%" aria-label="' + escapeMapHtml(title) + '" aria-pressed="' + active + '"><span>' + number + '</span></button>';
      }).join('') || '<div class="map-result-empty map-empty-overlay">Для выбранных фильтров меток в этом регионе нет. Попробуй другой тип предмета или способ получения.</div>';

      if (selectedCluster) {
        const first = selectedCluster.entries[0].item.locationMap;
        selectedPanel.innerHTML = '<div class="map-selected-kicker">ВЫБРАННЫЙ РАЙОН</div><h3>' + escapeMapHtml(selectedCluster.label || 'Место находки') + '</h3><p>' + escapeMapHtml(first.note || 'Открой карточку предмета, чтобы посмотреть условия получения.') + '</p><div class="map-selected-items">' + selectedCluster.entries.map(linkFor).join('') + '</div>';
      } else if (filters.selectedDynamic && dynamicItems.length) {
        selectedPanel.innerHTML = '<div class="map-selected-kicker">ДИНАМИЧЕСКОЕ ПОЯВЛЕНИЕ</div><h3>Нет постоянных координат</h3><p>' + escapeMapHtml(dynamicItems[0].item.locationMap.note || 'Место появления зависит от игрового события.') + '</p><div class="map-selected-items">' + dynamicItems.map(linkFor).join('') + '</div>';
      } else {
        selectedPanel.innerHTML = '<div class="map-selected-kicker">ВЫБЕРИ МЕТКУ</div><p>Нажми на метку на карте или используй кнопку «НА КАРТЕ» рядом с предметом в списке.</p>';
      }

      const regionTotal = regionCounts[filters.region] || 0;
      const dynamicCount = dynamicItems.length;
      const placeLabel = russianPlural(clusters.length, 'РАЙОН', 'РАЙОНА', 'РАЙОНОВ');
      root.querySelector('#map-place-count').textContent = clusters.length + ' ' + placeLabel + ' · ' + items.length + ' ПРЕДМ.' + (dynamicCount ? ' · ' + dynamicCount + ' БЕЗ КООРДИНАТ' : '');
      resultsCount.textContent = items.length + ' / ' + regionTotal;

      resultsList.innerHTML = items.length ? items.map(({ type, item }) => {
        const map = item.locationMap;
        const badge = map.pin === false ? 'БЕЗ ФИКСИРОВАННЫХ КООРДИНАТ' : (item.questName && item.questOnly === false ? 'ЗАДАНИЕ НЕ ОБЯЗАТЕЛЬНО' : (requiresQuestProgress(item) ? 'ЗАДАНИЕ / НАГРАДА' : 'НАХОДКА В МИРЕ'));
        const typeLabel = type === 'weapons' ? 'ОРУЖИЕ' : 'БРОНЯ';
        const key = String(Number(map.x)) + ':' + String(Number(map.y));
        const locateButton = map.pin === false
          ? '<button type="button" class="map-result-locate" data-map-dynamic-focus="true">УСЛОВИЯ ПОЯВЛЕНИЯ</button>'
          : '<button type="button" class="map-result-locate" data-map-focus="' + escapeMapHtml(key) + '">НА КАРТЕ</button>';
        return '<article class="map-result-card"><a class="map-result-link" href="#' + type + '/' + encodeURIComponent(item.id) + '"><span class="map-result-title">' + escapeMapHtml(displayName(type, item)) + '</span><span class="map-result-meta"><span>' + typeLabel + '</span><span>' + escapeMapHtml(map.label || regionNames[map.region]) + '</span><span>' + badge + '</span></span></a>' + locateButton + '</article>';
      }).join('') : '<div class="map-result-empty">Ничего не найдено. Сбрось фильтры или измени запрос.</div>';

      if (dynamicCount && !selectedCluster && !filters.selectedDynamic) {
        const dynamicNotice = '<button type="button" class="map-dynamic-notice" data-map-dynamic-focus="true">ПОКАЗАТЬ УСЛОВИЯ ДИНАМИЧЕСКОГО ПОЯВЛЕНИЯ · ' + dynamicCount + '</button>';
        selectedPanel.insertAdjacentHTML('beforeend', dynamicNotice);
      }
      applyView();
    };

    root.firstElementChild.addEventListener('click', (event) => {
      const regionButton = event.target.closest('[data-map-region]');
      if (regionButton) {
        filters.region = regionButton.dataset.mapRegion;
        filters.selectedCluster = null;
        filters.selectedDynamic = false;
        resetView();
        renderMapContent();
        return;
      }

      const marker = event.target.closest('[data-map-cluster]');
      if (marker) {
        filters.selectedCluster = marker.dataset.mapCluster;
        filters.selectedDynamic = false;
        renderMapContent();
        return;
      }

      const focusButton = event.target.closest('[data-map-focus]');
      if (focusButton) {
        filters.selectedCluster = focusButton.dataset.mapFocus;
        filters.selectedDynamic = false;
        renderMapContent();
        viewport.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        return;
      }

      if (event.target.closest('[data-map-dynamic-focus]')) {
        filters.selectedCluster = null;
        filters.selectedDynamic = true;
        renderMapContent();
        return;
      }

      if (event.target.closest('#map-zoom-in')) {
        setZoom(view.scale + 0.2);
        return;
      }
      if (event.target.closest('#map-zoom-out')) {
        setZoom(view.scale - 0.2);
        return;
      }
      if (event.target.closest('#map-view-reset')) {
        resetView();
        return;
      }
      if (event.target.closest('#map-reset')) {
        filters.type = 'all';
        filters.acquisition = 'all';
        filters.query = '';
        filters.selectedCluster = null;
        filters.selectedDynamic = false;
        search.value = '';
        typeSelect.value = 'all';
        acquisitionSelect.value = 'all';
        resetView();
        renderMapContent();
      }
    });

    search.addEventListener('input', () => {
      filters.query = search.value.trim();
      filters.selectedCluster = null;
      filters.selectedDynamic = false;
      renderMapContent();
    });
    typeSelect.addEventListener('change', () => {
      filters.type = typeSelect.value;
      filters.selectedCluster = null;
      filters.selectedDynamic = false;
      renderMapContent();
    });
    acquisitionSelect.addEventListener('change', () => {
      filters.acquisition = acquisitionSelect.value;
      filters.selectedCluster = null;
      filters.selectedDynamic = false;
      renderMapContent();
    });

    let drag = null;
    viewport.addEventListener('pointerdown', (event) => {
      if (event.target.closest('button')) return;
      drag = { id: event.pointerId, startX: event.clientX, startY: event.clientY, x: view.x, y: view.y, moved: false };
      viewport.setPointerCapture(event.pointerId);
      viewport.classList.add('is-dragging');
    });
    viewport.addEventListener('pointermove', (event) => {
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
      if (drag.moved) {
        view.x = drag.x + dx;
        view.y = drag.y + dy;
        applyView();
      }
    });
    const endDrag = (event) => {
      if (!drag || drag.id !== event.pointerId) return;
      drag = null;
      viewport.classList.remove('is-dragging');
    };
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);
    viewport.addEventListener('lostpointercapture', endDrag);
    viewport.addEventListener('wheel', (event) => {
      event.preventDefault();
      setZoom(view.scale + (event.deltaY < 0 ? 0.12 : -0.12), event.clientX, event.clientY);
    }, { passive: false });

    viewport.addEventListener('keydown', (event) => {
      if (event.target !== viewport) return;
      if (event.key === '+' || event.key === '=') {
        event.preventDefault();
        setZoom(view.scale + 0.2);
      } else if (event.key === '-') {
        event.preventDefault();
        setZoom(view.scale - 0.2);
      } else if (event.key === '0') {
        event.preventDefault();
        resetView();
      }
    });

    window.addEventListener('resize', applyView);
    renderMapContent();
    return () => window.removeEventListener('resize', applyView);
  };
})();