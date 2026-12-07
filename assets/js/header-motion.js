/* Header — entrance on load, hides on scroll down, overshoots back on scroll up. */
(function () {
  var header = document.querySelector('.site-header');
  if (!header || !window.gsap) return;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  var gsap = window.gsap;

  gsap.fromTo(header,
    { yPercent: -100, autoAlpha: 0 },
    { yPercent: 0, autoAlpha: 1, duration: 0.6, ease: 'power3.out' });
  gsap.fromTo('.brand',
    { y: 18, autoAlpha: 0 },
    { y: 0, autoAlpha: 1, duration: 0.7, ease: 'power3.out', delay: 0.12 });
  gsap.fromTo('.nav',
    { y: 14, scale: 0.94, autoAlpha: 0 },
    { y: 0, scale: 1, autoAlpha: 1, duration: 0.7, ease: 'power3.out', delay: 0.22 });
  gsap.fromTo('.header-actions',
    { y: 12, autoAlpha: 0 },
    { y: 0, autoAlpha: 1, duration: 0.6, ease: 'power3.out', delay: 0.3 });

  var hidden = false;
  var lastY = window.scrollY;
  var ticking = false;

  function hide() {
    if (hidden) return;
    hidden = true;
    gsap.to(header, { yPercent: -100, duration: 0.3, ease: 'power2.out', overwrite: 'auto' });
  }

  function show() {
    if (!hidden) return;
    hidden = false;
    gsap.to(header, { yPercent: 0, duration: 0.42, ease: 'back.out(1.4)', overwrite: 'auto' });
  }

  function update() {
    ticking = false;
    var y = window.scrollY;
    if (y > 80 && y > lastY + 2) hide();
    else if (y < lastY - 10) show();
    lastY = y;
  }

  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  }, { passive: true });
})();
