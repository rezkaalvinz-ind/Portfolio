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
    { x: 88,   y: 44,   size: 18, rot: 0,   speed: 2.3, kind: 'dim' }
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

    /* the field sinks as the hero scrolls away: nearer (larger) glyphs drop
       further, shrink a little and fade into the dark, like going under */
    var depth = (pill.size - 16) / 62;          // 0 = farthest, 1 = nearest
    gsap.fromTo(pill.el, { y: -(8 + depth * 22), scale: 1, opacity: 1 }, {
      y: 96 + depth * 300,
      scale: 0.86 - depth * 0.08,
      opacity: 0.08,
      ease: 'power1.in',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: 'bottom top',
        scrub: 1.1 + (index % 3) * 0.18
      }
    });
  });
})();
