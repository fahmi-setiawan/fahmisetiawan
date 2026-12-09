(() => {
  'use strict';
  const STORAGE_KEYS = ['liquid_glass_bio_data_v1', 'liquid_glass_bio_permanent_v1'];
  const readSettings = () => {
    for (const key of STORAGE_KEYS) {
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          const data = JSON.parse(raw);
          if (data && data.background) return data;
        }
      } catch (error) { console.warn('Pengaturan background tidak dapat dibaca:', error); }
    }
    return null;
  };
  const apply = () => {
    const data = readSettings();
    if (!data) return;
    const background = data.background || {};
    const appearance = data.appearance || {};
    const root = document.documentElement;
    if (appearance.glassBlur != null) root.style.setProperty('--glass-blur', `${appearance.glassBlur}px`);
    if (appearance.glassAlpha != null) root.style.setProperty('--glass-alpha', (appearance.glassAlpha / 100).toFixed(2));
    if (appearance.fontScale != null) root.style.setProperty('--font-scale', (appearance.fontScale / 100).toFixed(2));
    if (appearance.accentColor) root.style.setProperty('--accent-color', appearance.accentColor);
    if (appearance.textColor) root.style.setProperty('--text-color', appearance.textColor);
    root.style.setProperty('--bg-fit', background.fit || 'cover');
    root.style.setProperty('--bg-pos', background.position || 'center center');
    const stage = document.getElementById('bgStage');
    const image = document.getElementById('bgImage');
    const video = document.getElementById('bgVideo');
    const overlay = document.getElementById('bgOverlay');
    if (!stage || !image || !video) return;
    if (overlay) overlay.style.background = `rgba(8,14,28,${((background.overlay ?? 28) / 100).toFixed(2)})`;
    image.classList.remove('active');
    video.classList.remove('active');
    video.pause();
    video.removeAttribute('src');
    if (background.type === 'image' && background.src) {
      image.src = background.src;
      image.classList.add('active');
    } else if (background.type === 'video' && background.src) {
      video.src = background.src;
      video.classList.add('active');
      video.play().catch(() => {});
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  else apply();
  window.addEventListener('storage', event => {
    if (STORAGE_KEYS.includes(event.key)) apply();
  });
})();
