/* Design gallery — mounts the FlexCarousel port on [data-flex-carousel].
   The slide list is the artwork in /desain, exported to assets/img/design. */

import mountFlexCarousel from './flex-carousel.js';

const items = [
  { src: 'assets/img/design/latihan-3.jpg', title: 'Latihan 3', alt: 'Latihan 3 — latihan desain' },
  { src: 'assets/img/design/latihan-4.jpg', title: 'Latihan 4', alt: 'Latihan 4 — latihan desain' },
  { src: 'assets/img/design/latihan-5.jpg', title: 'Latihan 5', alt: 'Latihan 5 — latihan desain' },
  { src: 'assets/img/design/lembar-kerja-1.jpg', title: 'Lembar Kerja 1', alt: 'Lembar Kerja 1 — lembar kerja' },
  { src: 'assets/img/design/lembar-kerja-2.jpg', title: 'Lembar Kerja 2', alt: 'Lembar Kerja 2 — lembar kerja' },
  { src: 'assets/img/design/lembar-kerja-3.jpg', title: 'Lembar Kerja 3', alt: 'Lembar Kerja 3 — lembar kerja' },
  { src: 'assets/img/design/lembar-kerja-4.jpg', title: 'Lembar Kerja 4', alt: 'Lembar Kerja 4 — lembar kerja' },
  { src: 'assets/img/design/lembar-kerja-5.jpg', title: 'Lembar Kerja 5', alt: 'Lembar Kerja 5 — lembar kerja' },
  { src: 'assets/img/design/lembar-kerja-6.jpg', title: 'Lembar Kerja 6', alt: 'Lembar Kerja 6 — lembar kerja' },
  { src: 'assets/img/design/ujian-corel.jpg', title: 'Ujian Corel', alt: 'Ujian Corel — karya ujian CorelDRAW' },
  { src: 'assets/img/design/tuas-7.jpg', title: 'Tuas 7', alt: 'Tuas 7 — latihan desain' },
  { src: 'assets/img/design/tugas-1.jpg', title: 'Tugas 1', alt: 'Tugas 1 — tugas sekolah' },
  { src: 'assets/img/design/tugas-2.jpg', title: 'Tugas 2', alt: 'Tugas 2 — tugas sekolah' },
  { src: 'assets/img/design/tugas-3.jpg', title: 'Tugas 3', alt: 'Tugas 3 — tugas sekolah' },
  { src: 'assets/img/design/tugas-4.jpg', title: 'Tugas 4', alt: 'Tugas 4 — tugas sekolah' },
  { src: 'assets/img/design/tugas-5.jpg', title: 'Tugas 5', alt: 'Tugas 5 — tugas sekolah' },
  { src: 'assets/img/design/tugas-6.jpg', title: 'Tugas 6', alt: 'Tugas 6 — tugas sekolah' },
  { src: 'assets/img/design/tugas-8.jpg', title: 'Tugas 8', alt: 'Tugas 8 — tugas sekolah' },
  { src: 'assets/img/design/tugas-9.jpg', title: 'Tugas 9', alt: 'Tugas 9 — tugas sekolah' },
  { src: 'assets/img/design/sport-4.jpg', title: 'Sport Voli', alt: 'Sport Voli — poster bola voli merah dengan bentuk diamond' },
  { src: 'assets/img/design/sport-5.jpg', title: 'Sport Taekwondo', alt: 'Sport Taekwondo — poster taekwondo biru dengan bentuk kotak' },
  { src: 'assets/img/design/sport-6.jpg', title: 'Sport Lari', alt: 'Sport Lari — poster atlet lari hijau dengan bentuk plus' },
  { src: 'assets/img/design/sport-7.jpg', title: 'Sport Softball', alt: 'Sport Softball — poster softball kuning dengan bentuk segitiga' },
  { src: 'assets/img/design/pray-1.jpg', title: 'Pray for Gaza', alt: 'Pray for Gaza — poster Pray for Gaza dengan potret anak dan reruntuhan' },
  { src: 'assets/img/design/pray-2.jpg', title: 'Peace', alt: 'Peace — poster Peace dengan bentang alam bersambung dan bangku taman' }
];

function init() {
  const hosts = document.querySelectorAll('[data-flex-carousel]');
  Array.prototype.forEach.call(hosts, function (host) {
    const cardHeight = parseFloat(host.getAttribute('data-card-height')) || 0.5;
    const api = mountFlexCarousel(host, {
      items: items,
      preset: 'liquid',
      intro: 'rise',
      cardHeight: cardHeight,
      gap: 12,
      radius: 0,
      squeeze: 0.2,
      focusOnClick: true,
      captions: true,
      captureWheel: true
    });

    if (!api) return;
    host.classList.add('is-live');
    const wrap = host.closest('[data-carousel]');
    if (wrap) wrap.classList.add('has-carousel');
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
