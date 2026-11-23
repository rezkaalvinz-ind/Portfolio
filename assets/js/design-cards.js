/* Design pieces — flip cards.
   The design grid stays static markup; this upgrades every item into a
   3D card: artwork on the front, the making notes on the back.
   Edit DETAILS below to change the date or the tools of a piece. */

(function () {
  'use strict';

  /* keyed by image file name; `date` is shown on the back as "Dibuat" */
  var DETAILS = {
    'latihan-3.jpg': { date: '01 Sep 2026', tools: 'Canva' },
    'latihan-4.jpg': { date: '04 Sep 2026', tools: 'CorelDRAW' },
    'latihan-5.jpg': { date: '07 Sep 2026', tools: 'Figma' },
    'lembar-kerja-1.jpg': { date: '10 Sep 2026', tools: 'CorelDRAW' },
    'lembar-kerja-2.jpg': { date: '13 Sep 2026', tools: 'Canva' },
    'lembar-kerja-3.jpg': { date: '16 Sep 2026', tools: 'Photoshop' },
    'lembar-kerja-4.jpg': { date: '19 Sep 2026', tools: 'CorelDRAW' },
    'lembar-kerja-5.jpg': { date: '23 Sep 2026', tools: 'Figma' },
    'lembar-kerja-6.jpg': { date: '26 Sep 2026', tools: 'Canva' },
    'ujian-corel.jpg': { date: '29 Sep 2026', tools: 'CorelDRAW' },
    'tuas-7.jpg': { date: '02 Okt 2026', tools: 'Photoshop' },
    'tugas-1.jpg': { date: '07 Okt 2026', tools: 'Figma' },
    'tugas-2.jpg': { date: '10 Okt 2026', tools: 'Canva' },
    'tugas-3.jpg': { date: '14 Okt 2026', tools: 'CorelDRAW' },
    'tugas-4.jpg': { date: '18 Okt 2026', tools: 'Photoshop' },
    'tugas-5.jpg': { date: '21 Okt 2026', tools: 'Figma' },
    'tugas-6.jpg': { date: '25 Okt 2026', tools: 'Canva' },
    'tugas-8.jpg': { date: '28 Okt 2026', tools: 'CorelDRAW' },
    'tugas-9.jpg': { date: '01 Nov 2026', tools: 'Photoshop' },
    'sport-4.jpg': { date: '05 Nov 2026', tools: 'Figma' },
    'sport-5.jpg': { date: '08 Nov 2026', tools: 'Canva' },
    'sport-6.jpg': { date: '12 Nov 2026', tools: 'CorelDRAW' },
    'sport-7.jpg': { date: '15 Nov 2026', tools: 'Photoshop' },
    'pray-1.jpg': { date: '18 Nov 2026', tools: 'Figma' },
    'pray-2.jpg': { date: '21 Nov 2026', tools: 'Canva' },
    'bento.jpg': { date: '23 Nov 2026', tools: 'CorelDRAW' }
  };

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var TILT_MAX = 12;
  var GLARE_MAX = 0.22;

  function el(tag, className) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    return node;
  }

  function detailFor(src) {
    var file = (src || '').split('/').pop();
    return DETAILS[file] || {};
  }

  function build(item) {
    var figure = item.querySelector('figure');
    if (!figure) return null;

    var link = figure.querySelector('a');
    var img = figure.querySelector('img');
    if (!img) return null;

    var caption = figure.querySelector('figcaption');
    var title = '';
    var number = '';
    if (caption) {
      Array.prototype.forEach.call(caption.childNodes, function (node) {
        if (node.nodeType === 3) title += node.textContent;
      });
      var num = caption.querySelector('span');
      if (num) number = num.textContent.trim();
      title = title.replace(/\s+/g, ' ').trim();
    }
    if (!title) title = (img.getAttribute('alt') || 'Design').split('—')[0].trim();

    var info = detailFor(img.getAttribute('src'));

    var card = el('div', 'design-card');
    var inner = el('div', 'design-card__inner');

    var front = el('button', 'design-card__face design-card__face--front');
    front.type = 'button';
    front.setAttribute('aria-expanded', 'false');
    front.setAttribute('aria-label', 'Balik kartu ' + title + ' untuk melihat tanggal dan tool');
    var pic = el('img', 'design-card__img');
    pic.src = img.getAttribute('src');
    pic.alt = img.getAttribute('alt') || title;
    pic.loading = 'lazy';
    pic.decoding = 'async';
    if (img.getAttribute('width')) pic.setAttribute('width', img.getAttribute('width'));
    if (img.getAttribute('height')) pic.setAttribute('height', img.getAttribute('height'));
    front.appendChild(pic);

    if (number) {
      var index = el('span', 'design-card__index');
      index.textContent = number;
      front.appendChild(index);
    }

    var hint = el('span', 'design-card__hint');
    hint.textContent = 'Detail';
    front.appendChild(hint);

    var back = el('div', 'design-card__face design-card__face--back');
    var eyebrow = el('p', 'design-card__eyebrow');
    eyebrow.textContent = 'Design';
    var heading = el('h3', 'design-card__title');
    heading.textContent = title;

    var meta = el('dl', 'design-card__meta');
    [['Dibuat', info.date || '—'], ['Tool', info.tools || '—']].forEach(function (pair) {
      var row = el('div', 'design-card__row');
      var dt = el('dt');
      dt.textContent = pair[0];
      var dd = el('dd');
      dd.textContent = pair[1];
      row.appendChild(dt);
      row.appendChild(dd);
      meta.appendChild(row);
    });

    var open = el('a', 'design-card__open');
    open.href = link ? link.getAttribute('href') : pic.src;
    open.target = '_blank';
    open.rel = 'noopener noreferrer';
    open.textContent = 'Ukuran penuh';
    open.tabIndex = -1;
    open.addEventListener('click', function (e) { e.stopPropagation(); });

    back.appendChild(eyebrow);
    back.appendChild(heading);
    back.appendChild(meta);
    back.appendChild(open);

    inner.appendChild(front);
    inner.appendChild(back);
    card.appendChild(inner);

    /* ---- flip ---- */
    function setFlipped(on) {
      card.classList.toggle('is-flipped', on);
      front.setAttribute('aria-expanded', String(on));
      /* only the visible face stays in the tab order */
      front.tabIndex = on ? -1 : 0;
      open.tabIndex = on ? 0 : -1;
    }
    function toggle() {
      setFlipped(!card.classList.contains('is-flipped'));
    }

    front.addEventListener('click', toggle);
    /* clicking the notes flips the card back */
    back.addEventListener('click', toggle);
    back.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setFlipped(false);
    });

    /* ---- pointer tilt + glare, like the React component ---- */
    if (!reduced.matches) {
      card.addEventListener('pointermove', function (e) {
        var box = card.getBoundingClientRect();
        var px = (e.clientX - box.left) / box.width;
        var py = (e.clientY - box.top) / box.height;
        card.style.setProperty('--dc-rx', ((0.5 - py) * TILT_MAX * 2).toFixed(2) + 'deg');
        card.style.setProperty('--dc-ry', ((px - 0.5) * TILT_MAX * 2).toFixed(2) + 'deg');
        card.style.setProperty('--dc-scale', '1.03');
        card.style.setProperty('--dc-glare-x', (px * 100).toFixed(1) + '%');
        card.style.setProperty('--dc-glare-y', (py * 100).toFixed(1) + '%');
        card.style.setProperty('--dc-glare', String(GLARE_MAX));
      });
      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--dc-rx', '0deg');
        card.style.setProperty('--dc-ry', '0deg');
        card.style.setProperty('--dc-scale', '1');
        card.style.setProperty('--dc-glare', '0');
      });
    }

    return card;
  }

  function init() {
    var grid = document.querySelector('.design-grid');
    if (!grid) return;

    Array.prototype.forEach.call(grid.children, function (item) {
      var card = build(item);
      if (!card) return;
      item.textContent = '';
      item.className = 'design-item';
      item.appendChild(card);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
