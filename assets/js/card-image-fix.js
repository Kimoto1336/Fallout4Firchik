/* Keep catalog artwork inside the visual frame so image and fallback share one layout. */
(() => {
  'use strict';
  window.cardTemplate = (type, item) => {
    const category = categoryLabel(type, item);
    const code = item.idLabel || 'ID уточняется';
    const title = window.displayName(type, item);
    return `
      <a class="item-card" href="#${type}/${encodeURIComponent(item.id)}" aria-label="Открыть ${escapeHtml(title)}">
        <div class="item-art" data-image-name="${escapeHtml(item.name)}" data-image-alt="${escapeHtml(title)}" data-image-type="${type}">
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
})();
