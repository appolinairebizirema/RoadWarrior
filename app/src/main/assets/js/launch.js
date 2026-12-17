// Render the local cover before constructing WebGL. A second visit from
// Settings shows the same artwork without a timer or a second game instance.
window.AppoIntro = (function () {
  'use strict';
  const cover = document.getElementById('intro');
  const close = document.getElementById('intro-back');
  const game = document.getElementById('app');
  const native = window.RushIntro;
  if (native) {
    // Android already shows the portrait. Keep the web copy for Settings.
    cover.hidden = true;
    game.removeAttribute('inert');
    game.removeAttribute('aria-hidden');
  }
  let ready = false, timer, previousFocus;
  const nextPaint = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const art = cover.querySelector('.art');
  function useIllustration() {
    art.removeEventListener('error', useIllustration);
    art.src = 'cover.svg';
  }
  if (art.complete && !art.naturalWidth) useIllustration();
  else art.addEventListener('error', useIllustration, { once: true });
  const images = Array.from(cover.querySelectorAll('img'), img => {
    if (img.complete) return;
    return new Promise(resolve => {
      img.addEventListener('load', resolve, { once: true });
      img.addEventListener('error', resolve, { once: true });
    });
  });
  const painted = native ? Promise.resolve() : Promise.all(images).then(nextPaint);
  function hide() {
    if (!ready || cover.hidden) return false;
    clearTimeout(timer);
    cover.hidden = true;
    game.removeAttribute('inert');
    game.removeAttribute('aria-hidden');
    if (previousFocus && previousFocus.isConnected) previousFocus.focus();
    previousFocus = null;
    return true;
  }
  function show(label) {
    previousFocus = document.activeElement;
    close.setAttribute('aria-label', label);
    close.hidden = false;
    cover.hidden = false;
    game.setAttribute('inert', '');
    game.setAttribute('aria-hidden', 'true');
    close.focus();
  }
  cover.addEventListener('click', hide);
  window.addEventListener('keydown', e => {
    if (cover.hidden) return;
    e.stopImmediatePropagation();
    if (['Escape', 'Enter', ' '].includes(e.key)) {
      e.preventDefault();
      hide();
    }
  }, true);
  async function finish() {
    const first = await painted;
    await nextPaint();
    ready = true;
    if (native) { native.menuReady(); return; }
    const returning = document.referrer.endsWith('/classic.html');
    timer = setTimeout(hide, returning ? 0 : Math.max(0, first + 3200 - performance.now()));
  }
  return { painted, finish, show, hide };
})();
