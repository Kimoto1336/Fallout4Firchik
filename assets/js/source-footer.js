/* Lazy source register. It reuses app data promises and does no work until expanded. */
(() => {
  'use strict';
  const root = document.getElementById('sources-list');
  const countNode = document.getElementById('source-count');
  const details = document.querySelector('.sources-details');
  if (!root || !countNode || !details) return;
  let state = 'idle';
  countNode.textContent = '(откроется по запросу)';

  const validUrl = (value) => {
    if (typeof value !== 'string' || !value.trim()) return '';
    try {
      const url = new URL(value, window.location.href);
      return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
    } catch (_) { return ''; }
  };
  const hostOf = (value) => {
    try {
      const host = new URL(value).hostname;
      return host.startsWith('www.') ? host.slice(4) : host;
    } catch (_) { return 'внешний источник'; }
  };
  const addLink = (list, url, label, meta) => {
    const href = validUrl(url);
    if (!href) return;
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = label || href;
    li.appendChild(a);
    if (meta) {
      const note = document.createElement('span');
      note.className = 'source-meta';
      note.textContent = meta;
      li.appendChild(note);
    }
    list.appendChild(li);
  };
  const section = (title, entries) => {
    const box = document.createElement('section');
    box.className = 'sources-section';
    const heading = document.createElement('h3');
    heading.textContent = title;
    box.appendChild(heading);
    const list = document.createElement('ul');
    for (const entry of entries) addLink(list, entry.url, entry.label, entry.meta);
    if (!entries.length) {
      const li = document.createElement('li');
      li.textContent = 'Источники не найдены.';
      list.appendChild(li);
    }
    box.appendChild(list);
    return box;
  };

  const getData = async () => {
    const dbPromise = window.F4_DB_READY || fetch('./data/db.json', { cache: 'default' }).then(response => {
      if (!response.ok) throw new Error('Database HTTP ' + response.status);
      return response.json();
    });
    let manifestPromise;
    if (typeof window.F4_LOAD_IMAGE_MANIFEST === 'function') {
      manifestPromise = window.F4_LOAD_IMAGE_MANIFEST().then(() => window.F4_IMAGE_MANIFEST_DATA);
    } else if (window.F4_IMAGE_MANIFEST_READY) {
      manifestPromise = window.F4_IMAGE_MANIFEST_READY.then(() => window.F4_IMAGE_MANIFEST_DATA);
    } else {
      manifestPromise = fetch('./data/image-sources.json', { cache: 'default' }).then(response => {
        if (!response.ok) throw new Error('Image manifest HTTP ' + response.status);
        return response.json();
      });
    }
    const [db, manifest] = await Promise.all([dbPromise, manifestPromise]);
    if (!db || !manifest) throw new Error('Реестр источников пока недоступен');
    return { db, manifest };
  };

  const run = async () => {
    if (state === 'loading' || state === 'loaded') return;
    state = 'loading';
    countNode.textContent = '(загружается…)';
    root.textContent = 'Загружаю реестр источников…';
    try {
      const { db, manifest } = await getData();
      const information = new Map();
      for (const source of [...(db.sources || []), ...((db.meta && db.meta.officialDlc) || []), ...(db.guideSources || [])]) {
        const url = validUrl(source.url);
        if (!url) continue;
        information.set(url, {
          url,
          label: source.label || source.name || source.title || hostOf(url),
          meta: source.label ? hostOf(url) : 'справочная страница'
        });
      }

      const pages = new Map();
      const files = new Map();
      const remember = (store, url, name) => {
        const href = validUrl(url);
        if (!href) return;
        if (!store.has(href)) store.set(href, { url: href, names: new Set() });
        if (name) store.get(href).names.add(name);
      };
      for (const asset of manifest.assets || []) {
        const name = asset.name || 'Предмет каталога';
        remember(pages, asset.source_page, name);
        for (const referencePage of asset.source_reference_pages || []) remember(pages, referencePage, name);
        if (asset.source_used) remember(files, asset.source_used, name);
        else for (const source of asset.sources || []) remember(files, source, name);
        for (const referenceUrl of asset.source_reference_urls || []) remember(files, referenceUrl, name);
      }

      const withoutProtocol = (url) => url.split('://').slice(1).join('://') || url;
      const groupedPages = new Map();
      for (const entry of pages.values()) {
        const host = hostOf(entry.url);
        if (!groupedPages.has(host)) groupedPages.set(host, []);
        let label = withoutProtocol(entry.url);
        while (label.endsWith('/')) label = label.slice(0, -1);
        groupedPages.get(host).push({
          url: entry.url,
          label,
          meta: entry.names.size ? Array.from(entry.names).slice(0, 8).join(', ') + (entry.names.size > 8 ? '…' : '') : ''
        });
      }
      const groupedFiles = new Map();
      for (const entry of files.values()) {
        const host = hostOf(entry.url);
        if (!groupedFiles.has(host)) groupedFiles.set(host, []);
        groupedFiles.get(host).push({
          url: entry.url,
          label: entry.url.split('?')[0].split('/').pop() || host,
          meta: entry.names.size ? Array.from(entry.names).slice(0, 6).join(', ') : ''
        });
      }

      const fragment = document.createDocumentFragment();
      fragment.appendChild(section('Справочные материалы и базы данных', Array.from(information.values()).sort((a,b) => a.label.localeCompare(b.label, 'ru'))));
      const makeGroupedSection = (title, groups) => {
        const box = document.createElement('section');
        box.className = 'sources-section';
        const heading = document.createElement('h3');
        heading.textContent = title;
        box.appendChild(heading);
        for (const [host, entries] of Array.from(groups.entries()).sort((a,b) => a[0].localeCompare(b[0]))) {
          const sub = document.createElement('div');
          sub.className = 'source-host-group';
          const subTitle = document.createElement('strong');
          subTitle.textContent = host + ' · ' + entries.length;
          sub.appendChild(subTitle);
          const list = document.createElement('ul');
          entries.sort((a,b) => a.label.localeCompare(b.label));
          for (const entry of entries) addLink(list, entry.url, entry.label, entry.meta);
          sub.appendChild(list);
          box.appendChild(sub);
        }
        return box;
      };
      fragment.appendChild(makeGroupedSection('Страницы источников изображений', groupedPages));
      fragment.appendChild(makeGroupedSection('Прямые ссылки на исходные изображения', groupedFiles));
      root.replaceChildren(fragment);
      countNode.textContent = '(' + (information.size + pages.size + files.size) + ' ссылок)';
      state = 'loaded';
    } catch (error) {
      root.replaceChildren();
      const message = document.createElement('p');
      message.className = 'sources-loading';
      message.textContent = 'Не удалось загрузить список источников. Попробуй открыть раздел ещё раз.';
      root.appendChild(message);
      countNode.textContent = '(реестр недоступен)';
      state = 'idle';
    }
  };
  details.addEventListener('toggle', () => { if (details.open) run(); });
})();