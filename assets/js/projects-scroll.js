/* Behind the piles — pinned horizontal word-by-word story. */
(function () {
  'use strict';

  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!gsap) return;

  if (ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    var intro = document.querySelector('[data-story-intro]');

    if (intro && !reduced) {
      var badges = intro.querySelectorAll('.story-intro__badge');
      var copy = intro.querySelector('.story-intro__text');
      var introShapes = Array.prototype.slice.call(intro.querySelectorAll('[data-intro-shape]'));
      var introTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: intro,
          start: 'top 76%',
          once: true
        }
      });

      introTimeline.from(badges, {
        autoAlpha: 0,
        y: 34,
        scale: 0.94,
        duration: 0.72,
        ease: 'back.out(1.35)',
        stagger: 0.14
      });
      introTimeline.from(copy, {
        autoAlpha: 0,
        y: 24,
        duration: 0.72,
        ease: 'power3.out'
      }, '-=0.34');

      var introShapeMotions = [
        { rotation: -170, y: -28 },
        { rotation: 72, y: 38 },
        { rotation: 0, y: 82 },
        { rotation: -120, y: 34 },
        { rotation: 145, y: -30 }
      ];

      introShapes.forEach(function (shape, index) {
        var motion = introShapeMotions[index % introShapeMotions.length];
        introTimeline.fromTo(shape,
          { autoAlpha: 0, scale: 0.22, rotation: motion.rotation, y: motion.y },
          { autoAlpha: 1, scale: 1, rotation: 0, y: 0, duration: 0.9, ease: 'back.out(1.5)' },
          index ? '<0.1' : '-=0.34'
        );
      });

      introTimeline.call(function () {
        gsap.to(intro.querySelector('[data-intro-shape="ring"]'), {
          rotation: 360, duration: 18, repeat: -1, ease: 'none'
        });
        gsap.to(intro.querySelector('[data-intro-shape="flower"]'), {
          rotation: 8, y: -10, duration: 3.4, repeat: -1, yoyo: true, ease: 'sine.inOut'
        });
        gsap.to(intro.querySelector('[data-intro-shape="dome"]'), {
          y: -7, duration: 4.2, repeat: -1, yoyo: true, ease: 'sine.inOut'
        });
        gsap.to(intro.querySelector('[data-intro-shape="hourglass"]'), {
          rotation: 180, duration: 6, repeat: -1, yoyo: true, ease: 'sine.inOut'
        });
        gsap.to(intro.querySelector('[data-intro-shape="diamond"]'), {
          rotation: 135, duration: 3.6, repeat: -1, yoyo: true, ease: 'sine.inOut'
        });
      });
    }
  }

  var section = document.querySelector('#behind[data-shapes]');
  var introFrame = document.querySelector('[data-story-intro]');
  var sceneTrack = introFrame && introFrame.querySelector('.story-intro__inner');
  var track = document.querySelector('[data-shapes-track]');
  var paragraph = section && section.querySelector('[data-story-copy]');
  if (!section || !introFrame || !sceneTrack || !track || !paragraph || reduced || !ScrollTrigger) return;

  /* Storytelling: five weighted beats, a reading spotlight, and a settling tail. */
  var BEAT_WEIGHTS = [1.5, 1.2, 1.2, 1.6, 1.0];
  var STORY_PACE = 1.9;   // vertical scroll per horizontal pixel (was 2.63)
  var TAIL_HOLD = 0.42;   // frame widths of text-free travel that settle the last line
  var STORY_HIGHLIGHTS = [
    { words: ['the', 'problem'], label: 'START', tag: 'start' },
    { words: ['paper', 'and', 'browser'], label: 'SKETCH', tag: 'sketch' },
    { words: ['point', 'of', 'view'], label: 'DESIGN', tag: 'design' },
    { words: ['brings', 'it', 'to', 'life'], label: 'BUILD', tag: 'build' }
  ];

  function normalizeStoryWord(text) {
    return text.toLowerCase().replace(/[^a-z0-9']/g, '');
  }

  function createStoryWord(text, highlighted) {
    var word = document.createElement('span');
    word.className = 'story-word';
    word.textContent = text;
    if (highlighted) word.classList.add('story-word--card');
    return word;
  }

  function splitIntoBeats(element) {
    var sentences = element.textContent.replace(/\s+/g, ' ').trim().match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [];
    element.textContent = '';

    sentences.forEach(function (sentence, index) {
      var beat = document.createElement('span');
      beat.className = 'story-beat';
      beat.setAttribute('data-story-beat-index', String(index + 1));
      beat.style.setProperty('--beat-weight', String(BEAT_WEIGHTS[index] || 1));
      element.appendChild(beat);

      var tokens = sentence.trim().split(/\s+/);
      var cursor = 0;
      while (cursor < tokens.length) {
        if (cursor) beat.appendChild(document.createTextNode(' '));
        var highlight = STORY_HIGHLIGHTS.find(function (candidate) {
          return candidate.words.every(function (expected, offset) {
            return tokens[cursor + offset] && normalizeStoryWord(tokens[cursor + offset]) === expected;
          });
        });

        if (!highlight) {
          beat.appendChild(createStoryWord(tokens[cursor]));
          cursor += 1;
          continue;
        }

        var group = document.createElement('span');
        group.className = 'story-highlight story-highlight--' + highlight.tag;

        var tag = document.createElement('span');
        tag.className = 'story-highlight__tag story-highlight__tag--' + highlight.tag;
        tag.textContent = highlight.label;
        tag.setAttribute('aria-hidden', 'true');
        group.appendChild(tag);

        highlight.words.forEach(function (_, offset) {
          if (offset) group.appendChild(document.createTextNode(' '));
          group.appendChild(createStoryWord(tokens[cursor + offset], true));
        });
        beat.appendChild(group);
        cursor += highlight.words.length;
      }
    });
  }

  function mountArtwork() {
    var shapes = Array.prototype.slice.call(section.querySelectorAll('[data-story-shape]'));
    if (!window.HERO_ART) return shapes;

    shapes.forEach(function (shape) {
      var name = shape.getAttribute('data-story-shape');
      var svg = window.HERO_ART[name];
      if (!svg) return;

      var prefix = 'story-' + name + '-';
      svg = svg.replace(/id="([^"]+)"/g, function (_, id) {
        return 'id="' + prefix + id + '"';
      });
      svg = svg.replace(/url\(#([^)]+)\)/g, function (_, id) {
        return 'url(#' + prefix + id + ')';
      });
      shape.innerHTML = svg;
    });

    return shapes;
  }

  splitIntoBeats(paragraph);
  var words = Array.prototype.slice.call(paragraph.querySelectorAll('.story-word'));
  if (!words.length) return;
  section.classList.add('is-story-active');
  var shapes = mountArtwork();
  var storyRun = track.querySelector('.story-run');
  var storyArt = storyRun && storyRun.querySelector('.story-art');
  var wordCenters = [];
  var readingWord = null;

  function measureWordCenters() {
    var trackRect = sceneTrack.getBoundingClientRect();
    wordCenters = words.map(function (word) {
      var rect = word.getBoundingClientRect();
      var ownX = parseFloat(gsap.getProperty(word, 'x')) || 0;
      return rect.left + rect.width * 0.5 - trackRect.left - ownX;
    });
  }

  function nearestWordIndex(position) {
    var low = 0;
    var high = wordCenters.length - 1;
    while (low < high) {
      var middle = (low + high) >> 1;
      if (wordCenters[middle] < position) low = middle + 1;
      else high = middle;
    }
    if (low > 0 && Math.abs(wordCenters[low - 1] - position) < Math.abs(wordCenters[low] - position)) low -= 1;
    return low;
  }

  function updateReadingFocus() {
    if (!wordCenters.length) return;
    var frameRect = introFrame.getBoundingClientRect();
    var trackRect = sceneTrack.getBoundingClientRect();
    var focusX = frameRect.left + frameRect.width * 0.58;
    var index = nearestWordIndex(focusX - trackRect.left);
    var active = words[index];

    if (active !== readingWord) {
      if (readingWord) readingWord.classList.remove('is-reading');
      readingWord = active;
      readingWord.classList.add('is-reading');
    }

  }

  measureWordCenters();

  function travel() {
    // Move the complete opening/story strip across the clipped scene viewport.
    return Math.max(0, sceneTrack.scrollWidth - introFrame.clientWidth);
  }

  function distance() {
    // Keep travelling after the last line so it settles before the section unpins.
    return travel() + Math.round(introFrame.clientWidth * TAIL_HOLD);
  }

  var horizontalTween = gsap.to(sceneTrack, {
    x: function () { return -distance(); },
    ease: 'none',
    onUpdate: updateReadingFocus,
    scrollTrigger: {
      id: 'behind-story',
      trigger: introFrame,
      start: 'top top',
      end: function () { return '+=' + Math.max(1, Math.round(distance() / STORY_PACE)); },
      pin: introFrame,
      scrub: 1,
      anticipatePin: 1,
      invalidateOnRefresh: true
    }
  });
  ScrollTrigger.addEventListener('refresh', measureWordCenters);
  updateReadingFocus();

  var tagMotions = [
    { x: 18, y: -28, rotation: 15, scale: 0.38, finish: -5 },
    { x: -22, y: 26, rotation: -17, scale: 0.42, finish: 6 },
    { x: 24, y: -22, rotation: 18, scale: 0.36, finish: -4 },
    { x: -16, y: 24, rotation: -14, scale: 0.4, finish: 5 }
  ];

  Array.prototype.slice.call(paragraph.querySelectorAll('.story-highlight')).forEach(function (highlight, index) {
    var tag = highlight.querySelector('.story-highlight__tag');
    var tagMotion = tagMotions[index % tagMotions.length];

    gsap.fromTo(tag,
      { autoAlpha: 0, x: tagMotion.x, y: tagMotion.y, rotation: tagMotion.rotation, scale: tagMotion.scale },
      {
        autoAlpha: 1,
        x: 0,
        y: 0,
        rotation: tagMotion.finish,
        scale: 1,
        ease: 'back.out(1.6)',
        scrollTrigger: {
          trigger: highlight,
          containerAnimation: horizontalTween,
          start: 'left 82%',
          end: 'left 52%',
          scrub: 0.65
        }
      }
    );
  });

  /* Each word behaves like a puzzle piece: it arrives from a different
     direction, rotates into the baseline, then hands the spotlight to the
     next piece. The repeating set keeps the choreography intentional rather
     than truly random, so it feels the same on every refresh and viewport. */
  var puzzleMotions = [
    { x: -150, y: -86, z: -90, rotation: -18, rotationX: 18, rotationY: -24, skewX: -7, scale: 0.72, clip: 'inset(0 28% 24% 0)', origin: 'top left' },
    { x: 128, y: 74, z: 70, rotation: 14, rotationX: -16, rotationY: 20, skewX: 5, scale: 0.78, clip: 'inset(0 0 35% 26%)', origin: 'bottom right' },
    { x: -92, y: 104, z: -55, rotation: -11, rotationX: 22, rotationY: 16, skewX: -4, scale: 0.68, clip: 'inset(22% 0 0 30%)', origin: 'bottom left' },
    { x: 156, y: -64, z: 95, rotation: 20, rotationX: -20, rotationY: -18, skewX: 8, scale: 0.74, clip: 'inset(30% 24% 0 0)', origin: 'top right' },
    { x: -118, y: -58, z: -70, rotation: -15, rotationX: 16, rotationY: 26, skewX: -6, scale: 0.8, clip: 'inset(0 18% 0 32%)', origin: 'center left' },
    { x: 84, y: 92, z: 65, rotation: 10, rotationX: -24, rotationY: -20, skewX: 4, scale: 0.7, clip: 'inset(18% 34% 22% 0)', origin: 'bottom center' },
    { x: -72, y: -112, z: 80, rotation: -23, rotationX: 26, rotationY: -12, skewX: 7, scale: 0.76, clip: 'inset(32% 0 18% 25%)', origin: 'top center' },
    { x: 142, y: 112, z: -80, rotation: 17, rotationX: -12, rotationY: 24, skewX: -8, scale: 0.73, clip: 'inset(0 22% 28% 28%)', origin: 'bottom right' }
  ];

  words.forEach(function (word, index) {
    var motion = puzzleMotions[index % puzzleMotions.length];
    var direction = index % puzzleMotions.length;
    word.style.setProperty('--piece-index', String(index));
    word.style.setProperty('--piece-direction', String(direction));

    // Three reading states: assembling, readable, then settled.
    var reading = gsap.timeline({
      scrollTrigger: {
        trigger: word,
        containerAnimation: horizontalTween,
        start: 'left 88%',
        end: 'left 32%',
        scrub: 0.85
      }
    });

    reading.fromTo(word,
      {
        color: 'rgba(250, 250, 250, 0.16)',
        opacity: 0.08,
        x: motion.x,
        y: motion.y,
        rotation: motion.rotation,
        rotationX: motion.rotationX,
        rotationY: motion.rotationY,
        skewX: motion.skewX,
        scale: motion.scale,
        z: motion.z,
        clipPath: motion.clip,
        transformOrigin: motion.origin,
        transformPerspective: 900
      },
      {
        color: '#FAFAFA',
        opacity: 1,
        x: 0,
        y: 0,
        rotation: 0,
        rotationX: 0,
        rotationY: 0,
        skewX: 0,
        scale: 1,
        z: 0,
        clipPath: 'inset(0% 0% 0% 0%)',
        ease: word.classList.contains('story-word--card') ? 'bounce.out' : 'back.out(1.25)',
        duration: 0.66
      },
      0
    );

    reading.to(word,
      {
        color: 'rgba(250, 250, 250, 0.5)',
        opacity: 0.55,
        ease: 'none',
        duration: 0.24
      },
      0.76
    );
  });

  shapes.forEach(function (shape) {
    var beatNumber = Number(shape.getAttribute('data-story-beat'));
    var beat = paragraph.querySelector('.story-beat[data-story-beat-index="' + beatNumber + '"]');
    if (!beat || !storyArt) return;

    var isPlane = shape.classList.contains('story-shape--plane');
    gsap.set(shape, { autoAlpha: 0 });

    if (isPlane) {
      var finalBeat = paragraph.querySelector('.story-beat:last-child') || beat;
      var storyEndAlignment = 'right ' + Math.round((1 - TAIL_HOLD) * 100) + '%';

      function getFlightGeometry() {
        var artRect = storyArt.getBoundingClientRect();
        var frameRect = introFrame.getBoundingClientRect();
        var beatRect = beat.getBoundingClientRect();
        var finalBeatRect = finalBeat.getBoundingClientRect();
        var width = shape.offsetWidth || 240;
        var height = shape.offsetHeight || 150;
        var startX = beatRect.left - artRect.left + beatRect.width * 0.12 - width * 0.5;
        var targetY = beatRect.top - artRect.top - height * 0.72;

        return {
          startX: startX,
          startY: frameRect.top - artRect.top - height - 28,
          entryX: startX + Math.max(60, beatRect.width * 0.22),
          targetY: targetY,
          endX: finalBeatRect.right - artRect.left - width * 0.96
        };
      }

      var flight = gsap.timeline({
        scrollTrigger: {
          trigger: beat,
          endTrigger: finalBeat,
          containerAnimation: horizontalTween,
          start: 'left 88%',
          end: storyEndAlignment,
          scrub: 0.2,
          invalidateOnRefresh: true,
          onEnter: function () { gsap.set(shape, { autoAlpha: 1 }); },
          onLeaveBack: function () { gsap.set(shape, { autoAlpha: 0 }); }
        }
      });

      flight.fromTo(shape,
        {
          x: function () { return getFlightGeometry().startX; },
          y: function () { return getFlightGeometry().startY; },
          rotation: 90,
          scale: 1,
          transformOrigin: '50% 50%'
        },
        {
          x: function () { return getFlightGeometry().entryX; },
          y: function () { return getFlightGeometry().targetY; },
          rotation: 0,
          ease: 'none',
          duration: 0.3
        },
        0
      );
      flight.to(shape,
        {
          x: function () { return getFlightGeometry().endX; },
          y: function () { return getFlightGeometry().targetY; },
          rotation: 0,
          ease: 'none',
          duration: 0.7
        },
        0.3
      );

      Array.prototype.forEach.call(shape.querySelectorAll('.story-plane-trail'), function (trail) {
        var length = Math.ceil(trail.getTotalLength());
        var finalAlpha = trail.classList.contains('story-plane-trail--fine') ? 0.76 : 1;
        gsap.fromTo(trail,
          { strokeDasharray: length, strokeDashoffset: length, autoAlpha: 0 },
          {
            strokeDasharray: length,
            strokeDashoffset: 0,
            autoAlpha: finalAlpha,
            ease: 'none',
            scrollTrigger: {
              trigger: beat,
              endTrigger: finalBeat,
              containerAnimation: horizontalTween,
              start: 'left 88%',
              end: storyEndAlignment,
              scrub: 0.2,
              invalidateOnRefresh: true
            }
          });
      });
      return;
    }

    var isWindmill = shape.classList.contains('story-shape--windmill');
    var planeBeat = isWindmill ? paragraph.querySelector('.story-beat[data-story-beat-index="4"]') : null;
    var followsToPlane = Boolean(planeBeat && planeBeat !== beat);
    var finalShapeBeat = followsToPlane ? planeBeat : beat;

    function getBeatShapePosition(positionBeat) {
      var artRect = storyArt.getBoundingClientRect();
      var beatRect = (positionBeat || beat).getBoundingClientRect();
      var width = shape.offsetWidth || 88;
      var height = shape.offsetHeight || 88;
      return {
        x: beatRect.left - artRect.left + beatRect.width * 0.5 - width * 0.5,
        y: beatRect.top - artRect.top - height * 0.6 - 12,
        beatWidth: beatRect.width
      };
    }

    /* Windmill, rebuilt from scratch as one scrubbed timeline.
       Two explicit phases so the motion reads correctly:
         1. Pop in at beat 2 with a quick full turn.
         2. Keep spinning and travel to beat 4 while fully visible.
       Aligning each beat's center with the viewport keeps the shape visible
       while it enters and travels instead of animating offscreen. */
    if (isWindmill && followsToPlane) {
      var windmillStart = function () { return getBeatShapePosition(beat); };
      var windmillEnd = function () { return getBeatShapePosition(planeBeat); };
      var finalRotation = 2160;

      var windmillTl = gsap.timeline({
        scrollTrigger: {
          trigger: beat,
          endTrigger: planeBeat,
          containerAnimation: horizontalTween,
          start: 'center 50%',
          end: 'center 50%',
          scrub: true,
          invalidateOnRefresh: true,
          onLeave: function () {
            var end = windmillEnd();
            gsap.set(shape, {
              x: end.x,
              y: end.y + 8,
              rotation: finalRotation,
              scale: 1,
              autoAlpha: 1
            });
          },
          onLeaveBack: function () {
            var start = windmillStart();
            gsap.set(shape, {
              x: start.x,
              y: start.y,
              rotation: 0,
              scale: 0.72,
              autoAlpha: 0
            });
          }
        }
      });

      // Phase 1 — pop in at beat 2.
      windmillTl.fromTo(shape,
        {
          x: function () { return windmillStart().x; },
          y: function () { return windmillStart().y; },
          rotation: 0,
          scale: 0.72,
          autoAlpha: 0,
          transformOrigin: '50% 50%'
        },
        {
          x: function () { return windmillStart().x; },
          y: function () { return windmillStart().y; },
          rotation: 360,
          scale: 1,
          autoAlpha: 1,
          duration: 0.1,
          ease: 'power2.out'
        },
        0
      );

      // Phase 2 — spin and travel to beat 4, fully visible.
      windmillTl.to(shape,
        {
          x: function () { return windmillEnd().x; },
          y: function () { return windmillEnd().y + 8; },
          rotation: finalRotation,
          scale: 1,
          autoAlpha: 1,
          duration: 0.9,
          ease: 'none'
        },
        0.1
      );
      return;
    }

    var fromVars = {
      x: function () { return getBeatShapePosition(beat).x; },
      y: function () { return getBeatShapePosition(beat).y; },
      rotation: 0,
      scale: 1,
      autoAlpha: 0
    };
    var toVars = {
      x: function () {
        var position = getBeatShapePosition(finalShapeBeat);
        return position.x + Math.max(44, position.beatWidth * 0.18);
      },
      y: function () { return getBeatShapePosition(finalShapeBeat).y + 8; },
      scale: 1,
      rotation: 1440,
      autoAlpha: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: beat,
        containerAnimation: horizontalTween,
        start: 'left 88%',
        end: 'right 18%',
        scrub: true,
        invalidateOnRefresh: true,
        onEnter: function () { gsap.set(shape, { autoAlpha: 1 }); },
        onLeaveBack: function () { gsap.set(shape, { autoAlpha: 0 }); }
      }
    };

    gsap.fromTo(shape, fromVars, toVars);
  });
})();
