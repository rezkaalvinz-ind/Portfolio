/* Hero artwork — the five shapes, the note braces and the CTA arrow.
   These are the project's own SVGs (recovered from the hero's backup),
   so the shapes are the ones the page was designed around. */
(function () {
  'use strict';

  var windmill =
    '<svg viewBox="0 0 137 135" fill="none" aria-hidden="true" focusable="false">' +
    '<path d="M84.1148 67.3453H136.194C136.637 67.3453 137 67.7028 137 68.1397V134.043C137 134.484 136.633 134.845 136.186 134.841C99.0222 134.416 68.9737 104.827 68.502 68.2191V134.206C68.502 134.643 68.1392 135 67.6958 135H0.814284C0.366822 135 -2.06673e-05 134.639 0.00401052 134.198C0.439379 97.2879 30.9354 67.5042 68.498 67.5002H0.806238C0.362807 67.5002 0 67.1427 0 66.7057V0.802561C0 0.361644 0.366822 0.000171863 0.814284 0.00414409C37.9778 0.429172 68.0263 30.0183 68.498 66.6263V0.794617C68.498 0.357672 68.8608 0.000171819 69.3042 0.000171819H136.186C136.633 0.000171819 137 0.361644 136.996 0.802561C136.621 32.4969 114.079 58.94 83.9334 65.7802C83.0022 65.9907 83.1594 67.3453 84.1189 67.3453H84.1148Z" fill="url(#hf-windmill)"/>' +
    '<defs><linearGradient id="hf-windmill" x1="-76.6791" y1="-15.6157" x2="165.682" y2="81.0082" gradientUnits="userSpaceOnUse">' +
    '<stop offset=".427083" stop-color="#2563EB"/><stop offset=".791667" stop-color="#93B4FF"/></linearGradient></defs></svg>';

  var circles =
    '<svg viewBox="0 0 156 156" fill="none" aria-hidden="true" focusable="false">' +
    '<path fill-rule="evenodd" clip-rule="evenodd" d="M45.9341 76.316C43.4159 76.8454 40.8068 77.1236 38.1333 77.1236C17.0729 77.1236 0 59.8589 0 38.5618C0 17.2647 17.0729 0 38.1333 0C59.1938 0 76.2666 17.2647 76.2666 38.5618C76.2666 40.3457 76.1469 42.1013 75.915 43.8209H80.0849C79.853 42.1013 79.7332 40.3457 79.7332 38.5618C79.7332 17.2647 96.8061 0 117.867 0C138.927 0 156 17.2647 156 38.5618C156 59.8589 138.927 77.1236 117.867 77.1236C115.499 77.1236 113.182 76.9054 110.934 76.4879V79.5128C113.182 79.0953 115.499 78.8771 117.867 78.8771C138.927 78.8771 156 96.1418 156 117.439C156 138.736 138.927 156.001 117.867 156.001C96.8064 156.001 79.7335 138.736 79.7335 117.439C79.7335 114.736 80.0086 112.097 80.5319 109.551H75.6376C76.0508 111.825 76.2667 114.169 76.2667 116.564C76.2667 137.861 59.1938 155.126 38.1334 155.126C17.0729 155.126 6.30037e-05 137.861 6.30037e-05 116.564C6.30037e-05 95.2671 17.0729 78.0024 38.1334 78.0024C40.8068 78.0024 43.416 78.2806 45.9341 78.8099V76.316Z" fill="url(#hf-circles)"/>' +
    '<defs><radialGradient id="hf-circles" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(48.0022 111.876) rotate(-90) scale(122.883)">' +
    '<stop stop-color="#C7D8FF"/><stop offset=".6721" stop-color="#4B7BE5"/><stop offset="1" stop-color="#1E3FA8"/></radialGradient></defs></svg>';

  var star =
    '<svg viewBox="0 0 157 156" fill="none" aria-hidden="true" focusable="false">' +
    '<path fill-rule="evenodd" clip-rule="evenodd" d="M82.2214 104.04L105.483 143.586C108.242 148.276 114.274 149.852 118.974 147.112C123.675 144.371 125.275 138.345 122.552 133.634L99.5971 93.9091L144.009 105.424C149.276 106.79 154.656 103.639 156.042 98.3773C157.428 93.1154 154.298 87.7233 149.042 86.317L104.72 74.4593L144.266 51.1978C148.957 48.439 150.533 42.407 147.792 37.7062C145.052 33.0054 139.026 31.4057 134.314 34.1282L94.5898 57.0835L106.105 12.6719C107.471 7.40463 104.32 2.02469 99.058 0.638673C93.7961 -0.747342 88.4041 2.38242 86.9977 7.63895L75.14 51.9603L51.8786 12.4142C49.1197 7.72403 43.0878 6.14763 38.387 8.8883C33.6862 11.629 32.0865 17.6548 34.809 22.3662L57.7643 62.0908L13.3526 50.5758C8.08539 49.2101 2.70545 52.3607 1.31943 57.6226C-0.0665872 62.8845 3.06382 68.2765 8.32578 69.6826L52.6471 81.5403L13.1011 104.802C8.41032 107.56 6.83392 113.592 9.57458 118.293C12.3152 122.994 18.3411 124.594 23.0525 121.871L62.7771 98.9161L51.2621 143.328C49.8964 148.595 53.047 153.975 58.3089 155.361C63.5708 156.747 68.9508 153.617 70.3371 148.355L82.1947 104.033L82.2214 104.04Z" fill="url(#hf-star)"/>' +
    '<defs><radialGradient id="hf-star" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(124.192 87.08) rotate(149.757) scale(126.034)">' +
    '<stop stop-color="#EAF1FF"/><stop offset=".6721" stop-color="#7EA6FF"/><stop offset="1" stop-color="#2563EB"/></radialGradient></defs></svg>';

  var bolt =
    '<svg viewBox="0 0 134 229" fill="none" aria-hidden="true" focusable="false">' +
    '<path id="hero-bolt-path" fill-rule="evenodd" clip-rule="evenodd" d="M101.08 11C102.439 11 103.402 12.3264 102.982 13.6187L78.6746 88.3335C78.2542 89.6259 79.2175 90.9522 80.5765 90.9522H108.983C110.634 90.9522 111.574 92.8401 110.579 94.1577L10.2304 227L39.4408 125.708C39.8095 124.429 38.8499 123.154 37.5191 123.154H7.82733C6.44727 123.154 5.48193 121.789 5.94147 120.488L44.1353 12.334C44.4176 11.5346 45.1733 11 46.0211 11H101.08Z" stroke="#2563EB" stroke-width="4"/>' +
    '<mask id="hero-bolt-mask" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="134" height="227">' +
    '<rect id="hero-bolt-rect" width="134" height="227" fill="#D9D9D9"/></mask>' +
    '<g mask="url(#hero-bolt-mask)">' +
    '<path fill-rule="evenodd" clip-rule="evenodd" d="M102.08 10C103.439 10 104.402 11.3264 103.982 12.6187L79.6746 87.3335C79.2542 88.6259 80.2175 89.9522 81.5765 89.9522H109.983C111.634 89.9522 112.574 91.8401 111.579 93.1577L11.2304 226L40.4408 124.708C40.8095 123.429 39.8499 122.154 38.5191 122.154H8.82733C7.44727 122.154 6.48193 120.789 6.94147 119.488L45.1353 11.334C45.4176 10.5346 46.1733 10 47.0211 10H102.08Z" fill="#2563EB"/></g></svg>';

  var worm =
    '<svg viewBox="0 0 100 210" fill="none" aria-hidden="true" focusable="false">' +
    '<defs><linearGradient id="hf-worm" x1=".3" y1="0" x2=".7" y2="1">' +
    '<stop offset="0" stop-color="#2563EB"/><stop offset=".45" stop-color="#5B8DEF"/>' +
    '<stop offset=".8" stop-color="#9DC0FF"/><stop offset="1" stop-color="#D6E4FF"/></linearGradient>' +
    '<linearGradient id="hf-worm-hi" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#FFFFFF" stop-opacity=".6"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient></defs>' +
    '<path d="M68 26C36 34 32 64 49 80C66 96 68 118 51 134C34 150 32 176 64 188" stroke="url(#hf-worm)" stroke-width="36" stroke-linecap="round"/>' +
    '<path d="M62 30C45 38 43 56 53 68" stroke="url(#hf-worm-hi)" stroke-width="8" stroke-linecap="round"/>' +
    '<path d="M55 140C42 148 42 166 52 176" stroke="url(#hf-worm-hi)" stroke-width="7" stroke-linecap="round" opacity=".6"/></svg>';

  var brace =
    '<svg viewBox="0 0 27 78" fill="none" aria-hidden="true" focusable="false">' +
    '<path fill="currentColor" d="M26.52 77.21h-5.75c-6.83 0-12.38-5.56-12.38-12.38V48.38C8.39 43.76 4.63 40 .01 40v-4c4.62 0 8.38-3.76 8.38-8.38V12.4C8.38 5.56 13.94 0 20.77 0h5.75v4h-5.75c-4.62 0-8.38 3.76-8.38 8.38V27.6c0 4.34-2.25 8.17-5.64 10.38 3.39 2.21 5.64 6.04 5.64 10.38v16.45c0 4.62 3.76 8.38 8.38 8.38h5.75v4.02Z"/>' +
    '</svg>';

  var arrow =
    '<svg viewBox="0 0 23 23" fill="none" aria-hidden="true" focusable="false">' +
    '<circle cx="11.5" cy="11.5" r="10.5" stroke="currentColor" stroke-width="2"/>' +
    '<path d="M11.5 7v9m0 0 4-4m-4 4-4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';

  window.HERO_ART = {
    windmill: windmill,
    circles: circles,
    star: star,
    bolt: bolt,
    worm: worm,
    brace: brace,
    arrow: arrow
  };
})();
