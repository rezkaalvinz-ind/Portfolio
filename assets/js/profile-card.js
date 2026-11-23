/* Profile card — vanilla port of the React Bits ProfileCard.
   Writes the same custom properties as the React original: pointer light
   position, tilt rotation, photo parallax and the holo/glare intensity.
   Skipped for reduced-motion users and coarse pointers, matching
   enableTilt / enableMobileTilt={false} in the React component. */

(function () {
  var card = document.querySelector('[data-profile-card]');
  if (!card) return;

  function readNumber(name) {
    var value = parseFloat(card.getAttribute(name));
    return isNaN(value) ? null : value;
  }

  var tilt = readNumber('data-tilt');
  var parallax = readNumber('data-parallax');
  var glare = readNumber('data-glare');
  var holo = readNumber('data-holo');

  if (tilt === null) tilt = 12;
  if (parallax === null) parallax = 8;
  if (glare !== null) card.style.setProperty('--pc-glare', glare);
  if (holo !== null) card.style.setProperty('--pc-holo', holo);

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

  function show() {
    card.classList.add('is-in');
  }

  /* rAF gives a clean fade-in; the timeout keeps the card visible when the
     frame loop never runs (background tab, print, embedded previews). */
  window.requestAnimationFrame(show);
  window.setTimeout(show, 600);

  if (reduce || coarse) return;

  var state = { x: 0, y: 0, tx: 0, ty: 0, light: 0, target: 0, frame: 0 };

  function write() {
    var width = card.clientWidth || 1;
    var height = card.clientHeight || 1;
    var px = (state.x + 1) / 2;
    var py = (state.y + 1) / 2;
    var reach = Math.min(1, Math.hypot(state.x, state.y));
    var style = card.style;

    style.setProperty('--pc-light-x', (px * width).toFixed(1) + 'px');
    style.setProperty('--pc-light-y', (py * height).toFixed(1) + 'px');
    style.setProperty('--pc-pointer-x', (px * 100).toFixed(2) + '%');
    style.setProperty('--pc-pointer-y', (py * 100).toFixed(2) + '%');
    style.setProperty('--pc-band-x', (50 + state.x * 15).toFixed(2) + '%');
    style.setProperty('--pc-band-y', (50 + state.y * 15).toFixed(2) + '%');
    style.setProperty('--pc-rotate-x', (state.y * tilt).toFixed(3) + 'deg');
    style.setProperty('--pc-rotate-y', (-state.x * tilt).toFixed(3) + 'deg');
    style.setProperty('--pc-shift-x', (state.x * parallax).toFixed(2) + 'px');
    style.setProperty('--pc-shift-y', (state.y * parallax).toFixed(2) + 'px');
    style.setProperty('--pc-reach', reach.toFixed(4));
    style.setProperty('--pc-tilt', (reach * state.light).toFixed(4));
    style.setProperty('--pc-active', state.light.toFixed(4));
  }

  function frame() {
    state.frame = 0;

    state.x += (state.tx - state.x) * 0.14;
    state.y += (state.ty - state.y) * 0.14;
    state.light += (state.target - state.light) * (state.target > state.light ? 0.22 : 0.1);

    if (Math.abs(state.tx - state.x) < 0.001) state.x = state.tx;
    if (Math.abs(state.ty - state.y) < 0.001) state.y = state.ty;
    if (Math.abs(state.target - state.light) < 0.002) state.light = state.target;

    write();

    if (state.x !== state.tx || state.y !== state.ty || state.light !== state.target) {
      state.frame = window.requestAnimationFrame(frame);
    }
  }

  function wake() {
    if (!state.frame) state.frame = window.requestAnimationFrame(frame);
  }

  function clamp(value) {
    return Math.max(-1, Math.min(1, value));
  }

  card.addEventListener('pointerenter', function () {
    state.target = 1;
    wake();
  });

  card.addEventListener('pointermove', function (event) {
    var rect = card.getBoundingClientRect();
    state.tx = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1);
    state.ty = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1);
    state.target = 1;
    wake();
  });

  card.addEventListener('pointerleave', function () {
    state.tx = 0;
    state.ty = 0;
    state.target = 0;
    wake();
  });

  write();
})();
