/* Each locale has its own static entry point; no translation API in the browser. */
(() => {
  'use strict';
  const key = 'fallout4firchik-language-v1';
  const current = document.documentElement.lang === 'en' ? 'en' : 'ru';
  const url = new URL(location.href);
  const explicit = url.searchParams.get('lang');
  let chosen = current;
  try {
    const saved = localStorage.getItem(key);
    if (saved === 'en' || saved === 'ru') chosen = saved;
  } catch (_) {}
  // Deep links to the English entry point are always English.
  if (current === 'en') chosen = 'en';
  if (explicit === 'ru' || explicit === 'en') chosen = explicit;
  function navigate(lang) {
    const target = new URL(lang === 'en' ? './index.en.html' : './index.html', location.href);
    target.search = location.search;
    target.searchParams.set('lang', lang);
    target.hash = location.hash;
    try { localStorage.setItem(key, lang); } catch (_) {}
    location.replace(target.href);
  }
  if (chosen !== current) { navigate(chosen); return; }
  try { localStorage.setItem(key, current); } catch (_) {}
  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('language-toggle')?.addEventListener('click', () => navigate(current === 'en' ? 'ru' : 'en'));
  });
})();
