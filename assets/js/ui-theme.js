/* Apply the saved palette before the first paint. Keep controls working without storage. */
(() => {
  'use strict';
  const key = 'fallout4firchik-theme-v1';
  const root = document.documentElement;
  let theme = 'light';
  try {
    if (localStorage.getItem(key) === 'dark') theme = 'dark';
  } catch (_) {}

  const apply = () => {
    root.dataset.theme = theme;
    const dark = theme === 'dark';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#173a70' : '#215bd1');
    const button = document.getElementById('theme-toggle');
    if (!button) return;
    const action = dark ? 'Включить светлую тему' : 'Включить тёмную тему';
    button.setAttribute('aria-label', action);
    button.title = action;
    button.querySelector('.theme-toggle-label').textContent = dark ? 'Светлая тема' : 'Тёмная тема';
  };
  root.dataset.theme = theme;
  document.addEventListener('DOMContentLoaded', () => {
    apply();
    document.getElementById('theme-toggle')?.addEventListener('click', () => {
      theme = theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(key, theme); } catch (_) {}
      apply();
    });
    window.addEventListener('storage', event => {
      if (event.key === key || event.key === null) {
        theme = event.newValue === 'dark' ? 'dark' : 'light';
        apply();
      }
    });
  });
})();
