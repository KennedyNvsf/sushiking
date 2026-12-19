/**
 * Runs in <head> before the first paint (inline, allowed by the static CSP's 'unsafe-inline'):
 * decides the Home load sequence so CSS can play it from frame one, without waiting for React.
 *
 * - html[data-intro="full"]: first Home visit this session. The background fades in, the emblem
 *   draws and lands in the header logo, the navbar comes in, then the hero copy.
 * - html[data-intro="short"]: later visits. Background, navbar, copy; no emblem.
 * - Not set: other pages, reduced motion, or no JavaScript. Nothing waits.
 * - Any scroll, key or tap sets html[data-intro-skipped]: everything jumps to its final state.
 */
export const INTRO_SCRIPT = `(function () {
  try {
    var d = document.documentElement;
    if (location.pathname !== '/' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var seen = sessionStorage.getItem('sk-intro');
    sessionStorage.setItem('sk-intro', '1');
    d.setAttribute('data-intro', seen ? 'short' : 'full');
    var skip = function () { d.setAttribute('data-intro-skipped', ''); };
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (e) {
      addEventListener(e, skip, { once: true, passive: true });
    });
    setTimeout(function () {
      ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (e) {
        removeEventListener(e, skip);
      });
    }, 4000);
  } catch (e) {}
})();`
