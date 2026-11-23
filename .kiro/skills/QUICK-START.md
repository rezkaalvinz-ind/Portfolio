# GSAP Quick Start Guide

## Instalasi

```bash
npm install gsap
```

## Basic Animation

```javascript
import gsap from 'gsap';

// Fade in element
gsap.to('.element', {
  opacity: 1,
  duration: 1,
  ease: 'power2.out'
});

// Slide from left
gsap.from('.element', {
  x: -100,
  opacity: 0,
  duration: 0.8
});
```

## Timeline Sequence

```javascript
const tl = gsap.timeline();

tl.to('.box1', { x: 100, duration: 1 })
  .to('.box2', { y: 100, duration: 1 })
  .to('.box3', { rotation: 360, duration: 1 });
```

## Scroll Animation

```javascript
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

gsap.to('.element', {
  scrollTrigger: {
    trigger: '.element',
    start: 'top center',
    end: 'bottom center',
    scrub: true,
    markers: true // untuk debugging
  },
  x: 500,
  rotation: 360
});
```

## React Integration

```jsx
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

function Component() {
  const container = useRef();

  useGSAP(() => {
    gsap.to('.box', { rotation: 360 });
  }, { scope: container });

  return <div ref={container}>
    <div className="box">Hello</div>
  </div>;
}
```

## Responsive Animations

```javascript
gsap.matchMedia().add({
  // Desktop
  "(min-width: 768px)": () => {
    gsap.to('.element', { x: 500 });
  },
  
  // Mobile
  "(max-width: 767px)": () => {
    gsap.to('.element', { x: 200 });
  }
});
```

## Stagger Multiple Elements

```javascript
gsap.to('.items', {
  y: -20,
  opacity: 1,
  duration: 0.5,
  stagger: 0.1, // delay 0.1s antar element
  ease: 'back.out'
});
```

## Common Eases

- `power1`, `power2`, `power3`, `power4` - smooth acceleration
- `back` - overshoot
- `elastic` - bounce
- `bounce` - bounce effect
- `circ` - circular
- `expo` - exponential

Tambahkan `.in`, `.out`, atau `.inOut`:
```javascript
ease: 'back.out'
ease: 'elastic.inOut'
```

## Utilities

```javascript
import { gsap } from 'gsap';

// Clamp value between min and max
const clamped = gsap.utils.clamp(0, 100, value);

// Map range
const mapped = gsap.utils.mapRange(0, 100, 0, 1, 50); // 0.5

// Random
const random = gsap.utils.random(0, 100);
const randomFromArray = gsap.utils.random(['red', 'blue', 'green']);

// Interpolate
const lerp = gsap.utils.interpolate(0, 100, 0.5); // 50
```

## Debugging

```javascript
// Log tween details
const tween = gsap.to('.element', { x: 100 });
console.log(tween.duration(), tween.progress());

// Kill animation
tween.kill();

// Pause/Resume
tween.pause();
tween.resume();
tween.reverse();
```

## Performance Tips

1. Animate transforms dan opacity (GPU accelerated)
2. Gunakan `will-change: transform` untuk performa lebih baik
3. Hindari animasi banyak element sekaligus tanpa stagger
4. Gunakan `gsap.set()` untuk instant changes tanpa tween
5. Kill tweens yang tidak diperlukan dengan `tween.kill()`

## Resources

- 📚 [GSAP Docs](https://greensock.com/docs/)
- 🎨 [ScrollTrigger Demos](https://greensock.com/st-demos/)
- 💚 [GSAP Forum](https://greensock.com/forums/)
- 📖 [Getting Started](https://greensock.com/get-started/)
