/* Interactive Fallout 4 regional map: filters, grouped markers and direct catalog links. */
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
      type: 'all', acquisition: 'all', query: '', selectedCluster: null
    };

    root.innerHTML =
      '<div class="page-wrap">' +
        '<div class="page-heading"><div><div class="eyebrow">АРХИВ / 05</div><h1>Интерактивная карта</h1><p>Места находок оружия и брони, квестовые награды и точки с боссами. Выбери регион, настрой фильтры и открой карточку нужного предмета прямо с карты.</p></div>' +
        '<div class="heading-meta"><strong>' + allItems.length + '</strong><span>·</span><span>МЕСТ НАХОДОК</span></div></div>' +
        '<div class="rule"></div>' +
        '<div class="map-filter-toolbar">' +
          '<label class="map-filter-field">ПОИСК ПО МЕСТУ ИЛИ ПРЕДМЕТУ<input id="map-search" type="search" placeholder="Например, Криолятор или Форт-Хаген…" autocomplete="off"></label>' +
          '<label class="map-filter-field">ТИП ПРЕДМЕТА<select id="map-type"><option value="all">Оружие и броня</option><option value="weapons">Только оружие</option><option value="armor">Только броня</option></select></label>' +
          '<label class="map-filter-field">СПОСОБ ПОЛУЧЕНИЯ<select id="map-acquisition"><option value="all">Все способы</option><option value="quest">Задание / награда</option><option value="world">Найти в мире</option><option value="dynamic">Динамическое появление</option></select></label>' +
          '<button type="button" class="map-reset-button" id="map-reset">СБРОСИТЬ</button>' +
        '</div>' +
        '<div class="map-region-tabs" role="group" aria-label="Выбор региона">' +
          regions.map((region) => '<button type="button" class="map-region-tab' + (filters.region === region.id ? ' active' : '') + '" data-map-region="' + region.id + '" aria-pressed="' + (filters.region === region.id) + '">' + region.name + '<small>' + regionCounts[region.id] + '</small></button>').join('') +
        '</div>' +
        '<div class="interactive-map-layout">' +
          '<section class="interactive-map-main">' +
            '<div class="interactive-map-heading"><span id="map-region-heading">' + regionNames[filters.region].toUpperCase() + '</span><span>МЕТКИ СГРУППИРОВАНЫ ПО РАЙОНАМ</span></div>' +
            '<div class="interactive-map-viewport"><img class="interactive-map-image" id="interactive-map-image" src="./assets/maps/wasteland-regions.svg" style="--map-offset:' + regions.find((region) => region.id === filters.region).offset + '" alt="Схематичная карта региона"><div class="interactive-map-marker-layer" id="interactive-map-markers"></div><span class="map-viewport-compass" aria-hidden="true">N ↑</span></div>' +
            '<div class="interactive-map-legend"><span><strong>●</strong> одна находка</span><span><strong>● ЧИСЛО</strong> несколько предметов в одном районе</span><span>Нажми на метку, чтобы посмотреть предметы</span></div>' +
            '<div class="map-selected-location" id="map-selected-location" aria-live="polite"></div>' +
          '</section>' +
          '<aside class="interactive-map-results"><div class="interactive-map-heading"><span>ПРЕДМЕТЫ В РЕГИОНЕ</span><span class="map-results-count" id="map-results-count"></span></div><div class="map-results-list" id="map-results-list" aria-live="polite"></div></aside>' +
        '</div>' +
        '<div class="note-strip map-disclaimer"><span class="note-symbol">i</span><div>Это авторская схема регионов, а не точная внутриигровая навигация. Метки обозначают ориентировочный район, а не координаты внутри здания или под водой. Для каждой записи оставлена ссылка на описание получения в карточке предмета.</div></div>' +
      '</div>';

    const search = root.querySelector('#map-search');
    const typeSelect = root.querySelector('#map-type');
    const acquisitionSelect = root.querySelector('#map-acquisition');
    const tabs = root.querySelector('.map-region-tabs');
    const image = root.querySelector('#interactive-map-image');
    const markerLayer = root.querySelector('#interactive-map-markers');
    const selectedPanel = root.querySelector('#map-selected-location');
    const resultsCount = root.querySelector('#map-results-count');
    const resultsList = root.querySelector('#map-results-list');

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

    const renderMapContent = () => {
      const items = filterItems();
      const clusters = clustersFor(items);
      if (!clusters.some((cluster) => cluster.key === filters.selectedCluster)) filters.selectedCluster = clusters[0]?.key || null;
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
        const title = cluster.label + ': ' + cluster.entries.map((entry) => displayName(entry.type, entry.item)).join(', ');
        return '<button type="button" class="world-map-pin' + (active ? ' active' : '') + '" data-map-cluster="' + escapeMapHtml(cluster.key) + '" style="--map-x:' + cluster.x + '%;--map-y:' + cluster.y + '%" aria-label="' + escapeMapHtml(title) + '" aria-pressed="' + active + '"><span>' + number + '</span></button>';
      }).join('') || '<div class="map-result-empty">Для выбранных фильтров меток в этом регионе нет. Попробуй другой тип предмета или способ получения.</div>';

      if (selectedCluster) {
        const first = selectedCluster.entries[0].item.locationMap;
        selectedPanel.innerHTML = '<div class="map-selected-kicker">ВЫБРАННЫЙ РАЙОН</div><h3>' + escapeMapHtml(selectedCluster.label || 'Место находки') + '</h3><p>' + escapeMapHtml(first.note || 'Открой карточку предмета, чтобы посмотреть условия получения.') + '</p><div class="map-selected-items">' + selectedCluster.entries.map(linkFor).join('') + '</div>';
      } else {
        const dynamic = items.filter(({ item }) => item.locationMap.pin === false);
        selectedPanel.innerHTML = dynamic.length
          ? '<div class="map-selected-kicker">ДИНАМИЧЕСКАЯ ТОЧКА</div><h3>Появление без фиксированных координат</h3><p>' + escapeMapHtml(dynamic[0].item.locationMap.note || 'Точка меняется в зависимости от игрового события.') + '</p><div class="map-selected-items">' + dynamic.map(linkFor).join('') + '</div>'
          : '<div class="map-selected-kicker">ВЫБЕРИ МЕТКУ</div><p>Нажми на метку на карте или выбери предмет в списке справа.</p>';
      }

      const regionTotal = allItems.filter((entry) => entry.item.locationMap.region === filters.region).length;
      resultsCount.textContent = items.length + ' / ' + regionTotal;
      resultsList.innerHTML = items.length ? items.map(({ type, item }) => {
        const map = item.locationMap;
        const badge = map.pin === false ? 'ДИНАМИЧЕСКАЯ ТОЧКА' : (item.questName && item.questOnly === false ? 'ЗАДАНИЕ НЕ ОБЯЗАТЕЛЬНО' : (requiresQuestProgress(item) ? 'ЗАДАНИЕ / НАГРАДА' : 'НАХОДКА В МИРЕ'));
        const typeLabel = type === 'weapons' ? 'ОРУЖИЕ' : 'БРОНЯ';
        return '<a class="map-result-link" href="#' + type + '/' + encodeURIComponent(item.id) + '"><span class="map-result-title">' + escapeMapHtml(displayName(type, item)) + '</span><span class="map-result-meta"><span>' + typeLabel + '</span><span>' + escapeMapHtml(map.label || regionNames[map.region]) + '</span><span>' + badge + '</span></span></a>';
      }).join('') : '<div class="map-result-empty">Ничего не найдено. Сбрось фильтры или измени запрос.</div>';
    };

    root.addEventListener('click', (event) => {
      const regionButton = event.target.closest('[data-map-region]');
      if (regionButton) {
        filters.region = regionButton.dataset.mapRegion;
        filters.selectedCluster = null;
        renderMapContent();
        return;
      }
      const marker = event.target.closest('[data-map-cluster]');
      if (marker) {
        filters.selectedCluster = marker.dataset.mapCluster;
        renderMapContent();
        return;
      }
      if (event.target.closest('#map-reset')) {
        filters.type = 'all';
        filters.acquisition = 'all';
        filters.query = '';
        filters.selectedCluster = null;
        search.value = '';
        typeSelect.value = 'all';
        acquisitionSelect.value = 'all';
        renderMapContent();
      }
    });
    search.addEventListener('input', () => { filters.query = search.value.trim(); filters.selectedCluster = null; renderMapContent(); });
    typeSelect.addEventListener('change', () => { filters.type = typeSelect.value; filters.selectedCluster = null; renderMapContent(); });
    acquisitionSelect.addEventListener('change', () => { filters.acquisition = acquisitionSelect.value; filters.selectedCluster = null; renderMapContent(); });
    renderMapContent();
  };
})();