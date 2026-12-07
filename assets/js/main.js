/* Portfolio — interaction layer
   - theme toggle (persisted)
   - mobile nav
   - project filtering
   - scroll reveal (IntersectionObserver, honours reduced-motion)
   No dependencies. Everything degrades gracefully without JS. */

(function () {
  'use strict';

  var root = document.documentElement;
  var isIndonesian = root.lang.toLowerCase().startsWith('id');
  root.classList.remove('no-js');

  /* ---------------- theme ---------------- */
  var STORAGE_KEY = 'portfolio-theme';
  var toggle = document.querySelector('[data-theme-toggle]');
  var media = window.matchMedia('(prefers-color-scheme: dark)');

  function stored() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }
  function apply(theme) {
    if (theme === 'dark' || theme === 'light') {
      root.setAttribute('data-theme', theme);
    } else {
      root.removeAttribute('data-theme');
    }
    if (toggle) {
      var isDark = theme === 'dark' || (!theme && media.matches);
      toggle.setAttribute(
        'aria-label',
        isIndonesian
          ? (isDark ? 'Aktifkan tema terang' : 'Aktifkan tema gelap')
          : (isDark ? 'Switch to light theme' : 'Switch to dark theme')
      );
      toggle.setAttribute('aria-pressed', String(isDark));
    }
  }

  apply(stored() || 'dark');

  if (toggle) {
    toggle.addEventListener('click', function () {
      var current = root.getAttribute('data-theme') || (media.matches ? 'dark' : 'light');
      var next = current === 'dark' ? 'light' : 'dark';
      apply(next);
      try { localStorage.setItem(STORAGE_KEY, next); } catch (e) {}
    });
  }

  media.addEventListener('change', function () {
    if (!root.getAttribute('data-theme')) apply(null);
  });

  /* ---------------- mobile nav ---------------- */
  var navToggle = document.querySelector('[data-nav-toggle]');
  var nav = document.querySelector('[data-nav]');

  function setNav(open) {
    if (!nav || !navToggle) return;
    nav.setAttribute('data-open', String(open));
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute(
      'aria-label',
      open
        ? (isIndonesian ? 'Tutup menu' : 'Close menu')
        : (isIndonesian ? 'Buka menu' : 'Open menu')
    );
  }

  if (navToggle && nav) {
    navToggle.addEventListener('click', function (e) {
      setNav(nav.getAttribute('data-open') !== 'true');
      e.stopPropagation();
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setNav(false);
    });
    document.addEventListener('click', function (e) {
      if (nav.getAttribute('data-open') === 'true' &&
          !nav.contains(e.target) && !navToggle.contains(e.target)) {
        setNav(false);
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setNav(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 767) setNav(false);
    });
  }

  /* ---------------- header nav: GooeyNav ---------------- */
  /* only upgrade when the nav links point at this page (index.html); on
     sub-pages they are plain links and the fallback styling stays */
  if (nav && nav.querySelector('a[href^="#"]') && typeof window.GooeyNav === 'function') {
    var navLinks = nav.querySelectorAll('a[href^="#"]');
    var initialActive = 0;
    if (location.hash) {
      Array.prototype.forEach.call(navLinks, function (link, i) {
        if (link.getAttribute('href') === location.hash) initialActive = i;
      });
    }
    var gooeyNav = window.GooeyNav(nav, {
      initialActiveIndex: initialActive,
      size: 'md',
      frame: true,
      particleCount: 15,
      spread: 56,
      animationTime: 600,
      timeVariance: 300,
      gooeyness: 0.5,
      wobble: 0.5,
      hoverEffect: true
    });

    /* keep the pill in sync when the hash changes without a nav click
       (back/forward, or a link elsewhere on the page) */
    if (gooeyNav) {
      window.addEventListener('hashchange', function () {
        Array.prototype.forEach.call(navLinks, function (link, i) {
          if (link.getAttribute('href') === location.hash) gooeyNav.select(i);
        });
      });

      /* scroll spy: the pill follows the section in view on its own */
      var spy = [];
      Array.prototype.forEach.call(navLinks, function (link, i) {
        var href = link.getAttribute('href') || '';
        if (href.charAt(0) !== '#' || href.length < 2) return;
        var target = document.getElementById(href.slice(1));
        if (target) spy.push({ index: i, target: target });
      });

      if (spy.length > 1) {
        var spyCurrent = -1;
        var spyLast = 0;
        var spyTimer = 0;

        var spyLine = function () {
          var header = document.querySelector('.site-header');
          var headerBottom = header ? header.getBoundingClientRect().bottom : 0;
          return Math.max(headerBottom + 48, window.innerHeight * 0.32);
        };

        var spyUpdate = function () {
          spyTimer = 0;
          spyLast = Date.now();

          var line = spyLine();
          var next = spy[0].index;

          for (var i = 0; i < spy.length; i++) {
            if (spy[i].target.getBoundingClientRect().top <= line) next = spy[i].index;
          }

          /* the last section can be too short to reach the line */
          var scrolledToEnd = window.innerHeight + window.scrollY >=
            document.documentElement.scrollHeight - 8;
          if (scrolledToEnd) next = spy[spy.length - 1].index;

          if (next !== spyCurrent) {
            spyCurrent = next;
            gooeyNav.select(next);
          }
        };

        /* light throttle: rAF is skipped while the tab is hidden, a timeout
           is not, so the pill still catches up when the page comes back */
        var spyQueue = function () {
          var delta = Date.now() - spyLast;
          if (delta >= 80) {
            spyUpdate();
            return;
          }
          if (!spyTimer) spyTimer = window.setTimeout(spyUpdate, 80 - delta);
        };

        window.addEventListener('scroll', spyQueue, { passive: true });
        window.addEventListener('resize', spyQueue);
        window.addEventListener('load', spyQueue);
        /* a background tab can drop scroll events; catch up on return */
        document.addEventListener('visibilitychange', spyQueue);
        spyUpdate();
      }
    }
  }

  /* ---------------- project filters ---------------- */
  var filterBar = document.querySelector('[data-filters]');
  var grid = document.querySelector('[data-work-grid]');
  var live = document.querySelector('[data-work-live]');

  if (filterBar && grid) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll('[data-category]'));
    var empty = document.querySelector('[data-work-empty]');

    filterBar.addEventListener('click', function (e) {
      var chip = e.target.closest('[data-filter]');
      if (!chip) return;

      var value = chip.getAttribute('data-filter');
      filterBar.querySelectorAll('[data-filter]').forEach(function (c) {
        c.setAttribute('aria-pressed', String(c === chip));
      });

      var shown = 0;
      cards.forEach(function (card) {
        var match = value === 'all' || card.getAttribute('data-category').split(' ').indexOf(value) !== -1;
        card.hidden = !match;
        if (match) shown++;
      });

      if (empty) empty.hidden = shown !== 0;
      if (live) {
        live.textContent = shown + (shown === 1 ? ' project shown' : ' projects shown') +
          (value === 'all' ? '' : ' in ' + chip.textContent.trim());
      }
    });
  }

  /* ---------------- scroll reveal ---------------- */
  var revealables = document.querySelectorAll('.reveal');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduce || !('IntersectionObserver' in window)) {
    revealables.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    revealables.forEach(function (el) { io.observe(el); });
  }

  /* ---------------- hero word: TechText ---------------- */
  var heroWord = document.querySelector('.hero__word');
  var heroLabel = heroWord ? heroWord.querySelector('.hero__word-text') : null;

  if (heroWord && heroLabel && typeof window.TechText === 'function') {
    var tech = window.TechText(heroWord, {
      text: (heroLabel.textContent || 'Portfolio').trim().toUpperCase(),
      /* type follows the CSS so the word keeps its responsive size */
      fontWeight: 800,
      fontSize: function () { return parseFloat(getComputedStyle(heroWord).fontSize) || 150; },
      letterSpacing: -0.035,
      color: 'currentColor',
      accentColor: 'currentColor',
      align: 'center',
      reach: 200,
      softness: 0.7,
      dashLength: 4,
      dashGap: 2,
      strokeWidth: 1.5,
      lineStyle: 'dashed',
      reveal: 'letter',
      specks: 15,
      selection: true,
      labels: true,
      draggable: true,
      bounce: 0.4,
      sweep: true,
      speed: 1,
      clickKick: true,
      /* entrance: pixel cells fly into each letter, then the cursor takes over */
      intro: 'assemble',
      introDuration: 2,
      guides: false,
      fit: false
    });

    if (tech) {
      heroWord.classList.add('is-tech');
      var heroStack = heroWord.closest('.hero__stack');
      if (heroStack) heroStack.classList.add('is-tech');
    }
  }

  /* ---------------- year ---------------- */
  var year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
})();
