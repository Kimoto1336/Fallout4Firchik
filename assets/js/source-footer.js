/* Build the expandable source register from the catalog and artwork manifest. */
(() => {
  'use strict';

  const root = document.getElementById('sources-list');
  const countNode = document.getElementById('source-count');
  if (!root || !countNode) return;

  const validUrl = (value) => {
    if (typeof value !== 'string' || !value.trim()) return '';
    try {
      const url = new URL(value, window.location.href);
      return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
    } catch (_) {
      return '';
    }
  };

  const hostOf = (value) => {
    try { return new URL(value).hostname.replace(/^www\./, ''); }
    catch (_) { return 'внешний источник'; }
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

  const run = async () => {
    try {
      const [dbResponse, manifestResponse] = await Promise.all([
        fetch('./data/db.json', { cache: 'no-store' }),
        fetch('./data/image-sources.json', { cache: 'no-store' })
      ]);
      if (!dbResponse.ok || !manifestResponse.ok) throw new Error('Не удалось загрузить реестр');
      const [db, manifest] = await Promise.all([dbResponse.json(), manifestResponse.json()]);

      const information = new Map();
      for (const source of [...(db.sources || []), ...((db.meta && db.meta.officialDlc) || [])]) {
        const url = validUrl(source.url);
        if (!url) continue;
        information.set(url, {
          url,
          label: source.label || source.name || hostOf(url),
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

      const groupedPages = new Map();
      for (const entry of pages.values()) {
        const host = hostOf(entry.url);
        if (!groupedPages.has(host)) groupedPages.set(host, []);
        groupedPages.get(host).push({
          url: entry.url,
          label: entry.url.replace(/^https?:\/\//, '').replace(/\/$/, ''),
          meta: entry.names.size ? Array.from(entry.names).slice(0, 8).join(', ') + (entry.names.size > 8 ? '…' : '') : ''
        });
      }

      const groupedFiles = new Map();
      for (const entry of files.values()) {
        const host = hostOf(entry.url);
        if (!groupedFiles.has(host)) groupedFiles.set(host, []);
        groupedFiles.get(host).push({
          url: entry.url,
          label: entry.url.replace(/^https?:\/\//, '').split('?')[0].split('/').pop() || host,
          meta: entry.names.size ? Array.from(entry.names).slice(0, 6).join(', ') : ''
        });
      }

      const fragment = document.createDocumentFragment();
      fragment.appendChild(section('Справочные материалы и базы данных', Array.from(information.values()).sort((a,b) => a.label.localeCompare(b.label, 'ru'))));

      const pageSection = document.createElement('section');
      pageSection.className = 'sources-section';
      const pageHeading = document.createElement('h3');
      pageHeading.textContent = 'Страницы источников изображений';
      pageSection.appendChild(pageHeading);
      for (const [host, entries] of Array.from(groupedPages.entries()).sort((a,b) => a[0].localeCompare(b[0]))) {
        const sub = document.createElement('div');
        sub.className = 'source-host-group';
        const subTitle = document.createElement('strong');
        subTitle.textContent = host + ' · ' + entries.length;
        sub.appendChild(subTitle);
        const list = document.createElement('ul');
        entries.sort((a,b) => a.label.localeCompare(b.label));
        for (const entry of entries) addLink(list, entry.url, entry.label, entry.meta);
        sub.appendChild(list);
        pageSection.appendChild(sub);
      }
      fragment.appendChild(pageSection);

      const fileSection = document.createElement('section');
      fileSection.className = 'sources-section';
      const fileHeading = document.createElement('h3');
      fileHeading.textContent = 'Прямые ссылки на исходные изображения';
      fileSection.appendChild(fileHeading);
      for (const [host, entries] of Array.from(groupedFiles.entries()).sort((a,b) => a[0].localeCompare(b[0]))) {
        const sub = document.createElement('div');
        sub.className = 'source-host-group';
        const subTitle = document.createElement('strong');
        subTitle.textContent = host + ' · ' + entries.length;
        sub.appendChild(subTitle);
        const list = document.createElement('ul');
        entries.sort((a,b) => a.label.localeCompare(b.label));
        for (const entry of entries) addLink(list, entry.url, entry.label, entry.meta);
        sub.appendChild(list);
        fileSection.appendChild(sub);
      }
      fragment.appendChild(fileSection);

      root.replaceChildren(fragment);
      const uniqueCount = information.size + pages.size + files.size;
      countNode.textContent = '(' + uniqueCount + ' ссылок)';
    } catch (error) {
      root.replaceChildren();
      const message = document.createElement('p');
      message.className = 'sources-loading';
      message.textContent = 'Не удалось загрузить список источников. Все записи находятся в data/db.json и data/image-sources.json.';
      root.appendChild(message);
      countNode.textContent = '(реестр недоступен)';
    }
  };

  run();
})();
