/* Accessible whole-interface scaling; the chosen zoom is remembered on this device. */
(() => {
  'use strict';
  const root = document.documentElement;
  const down = document.getElementById('ui-scale-down');
  const up = document.getElementById('ui-scale-up');
  const value = document.getElementById('ui-scale-value');
  if (!down || !up || !value) return;

  const KEY = 'fallout4firchik-ui-scale-v1';
  const MIN = 0.90;
  const MAX = 1.30;
  const STEP = 0.05;
  const DEFAULT = 1.05;
  let scale = DEFAULT;

  try {
    const saved = Number(window.localStorage.getItem(KEY));
    if (Number.isFinite(saved) && saved >= MIN && saved <= MAX) scale = Math.round(saved / STEP) * STEP;
  } catch (error) {
    // Private browsing or storage restrictions: keep the in-memory control functional.
  }

  const apply = () => {
    scale = Math.min(MAX, Math.max(MIN, Math.round(scale / STEP) * STEP));
    root.style.setProperty('--ui-scale', scale.toFixed(2));
    value.textContent = Math.round(scale * 100) + '%';
    down.disabled = scale <= MIN;
    up.disabled = scale >= MAX;
    down.setAttribute('aria-label', scale <= MIN ? 'Достигнут минимальный масштаб' : 'Уменьшить интерфейс и текст');
    up.setAttribute('aria-label', scale >= MAX ? 'Достигнут максимальный масштаб' : 'Увеличить интерфейс и текст');
    try { window.localStorage.setItem(KEY, scale.toFixed(2)); } catch (error) {}
  };

  down.addEventListener('click', () => { scale -= STEP; apply(); });
  up.addEventListener('click', () => { scale += STEP; apply(); });
  apply();
})();
