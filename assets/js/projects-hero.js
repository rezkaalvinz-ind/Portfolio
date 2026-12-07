/* Projects hero — deterministic entrance mapped to the recorded GSAP homepage beats. */
(function () {
  'use strict';

  var doc = document.documentElement;
  var hero = document.querySelector('[data-hero]');
  if (!hero) return;

  var art = window.HERO_ART || {};
  Array.prototype.forEach.call(hero.querySelectorAll('[data-flair]'), function (el) {
    var key = el.getAttribute('data-flair');
    if (art[key]) el.innerHTML = art[key];
  });
  Array.prototype.forEach.call(hero.querySelectorAll('[data-hero-brace]'), function (el) {
    if (art.brace) el.innerHTML = art.brace;
  });

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!window.gsap || reduced) {
    doc.classList.remove('js');
    return;
  }

  var gsap = window.gsap;
  function q(selector) { return hero.querySelector(selector); }
  function glyph(selector) {
    var letter = q(selector);
    return letter ? letter.querySelector('.hero-glyph') : null;
  }
  function clip(selector) {
    var letter = q(selector);
    return letter ? letter.querySelector('.hero-letter__clip') : null;
  }

  var windmill = q('.hero-flair--windmill');
  var circles = q('.hero-flair--circles');
  var star = q('.hero-flair--star');
  var bolt = q('.hero-flair--bolt');
  var worm = q('.hero-flair--worm');
  var boltPath = bolt && bolt.querySelector('#hero-bolt-path');
  var boltMask = bolt && bolt.querySelector('#hero-bolt-rect');
  var braces = hero.querySelectorAll('.hero-stage__brace');
  var label = q('.hero-stage__label');
  var tl;

  function enter(selector, fromVars, at, duration, ease) {
    var el = glyph(selector);
    if (!el) return;
    var start = Object.assign({ autoAlpha: 0 }, fromVars || {});
    var end = {
      autoAlpha: 1,
      xPercent: 0,
      yPercent: 0,
      rotation: 0,
      rotationX: 0,
      rotationY: 0,
      scale: 1,
      duration: duration || 0.6,
      ease: ease || 'power2.out'
    };
    tl.fromTo(el, start, end, at);
  }

  try {
    tl = gsap.timeline({ defaults: { ease: 'power2.out', duration: 0.6 } });

    /* First line: start immediately, then let each glyph land on its own beat. */
    enter('.welcome-1', { yPercent: 100 }, 0, 0.6);
    var firstClip = clip('.welcome-1');
    if (firstClip) {
      tl.from(firstClip, {
        rotationX: -180, transformOrigin: '50% 100%', duration: 1, ease: 'back.out(1.7)'
      }, 0.2);
    }
    enter('.welcome-2', { yPercent: 100 }, 0.4);
    enter('.welcome-3', { yPercent: -100 }, 0.8, 1, 'back.out(1.4)');
    enter('.welcome-4', { xPercent: -100 }, 1.05);
    enter('.welcome-5', { yPercent: 100 }, 1.25);
    enter('.welcome-6', { yPercent: -100 }, 1.5);
    enter('.welcome-7', { yPercent: 100 }, 1.72);

    /* The windmill travels in from the left; its smaller companion rises and fades. */
    if (windmill) {
      gsap.set(windmill, { transformOrigin: '50% 50%' });
      tl.fromTo(windmill,
        { autoAlpha: 0, x: function () { return -window.innerWidth / 2; }, rotation: -360 },
        { autoAlpha: 1, x: 0, rotation: 0, duration: 1, ease: 'power2.out' }, 0.4);
      tl.call(function () {
        gsap.to(windmill, { rotation: 360, duration: 2, ease: 'none', repeat: -1 });
      }, null, 1.4);
    }
    if (circles) {
      gsap.set(circles, { transformOrigin: '50% 50%' });
      tl.fromTo(circles, { autoAlpha: 0, yPercent: 100 }, {
        yPercent: -200, autoAlpha: 1, duration: 1.5, ease: 'power4.out'
      }, 0.4);
      tl.from(circles.querySelector('svg'), {
        scale: 0, transformOrigin: '50% 50%', duration: 0.6, ease: 'back.out(1.7)'
      }, 0.4);
      tl.to(circles, { autoAlpha: 0, duration: 0.45, ease: 'power2.out' }, 1.45);
    }

    /* Second line begins around one second, with a pop on “y” and staggered landings. */
    enter('.to-1', { yPercent: 100 }, 1.05, 0.9);
    enter('.to-2', { yPercent: -100 }, 1.35);
    enter('.my-1', { xPercent: -100 }, 1.55);
    enter('.my-2', { rotationY: -180, scale: 0.15 }, 1.7, 1, 'back.out(1.4)');

    /* Star accents the “o” in “to”: it scales in, slides into place, then falls away. */
    if (star) {
      gsap.set(star, { transformOrigin: '50% 50%' });
      tl.fromTo(star, { autoAlpha: 0, xPercent: -150 }, {
        autoAlpha: 1, xPercent: 0, duration: 0.6
      }, 1.4);
      tl.from(star.querySelector('svg'), {
        scale: 0, transformOrigin: '50% 50%', duration: 0.4, ease: 'back.out(1.7)'
      }, 0.8);
      tl.to(star.querySelector('svg'), { rotation: 360, duration: 2, ease: 'none', repeat: 2 }, 0.8);
      tl.to(star, { yPercent: 130, autoAlpha: 0, duration: 0.6, ease: 'power2.in' }, 2.5);
    }

    var projectBeats = [
      ['.project-1', { yPercent: 100 }, 1.9],
      ['.project-2', { yPercent: -100 }, 2.12],
      ['.project-3', { yPercent: 100 }, 2.34],
      ['.project-5', { yPercent: -100 }, 2.78],
      ['.project-6', { xPercent: -100 }, 3.04]
    ];
    projectBeats.forEach(function (beat) {
      enter(beat[0], beat[1], beat[2], 0.65, 'power2.out');
    });
    enter('.project-4', { rotationX: -450 }, 2.54, 1.3, 'power2.out');
    enter('.project-7', { rotation: -120 }, 2.8, 2, 'elastic.out(1, 0.4)');

    /* Bolt draws before its fill rises; worm curls in beneath the final word. */
    if (bolt) {
      gsap.set(bolt, { transformOrigin: '50% 50%' });
      tl.fromTo(bolt, { autoAlpha: 0, scale: 0.2 }, {
        autoAlpha: 1, scale: 1, duration: 0.5, ease: 'back.out(1.4)'
      }, 1.9);
      if (boltPath) {
        tl.set(boltPath, { strokeDasharray: '600 0', strokeDashoffset: 0 }, 1.9);
        tl.fromTo(boltPath, { strokeDasharray: '0 600' }, {
          strokeDasharray: '600 0', duration: 1, ease: 'power3.inOut'
        }, 1.9);
      }
      if (boltMask) {
        tl.from(boltMask, {
          yPercent: 100, transformOrigin: '50% 100%', duration: 3.5, ease: 'power4.out'
        }, 2.4);
      }
      /* A quick electrical crackle, then the zap shoots up and disappears. */
      tl.to(bolt, {
        filter: 'brightness(2.4) drop-shadow(0 0 14px rgba(147, 197, 253, 1))',
        scale: 1.12, rotation: -3, duration: 0.07, ease: 'none'
      }, 3.1);
      tl.to(bolt, { autoAlpha: 0.12, duration: 0.05, ease: 'none' }, 3.17);
      tl.to(bolt, { autoAlpha: 1, scale: 1.04, rotation: 2, duration: 0.06, ease: 'none' }, 3.22);
      tl.to(bolt, { autoAlpha: 0.18, duration: 0.05, ease: 'none' }, 3.28);
      tl.to(bolt, {
        autoAlpha: 1, scale: 1, rotation: 0,
        filter: 'brightness(1.6) drop-shadow(0 0 7px rgba(147, 197, 253, 0.9))',
        duration: 0.1, ease: 'power1.out'
      }, 3.33);
      tl.to(bolt, {
        autoAlpha: 0, scale: 0.72, y: -18, rotation: 9,
        filter: 'brightness(1)', duration: 0.3, ease: 'power2.in'
      }, 4.2);
    }
    if (worm) {
      gsap.set(worm, { transformOrigin: '50% 50%' });
      tl.fromTo(worm,
        { autoAlpha: 0, yPercent: 100, rotation: 180 },
        { autoAlpha: 1, yPercent: 0, rotation: 0, duration: 1.5, ease: 'back.out(1.6)' }, 1.9);
    }

    /* Brackets and note follow the homepage's late supporting-copy beat. */
    tl.fromTo(braces,
      { scaleY: 0, autoAlpha: 0, transformOrigin: '50% 50%' },
      { scaleY: 1, autoAlpha: 1, duration: 0.6, stagger: 0.1, ease: 'power2.out' }, 2.5);
    tl.fromTo(label,
      { autoAlpha: 0, y: 10 },
      { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 2.65);
  } catch (err) {
    doc.classList.remove('js');
    return;
  }

  window.__projectsHeroTimeline = tl;
})();
