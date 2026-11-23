/* Hero Entrance Animation with GSAP
   Smooth, professional entrance sequence for portfolio hero section
   Dependencies: GSAP core (load via CDN or npm) */

(function () {
  'use strict';

  // Wait for GSAP to be available
  function initHeroEntrance() {
    if (typeof gsap === 'undefined') {
      console.warn('GSAP not loaded. Hero entrance animation skipped.');
      return;
    }

    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (prefersReducedMotion) {
      // Show everything immediately with no animation
      document.querySelectorAll('.hero__word, .hero__caption, .hero__bottom, .social li').forEach(el => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      return;
    }

    // Set initial states (hidden)
    gsap.set('.hero__word', { opacity: 0, y: 40 });
    gsap.set('.hero__caption', { opacity: 0, y: 20 });
    gsap.set('.social li', { opacity: 0, scale: 0, rotation: -180 });
    gsap.set('.hero__hey', { opacity: 0, x: -20 });

    // Create master timeline
    const tl = gsap.timeline({
      defaults: {
        ease: 'power3.out'
      }
    });

    // 1. Hero word entrance (works with or without TechText)
    tl.to('.hero__word', {
      opacity: 1,
      y: 0,
      duration: 1.2,
      ease: 'power3.out'
    }, 0.2);

    // 2. Caption stagger (both left and right)
    tl.to('.hero__caption', {
      opacity: 1,
      y: 0,
      duration: 0.8,
      stagger: 0.15
    }, '-=0.6');

    // 3. Social icons with bounce
    tl.to('.social li', {
      opacity: 1,
      scale: 1,
      rotation: 0,
      duration: 0.6,
      stagger: {
        amount: 0.3,
        from: 'start'
      },
      ease: 'back.out(2)'
    }, '-=0.4');

    // 4. "Hey! I'm on Behance" link
    tl.to('.hero__hey', {
      opacity: 1,
      x: 0,
      duration: 0.6
    }, '-=0.3');

    // Add subtle float animation to social icons after entrance
    gsap.to('.social li', {
      y: -8,
      duration: 2,
      stagger: {
        each: 0.2,
        repeat: -1,
        yoyo: true
      },
      ease: 'sine.inOut',
      delay: 1.5
    });
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHeroEntrance);
  } else {
    initHeroEntrance();
  }
})();
