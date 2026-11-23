# GSAP Integration untuk Portfolio Rezka Alfin Maulana

## Overview

Panduan implementasi GSAP untuk meningkatkan animasi portfolio yang sudah ada dengan transitions yang smooth dan engaging.

## Current Structure

- **index.html** - Portfolio dengan sections: hero, work, about, experience, contact
- **assets/js/main.js** - JavaScript utama
- **assets/js/tech-text.js** - Text animations
- **assets/js/gooey-nav.js** - Navigation effects
- **assets/css/styles.css** - Styling

## Recommended GSAP Enhancements

### 1. Hero Section Animation

**Goal:** Animasi entrance untuk hero word dan caption

```javascript
import gsap from 'gsap';

// Hero word entrance
gsap.from('.hero__word-text', {
  y: 100,
  opacity: 0,
  duration: 1.2,
  ease: 'power3.out',
  delay: 0.3
});

// Hero captions stagger
gsap.from('.hero__caption', {
  y: 30,
  opacity: 0,
  duration: 0.8,
  stagger: 0.15,
  ease: 'power2.out',
  delay: 0.8
});

// Social links entrance
gsap.from('.social li', {
  scale: 0,
  opacity: 0,
  duration: 0.6,
  stagger: 0.1,
  ease: 'back.out(1.7)',
  delay: 1.2
});
```

### 2. Scroll-Triggered Reveals

**Goal:** Reveal sections saat user scroll

```javascript
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

// Generic reveal untuk semua .reveal elements
gsap.utils.toArray('.reveal').forEach(element => {
  gsap.from(element, {
    scrollTrigger: {
      trigger: element,
      start: 'top 85%',
      end: 'top 60%',
      toggleActions: 'play none none reverse'
    },
    y: 60,
    opacity: 0,
    duration: 1,
    ease: 'power3.out'
  });
});
```

### 3. Work Grid Cards Animation

**Goal:** Cards muncul dengan stagger effect

```javascript
// Work cards entrance dengan stagger
gsap.from('.card', {
  scrollTrigger: {
    trigger: '.work-grid',
    start: 'top 80%'
  },
  y: 80,
  opacity: 0,
  duration: 0.8,
  stagger: {
    amount: 0.6,
    from: 'start'
  },
  ease: 'power2.out'
});

// Card hover effect (optional)
const cards = document.querySelectorAll('.card');
cards.forEach(card => {
  card.addEventListener('mouseenter', () => {
    gsap.to(card, {
      y: -8,
      duration: 0.3,
      ease: 'power2.out'
    });
  });
  
  card.addEventListener('mouseleave', () => {
    gsap.to(card, {
      y: 0,
      duration: 0.3,
      ease: 'power2.out'
    });
  });
});
```

### 4. Marquee Strip Animation

**Goal:** Smooth continuous scrolling untuk strip

```javascript
// Infinite horizontal scroll
const stripTrack = document.querySelector('.strip__track');

gsap.to(stripTrack, {
  x: '-50%',
  duration: 20,
  repeat: -1,
  ease: 'none'
});
```

### 5. Timeline Items Stagger

**Goal:** Experience timeline muncul satu per satu

```javascript
gsap.from('.timeline li', {
  scrollTrigger: {
    trigger: '.timeline',
    start: 'top 75%'
  },
  x: -60,
  opacity: 0,
  duration: 0.7,
  stagger: 0.15,
  ease: 'power2.out'
});
```

### 6. Filter Animation

**Goal:** Smooth transition saat filter projects

```javascript
const filterButtons = document.querySelectorAll('[data-filter]');
const workGrid = document.querySelector('[data-work-grid]');

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    const cards = workGrid.querySelectorAll('.card');
    
    cards.forEach(card => {
      const category = card.dataset.category;
      const shouldShow = filter === 'all' || category.includes(filter);
      
      if (shouldShow) {
        gsap.to(card.parentElement, {
          opacity: 1,
          scale: 1,
          duration: 0.5,
          ease: 'power2.out',
          onStart: () => {
            card.parentElement.style.display = '';
          }
        });
      } else {
        gsap.to(card.parentElement, {
          opacity: 0,
          scale: 0.9,
          duration: 0.3,
          ease: 'power2.in',
          onComplete: () => {
            card.parentElement.style.display = 'none';
          }
        });
      }
    });
  });
});
```

### 7. Smooth Scroll Navigation

**Goal:** Smooth scroll ke sections

```javascript
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
gsap.registerPlugin(ScrollToPlugin);

// Smooth scroll untuk navigation
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    
    if (target) {
      gsap.to(window, {
        duration: 1,
        scrollTo: {
          y: target,
          offsetY: 80 // header height
        },
        ease: 'power3.inOut'
      });
    }
  });
});
```

### 8. Reduced Motion Support

**Goal:** Respect prefers-reduced-motion

```javascript
gsap.matchMedia().add('(prefers-reduced-motion: reduce)', () => {
  // Disable atau simplify animations
  gsap.globalTimeline.timeScale(100); // instant animations
});
```

## Installation Steps

### 1. Install GSAP

```bash
npm install gsap
```

### 2. Create New Animation File

Create `assets/js/gsap-animations.js`:

```javascript
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

// Initialize all animations here
export function initAnimations() {
  // Hero animations
  initHeroAnimations();
  
  // Scroll reveals
  initScrollReveals();
  
  // Work grid
  initWorkGrid();
  
  // Timeline
  initTimeline();
  
  // Smooth scroll
  initSmoothScroll();
  
  // Reduced motion
  initReducedMotion();
}

function initHeroAnimations() { /* ... */ }
function initScrollReveals() { /* ... */ }
// ... other functions
```

### 3. Update index.html

```html
<script type="module" src="assets/js/gsap-animations.js"></script>
```

## Performance Considerations

1. **Use will-change sparingly**: Only apply to animating elements
2. **Lazy load ScrollTrigger**: Only register when needed
3. **Kill unnecessary tweens**: Clean up on navigation
4. **Batch DOM reads**: Use ScrollTrigger.batch() for multiple items
5. **GPU acceleration**: Prefer transforms over position changes

## Testing Checklist

- [ ] Animations work on page load
- [ ] Scroll triggers fire correctly
- [ ] Filters transition smoothly
- [ ] Smooth scroll navigation works
- [ ] Reduced motion preference respected
- [ ] Mobile performance is acceptable
- [ ] No layout shift during animations
- [ ] Keyboard navigation not broken

## Browser Support

GSAP supports all modern browsers and IE11 (with polyfills). For optimal performance:

- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support (may need prefixes for some CSS)
- Mobile: Full support with touch events

## Resources

- [GSAP Docs](https://greensock.com/docs/)
- [ScrollTrigger Demos](https://greensock.com/st-demos/)
- [Performance Tips](https://greensock.com/docs/v3/GSAP/gsap.ticker)

---

**Next Steps:**
1. Install GSAP: `npm install gsap`
2. Copy code snippets to your project
3. Test each animation individually
4. Adjust timing/easing to match brand feel
5. Test on multiple devices
