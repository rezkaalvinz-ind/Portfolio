/* Portfolio — site-wide inertial scrolling, synchronized with GSAP ScrollTrigger. */
(function () {
  'use strict';

  if (typeof window.Lenis !== 'function') return;

  var motionPreference = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)');
  if (motionPreference && motionPreference.matches) return;

  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  var useGsapTicker = Boolean(gsap && gsap.ticker && ScrollTrigger &&
    typeof ScrollTrigger.update === 'function');

  var lenis;
  try {
    lenis = new window.Lenis({
      autoRaf: !useGsapTicker,
      anchors: { offset: -68 },
      lerp: 0.1,
      smoothWheel: true,
      stopInertiaOnNavigate: true,
      respectReducedMotion: true,
      prevent: function (node) {
        return Boolean(node && typeof node.closest === 'function' &&
          node.closest('.flex-carousel'));
      }
    });
  } catch (error) {
    return;
  }

  window.portfolioLenis = lenis;

  if (useGsapTicker) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (time) {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }
})();
