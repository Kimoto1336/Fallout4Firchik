/* Localized display names and reusable image manifests. */
(() => {
  'use strict';
  const names = window.F4_LOCALIZATION;
  const translateName = (type, item) => {
    const name = typeof item === 'string' ? item : item?.name || '';
    return names[type]?.[name] || name;
  };
  const translateDlc = (value) => names.dlc[value] || value || 'Основная игра';
  const translateDlcItem = item => translateDlc(item.contentType || item.dlcName || (item.dlc ? 'DLC' : 'BASE GAME'));
  window.F4_TRANSLATE_NAME = translateName;
  window.F4_TRANSLATE_DLC = translateDlc;
  window.F4_TRANSLATE_DLC_ITEM = translateDlcItem;
  window.displayName = translateName;
  window.dlcLabel = translateDlcItem;

  const requests = new Map();
  const entries = new Map();
  window.F4_LOAD_IMAGE_MANIFEST = (type) => {
    const section = ['weapons', 'armor', 'ammo'].includes(type) && window.F4_SITE_VERSION !== 'dev' ? type : 'all';
    if (requests.has('all')) return requests.get('all');
    if (!requests.has(section)) {
      const path = section === 'all' ? './data/image-sources.json' : './data/art-' + section + '.json';
      const promise = Promise.all([window.F4_FETCH_JSON(path), window.F4_SITE_VERSION === 'dev' ? window.F4_FETCH_JSON('./data/art-overrides.json') : null]).then(([data, overrides]) => {
        if (!Array.isArray(data.assets)) throw new Error('Некорректный реестр изображений.');
        if (overrides) {
          const replacements = new Map(overrides.assets.map(row => [row.type + ':' + row.name, row]));
          data.assets = data.assets.map(row => ({...row, ...replacements.get(row.type + ':' + row.name)}));
        }
        for (const row of data.assets) entries.set(row.type + ':' + row.name, row);
        return data;
      }).catch(error => { requests.delete(section); throw error; });
      requests.set(section, promise);
    }
    return requests.get(section);
  };
  window.F4_GET_STATIC_IMAGE = (type, name) => {
    const row = entries.get(type + ':' + name);
    if (!row || !row.local) return null;
    const local = row.local;
    const reference = row.reference_image_url;
    const external = row.display_image_url;
    const fallback = row.local_hide ? null : local;
    return { url: external || fallback, candidates: [external, fallback].filter(Boolean),
      detailCandidates: [...new Set([row.display_detail_url, external, fallback].filter(Boolean))],
      localUrl: local, localPageUrl: row.source_page || '',
      localBounds: row.local_focus || row.local_bounds || null, displayBounds: row.display_focus || row.display_bounds || null, detailBounds: row.display_detail_bounds || null, detailUrl: row.display_detail_url || '',
      sourceReferencePage: row.source_reference_pages?.[0] || '', localKind: row.local_kind || '', localNote: row.local_note || '',
      pageUrl: row.display_source_page || row.source_page || '',
      displayKind: row.display_kind || '', displayCredit: row.display_credit || '', displayNote: row.display_note || '',
      referenceUrl: reference || '', referencePage: row.reference_source_page || '',
      referenceCreator: row.reference_creator || '', referenceLicense: row.reference_license || '',
      referenceNote: row.reference_note || '', isSchematic: local.endsWith('.svg') };
  };
})();
