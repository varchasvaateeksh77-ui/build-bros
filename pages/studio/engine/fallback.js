/* The HTML starts in its usable, non-WebGL state. Enhance when the renderer can start. */
(() => {
  'use strict';
  const root = document.documentElement;
  const loader = document.querySelector('.js-loader');
  const entry = loader && loader.querySelector('.js-enter-btn');
  if (!entry || new URLSearchParams(location.search).get('lite') === '1' ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  } catch (_) { return; }

  let entryTimer;
  const showContent = () => {
    root.classList.add('bb-no-gl','bb-entered');
    clearTimeout(guard);
    clearTimeout(entryTimer);
  };
  const visible = el => {
    const cs = getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden' &&
      Number(cs.opacity) > 0.05 && !!el.getClientRects().length;
  };
  root.classList.remove('bb-no-gl');
  const guard = setTimeout(() => {
    if (!visible(loader)) root.classList.add('bb-native-entered');
    else if (!visible(entry) || !entry.style.opacity) showContent();
  }, 14000);
  addEventListener('error', event => {
    if (event.target?.matches?.('#manifest-js,#vendor-js,#theme-js') ||
      /webgl|three\.webglrenderer/i.test(event.message || '') ||
      /\/engine\/(theme|vendor|manifest)\.js(?:$|\?)/.test(event.filename || '')) showContent();
  }, true);
  document.addEventListener('webglcontextlost', showContent, true);
  new MutationObserver((_, obs) => {
    if (root.classList.contains('bb-no-gl') || !visible(loader)) {
      if (!root.classList.contains('bb-no-gl')) root.classList.add('bb-native-entered');
      clearTimeout(guard);
      clearTimeout(entryTimer);
      obs.disconnect();
    }
  }).observe(loader, { attributes: true, attributeFilter: ['style'] });
  loader.addEventListener('click', event => {
    if (!event.target.closest('.js-enter-btn,.js-enter-no-audio-btn') || entryTimer) return;
    // Do not race the startup timer against the fade after the viewer taps Enter.
    clearTimeout(guard);
    entryTimer = setTimeout(() => { if (visible(loader)) showContent(); }, 7000);
  }, true);
})();
