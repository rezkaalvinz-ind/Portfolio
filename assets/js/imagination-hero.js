/* Imagination hero — drifting capsules with GSAP-style scroll parallax. */
(function () {
  'use strict';

  var section = document.querySelector('[data-imagination]');
  if (!section) return;

  var field = section.querySelector('[data-imagination-particles]');
  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* x / y are percentages of the stage; size is the glyph's font-size in
     px at desktop scale. speed is the scroll multiplier, like data-speed
     on gsap.com. */
  var PILLS = [
    { x: 9.5,  y: 15,   size: 64, rot: -8,  speed: 0.9 },
    { x: 52,   y: 12,   size: 44, rot: 6,   speed: 1.2 },
    { x: 94,   y: 27,   size: 78, rot: -5,  speed: 0.7 },
    { x: 20,   y: 76,   size: 68, rot: 5,   speed: 1.0 },
    { x: 27,   y: 90,   size: 46, rot: -10, speed: 1.5 },
    { x: 51,   y: 88,   size: 50, rot: 8,   speed: 0.9 },
    { x: 85,   y: 74,   size: 58, rot: -4,  speed: 1.1 },
    { x: 18,   y: 27,   size: 34, rot: 6,   speed: 1.4, kind: 'outline' },
    { x: 43,   y: 72,   size: 28, rot: -12, speed: 1.9, kind: 'outline' },
    { x: 17,   y: 98,   size: 36, rot: -4,  speed: 1.2, kind: 'outline', sm: true },
    { x: 7,    y: 45,   size: 38, rot: 10,  speed: 1.6, kind: 'outline', sm: true },
    { x: 88,   y: 58,   size: 30, rot: -12, speed: 1.7, kind: 'outline', sm: true },
    { x: 28,   y: 11.5, size: 20, rot: 0,   speed: 1.8, kind: 'dim' },
    { x: 34,   y: 20,   size: 18, rot: 0,   speed: 2.2, kind: 'dim', sm: true },
    { x: 63,   y: 12,   size: 16, rot: 0,   speed: 2.0, kind: 'dim' },
    { x: 68,   y: 64,   size: 22, rot: 0,   speed: 1.8, kind: 'dim' },
    { x: 12,   y: 33,   size: 20, rot: 0,   speed: 2.1, kind: 'dim', sm: true },
    { x: 88,   y: 44,   size: 18, rot: 0,   speed: 2.3, kind: 'dim' },
    { x: 44,   y: 7,    size: 26, rot: 0,   speed: 1.7, kind: 'dim' },
    { x: 70,   y: 18,   size: 36, rot: 8,   speed: 1.3, kind: 'outline' },
    { x: 97,   y: 46,   size: 44, rot: 9,   speed: 0.8 },
    { x: 3,    y: 62,   size: 34, rot: -6,  speed: 1.5, kind: 'outline', sm: true },
    { x: 10,   y: 86,   size: 52, rot: -6,  speed: 1.0, sm: true },
    { x: 39,   y: 96,   size: 26, rot: 0,   speed: 1.9, kind: 'dim', sm: true },
    { x: 62,   y: 84,   size: 40, rot: 10,  speed: 1.2, kind: 'outline', sm: true },
    { x: 78,   y: 92,   size: 30, rot: 0,   speed: 1.6, kind: 'dim', sm: true },
    { x: 90,   y: 90,   size: 48, rot: 12,  speed: 0.9 },
    { x: 47,   y: 27,   size: 22, rot: 0,   speed: 2.0, kind: 'dim', sm: true },
    { x: 4,    y: 8,    size: 28, rot: -9,  speed: 1.8, kind: 'outline', sm: true },
    { x: 66,   y: 72,   size: 26, rot: 0,   speed: 1.9, kind: 'dim', sm: true },
    { x: 82,   y: 20,   size: 30, rot: -7,  speed: 1.4, kind: 'outline', sm: true },
    { x: 97,   y: 78,   size: 24, rot: 0,   speed: 2.1, kind: 'dim', sm: true },
    { x: 36,   y: 76,   size: 50, rot: -14, speed: 1.1 },
    { x: 89,   y: 33,   size: 34, rot: 6,   speed: 1.3, kind: 'outline', sm: true }
  ];

  var frag = document.createDocumentFragment();
  PILLS.forEach(function (pill) {
    var el = document.createElement('span');
    el.className = 'imagination__particle';
    if (pill.kind) el.classList.add('is-' + pill.kind);
    if (pill.sm) el.classList.add('is-hide-sm');
    el.style.left = pill.x + '%';
    el.style.top = pill.y + '%';
    el.style.setProperty('--size', pill.size);
    el.style.setProperty('--rot', pill.rot + 'deg');
    var core = document.createElement('i');
    core.className = 'imagination__core';
    core.textContent = '</>';
    el.appendChild(core);
    pill.el = el;
    pill.core = core;
    frag.appendChild(el);
  });
  field.appendChild(frag);

  /* Without motion, the capsules still dress the stage — they just hold still. */
  if (!gsap || !ScrollTrigger || reduced) {
    section.classList.add('is-static');
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  section.classList.add('is-live');

  var lines = section.querySelectorAll('[data-imagination-line]');
  var lede = section.querySelector('[data-imagination-lede]');
  var cores = PILLS.map(function (pill) { return pill.core; });

  var intro = gsap.timeline({
    scrollTrigger: { trigger: section, start: 'top 72%', once: true }
  });

  intro.fromTo(lines, {
    yPercent: 115,
    autoAlpha: 0
  }, {
    yPercent: 0,
    autoAlpha: 1,
    duration: 1.05,
    ease: 'power4.out',
    stagger: 0.1
  }, 0);
  intro.fromTo(lede, {
    y: 26,
    autoAlpha: 0
  }, {
    y: 0,
    autoAlpha: 1,
    duration: 0.8,
    ease: 'power3.out'
  }, 0.38);
  intro.from(cores, {
    autoAlpha: 0,
    scale: 0.3,
    duration: 0.9,
    ease: 'back.out(1.6)',
    stagger: { each: 0.035, from: 'random' }
  }, 0.12);

  /* hold the hero in place so the field can travel past it */
  ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: '+=250%',
    pin: section,
    anticipatePin: 1,
    invalidateOnRefresh: true
  });

  PILLS.forEach(function (pill, index) {
    gsap.set(pill.el, { xPercent: -50, yPercent: -50 });
    gsap.set(pill.core, { rotation: pill.rot });

    /* a slow float so the field keeps breathing between scrolls */
    gsap.to(pill.core, {
      x: (index % 2 ? 1 : -1) * (5 + (index % 3) * 3),
      y: (index % 3 ? 1 : -1) * (8 + (index % 4) * 4),
      rotation: pill.rot + (index % 2 ? 9 : -9),
      duration: 3.2 + (index % 5) * 0.45,
      delay: (index % 7) * 0.18,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut'
    });

  });

  /* one scrubbed driver for the whole field: while the hero stays pinned the
     glyphs climb and recycle from the bottom, so the pin never runs empty */
  var drift = { p: 0 };
  gsap.to(drift, {
    p: 1,
    ease: 'none',
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: '+=250%',
      scrub: 1.15,
      invalidateOnRefresh: true
    },
    onUpdate: function () {
      var h = section.offsetHeight;
      if (!h) return;
      var rise = drift.p * window.innerHeight * 3.2;
      PILLS.forEach(function (pill) {
        var base = (pill.y / 100) * h;
        var wrap = pill.size * 1.2;
        var cycle = h + wrap * 2;
        var pos = base - rise;
        pos = ((pos + wrap) % cycle + cycle) % cycle - wrap;
        gsap.set(pill.el, { y: pos - base });
      });
    }
  });
})();
