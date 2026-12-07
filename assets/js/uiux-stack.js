/* Interactive stacks for the UI/UX screen collections. */
(function () {
  'use strict';

  var stacks = document.querySelectorAll('[data-uiux-stack]');
  if (!stacks.length) return;

  Array.prototype.forEach.call(stacks, initializeStack);

  function initializeStack(stack) {
    var cards = Array.prototype.slice.call(stack.querySelectorAll('[data-uiux-stack-card]'));
    var status = stack.parentElement.querySelector('[data-uiux-stack-status]');
    var gesture = null;
    var animating = false;
    var ignoreClickUntil = 0;
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var SWIPE_DISTANCE = 68;
    var FLICK_DISTANCE = 34;
    var FLICK_SPEED = 0.55;
    var EXIT_DURATION = 360;
    var RETURN_DURATION = 240;
    var STACK_DURATION = 320;

    if (!cards.length) return;

    function update() {
      cards.forEach(function (card, index) {
        var isFront = index === 0;
        var isNext = index === 1;
        var title = card.getAttribute('data-screen-title') || 'UI/UX screen';

        card.style.zIndex = String(cards.length - index);
        card.classList.toggle('is-front', isFront);
        card.classList.toggle('is-next', isNext);
        card.tabIndex = isFront ? 0 : -1;
        card.setAttribute('aria-hidden', String(!isFront));
        card.setAttribute('aria-label', title + ' screen. ' + (isFront
          ? 'Drag or swipe sideways to reveal the next screen, or activate to continue.'
          : 'Position ' + (index + 1) + ' in the screen sequence.'));
      });

      if (status) {
        var topTitle = cards[0].getAttribute('data-screen-title') || 'UI/UX screen';
        status.textContent = 'Showing ' + topTitle + ' · ' + cards.length + ' screens. Swipe or drag sideways to continue.';
      }
    }

    function clearDrag(card) {
      card.classList.remove('is-dragging');
      card.style.removeProperty('--drag-x');
      card.style.removeProperty('--drag-y');
      card.style.removeProperty('--drag-rotation');
      card.style.removeProperty('opacity');
    }

    function returnToStack(card, moved) {
      card.classList.remove('is-dragging');
      if (moved) card.classList.add('is-returning');
      card.style.removeProperty('--drag-x');
      card.style.removeProperty('--drag-y');
      card.style.removeProperty('--drag-rotation');
      card.style.removeProperty('opacity');

      if (moved) {
        window.setTimeout(function () {
          card.classList.remove('is-returning');
          stack.classList.remove('is-previewing');
        }, reducedMotion ? 0 : RETURN_DURATION);
      } else {
        stack.classList.remove('is-previewing');
      }
    }

    function finishSend(card, moveFocus) {
      card.classList.remove('is-stacking');
      card.style.removeProperty('--send-x');
      card.style.removeProperty('--send-rotation');
      stack.classList.remove('is-previewing');
      animating = false;

      if (moveFocus && cards[0].focus) {
        try { cards[0].focus({ preventScroll: true }); } catch (_) { cards[0].focus(); }
      }
    }

    function sendToBack(card, direction, moveFocus) {
      if (animating || cards[0] !== card) return;

      animating = true;
      stack.classList.add('is-previewing');
      clearDrag(card);
      card.classList.add('is-sending');
      var exitDirection = direction || 1;
      card.style.setProperty('--send-x', (exitDirection * Math.max(stack.clientWidth, 340)) + 'px');
      card.style.setProperty('--send-rotation', (exitDirection * 18) + 'deg');

      window.setTimeout(function () {
        card.classList.remove('is-sending');
        cards.push(cards.shift());
        cards.forEach(function (item) { stack.appendChild(item); });
        update();

        if (reducedMotion) {
          finishSend(card, moveFocus);
          return;
        }

        card.classList.add('is-stacking');
        window.setTimeout(function () { finishSend(card, moveFocus); }, STACK_DURATION);
      }, reducedMotion ? 0 : EXIT_DURATION);
    }

    function onPointerDown(event, card) {
      if (animating || cards[0] !== card || !event.isPrimary || card.classList.contains('is-returning')) return;
      if (event.button !== undefined && event.button !== 0) return;

      gesture = {
        card: card,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        startTime: event.timeStamp
      };
      stack.classList.add('is-previewing');
      card.classList.add('is-dragging');
      try { card.setPointerCapture(event.pointerId); } catch (_) { /* capture may be unavailable */ }
    }

    function onPointerMove(event, card) {
      if (!gesture || gesture.card !== card || gesture.pointerId !== event.pointerId) return;

      var dx = event.clientX - gesture.startX;
      var dy = event.clientY - gesture.startY;
      var rotation = Math.max(-12, Math.min(12, dx * 0.045));

      card.style.setProperty('--drag-x', dx.toFixed(0) + 'px');
      card.style.setProperty('--drag-y', (dy * 0.18).toFixed(0) + 'px');
      card.style.setProperty('--drag-rotation', rotation.toFixed(1) + 'deg');
      card.style.opacity = String(Math.max(0.62, 1 - Math.abs(dx) / 700));
    }

    function onPointerUp(event, card, canceled) {
      if (!gesture || gesture.card !== card || gesture.pointerId !== event.pointerId) return;

      var dx = event.clientX - gesture.startX;
      var dy = event.clientY - gesture.startY;
      var elapsed = event.timeStamp - gesture.startTime;
      if (!isFinite(elapsed) || elapsed <= 0) elapsed = 1;
      var speed = Math.abs(dx) / elapsed;
      var horizontal = Math.abs(dx) > Math.abs(dy) * 1.15;
      var shouldSend = !canceled && horizontal && (
        Math.abs(dx) >= SWIPE_DISTANCE ||
        (Math.abs(dx) >= FLICK_DISTANCE && speed >= FLICK_SPEED)
      );
      gesture = null;

      if (shouldSend) {
        ignoreClickUntil = Date.now() + 500;
        sendToBack(card, dx > 0 ? 1 : -1, document.activeElement === card);
        return;
      }

      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) ignoreClickUntil = Date.now() + 350;
      returnToStack(card, Math.abs(dx) > 2 || Math.abs(dy) > 2);
    }

    cards.forEach(function (card) {
      var image = card.querySelector('img');
      if (image) image.draggable = false;
      card.addEventListener('dragstart', function (event) { event.preventDefault(); });
      card.addEventListener('pointerdown', function (event) { onPointerDown(event, card); });
      card.addEventListener('pointermove', function (event) { onPointerMove(event, card); });
      card.addEventListener('pointerup', function (event) { onPointerUp(event, card, false); });
      card.addEventListener('pointercancel', function (event) { onPointerUp(event, card, true); });
      card.addEventListener('click', function () {
        if (Date.now() < ignoreClickUntil || animating || cards[0] !== card) return;
        sendToBack(card, 1, document.activeElement === card);
      });
    });

    stack.classList.add('is-ready');
    update();
  }
})();
