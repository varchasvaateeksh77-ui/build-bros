/* Build Bros — enter fullscreen without changing the scene's Enter behavior. */
(() => {
  const root = document.documentElement;
  const entrySelector = '.js-enter-btn, .js-enter-no-audio-btn, .bb-fallback-enter';
  const fullscreenElement = () => document.fullscreenElement || document.webkitFullscreenElement;

  const exit = document.createElement('button');
  exit.type = 'button';
  exit.className = 'bb-exit-fullscreen';
  exit.textContent = 'Exit fullscreen';
  exit.hidden = true;
  document.body.append(exit);

  function syncExitButton() {
    exit.hidden = !fullscreenElement();
  }
  document.addEventListener('fullscreenchange', syncExitButton);
  document.addEventListener('webkitfullscreenchange', syncExitButton);

  exit.addEventListener('click', () => {
    const leave = document.exitFullscreen || document.webkitExitFullscreen;
    if (!fullscreenElement() || !leave) return;
    try { leave.call(document)?.catch(() => {}); } catch { /* Native exit still works. */ }
  });

  // Bubble on window, after the studio's existing loader/audio listeners.
  // Keep the request inside the trusted gesture, without waiting or blocking entry.
  window.addEventListener('click', (event) => {
    if (!event.isTrusted || fullscreenElement()) return;
    if (!(event.target instanceof Element) || !event.target.closest(entrySelector)) return;
    if (navigator.standalone === true || matchMedia('(display-mode: standalone)').matches) return;

    const request = typeof root.requestFullscreen === 'function' && document.fullscreenEnabled !== false
      ? root.requestFullscreen
      : typeof root.webkitRequestFullscreen === 'function' && document.webkitFullscreenEnabled !== false
        ? root.webkitRequestFullscreen
        : null;
    if (!request) return;
    try { request.call(root)?.catch(() => {}); } catch { /* Enter is unchanged if denied. */ }
  });

  syncExitButton();
})();
