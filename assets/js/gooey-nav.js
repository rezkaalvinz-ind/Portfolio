/* GooeyNav — vanilla port of the React Bits component.
   "A navigation bar whose active pill melts into particles."
   Source: https://reactbits.dev/components/gooey-nav (MIT)

   Usage:
     var nav = window.GooeyNav(element, {
       items: [{ label: 'Home', href: '#top' }, ...],
       initialActiveIndex: 0,
       theme: 'dark',            // optional; follows the page theme when omitted
       size: 'md',
       frame: true,
       particleCount: 15,
       spread: 56,
       animationTime: 600,
       timeVariance: 300,
       gooeyness: 0.5,
       wobble: 0.5,
       hoverEffect: true,
       onChange: function (index, item) {}
     });

   When `items` is omitted the links already inside the element are used,
   so the nav keeps working without JavaScript and remains crawlable. */

(function () {
  'use strict';

  var THEMES = {
    dark: {
      '--gn-frame': 'rgba(38, 35, 46, 0.66)',
      '--gn-frame-edge': 'rgba(255, 255, 255, 0.08)',
      '--gn-frame-highlight': 'rgba(255, 255, 255, 0.07)',
      '--gn-frame-shadow': '0 22px 44px -20px rgba(0, 0, 0, 0.8), 0 6px 16px -8px rgba(0, 0, 0, 0.5)',
      '--gn-ink': '#f4f4f5',
      '--gn-muted': 'rgba(244, 244, 245, 0.62)'
    },
    light: {
      '--gn-frame': 'rgba(240, 240, 243, 0.8)',
      '--gn-frame-edge': 'rgba(24, 24, 27, 0.07)',
      '--gn-frame-highlight': 'rgba(255, 255, 255, 0.95)',
      '--gn-frame-shadow': '0 22px 44px -22px rgba(24, 24, 27, 0.3), 0 6px 16px -10px rgba(24, 24, 27, 0.16)',
      '--gn-ink': '#27272a',
      '--gn-muted': 'rgba(39, 39, 42, 0.62)'
    }
  };

  var PILLS = {
    dark: { color: '#f4f4f5', hover: 'rgba(255, 255, 255, 0.08)', shadow: 0.4 },
    light: { color: '#27272a', hover: 'rgba(24, 24, 27, 0.06)', shadow: 0.2 }
  };

  var SIZES = { sm: 'gooey-nav--sm', md: 'gooey-nav--md', lg: 'gooey-nav--lg' };

  var MAX_DROPS = 32;
  var MAX_PILLS = 4;
  var MARGIN = 72;

  var VERTEX = [
    '#version 300 es',
    'in vec2 aPosition;',
    'void main() {',
    '  gl_Position = vec4(aPosition, 0.0, 1.0);',
    '}',
    ''
  ].join('\n');

  var FRAGMENT = [
    '#version 300 es',
    'precision highp float;',
    '',
    'uniform vec2 uSize;',
    'uniform float uRatio;',
    'uniform vec4 uPills[' + MAX_PILLS + '];',
    'uniform vec4 uHover;',
    'uniform vec4 uDrops[' + MAX_DROPS + '];',
    'uniform vec2 uTails[' + MAX_DROPS + '];',
    'uniform vec3 uTints[' + MAX_DROPS + '];',
    'uniform int uCount;',
    'uniform float uSmooth;',
    'uniform vec3 uPill;',
    'uniform vec4 uHoverColor;',
    'uniform float uShadow;',
    '',
    'out vec4 outColor;',
    '',
    'float sdPill(vec2 p, vec4 box) {',
    '  vec2 extent = max(box.zw, vec2(0.0));',
    '  float r = min(extent.x, extent.y);',
    '  vec2 q = abs(p - box.xy) - extent + r;',
    '  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;',
    '}',
    '',
    'float sdCapsule(vec2 p, vec2 a, vec2 b, float r) {',
    '  vec2 pa = p - a;',
    '  vec2 ba = b - a;',
    '  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);',
    '  return length(pa - ba * h) - r;',
    '}',
    '',
    'vec4 blend(vec4 a, vec4 b, float k) {',
    '  float h = clamp(0.5 + 0.5 * (b.w - a.w) / k, 0.0, 1.0);',
    '  return vec4(mix(b.rgb, a.rgb, h), mix(b.w, a.w, h) - k * h * (1.0 - h));',
    '}',
    '',
    'vec4 field(vec2 p) {',
    '  vec4 shape = vec4(uPill, 1e5);',
    '  for (int i = 0; i < ' + MAX_PILLS + '; i++) {',
    '    vec4 pill = uPills[i];',
    '    if (pill.z <= 0.0) continue;',
    '    shape = blend(shape, vec4(uPill, sdPill(p, pill)), uSmooth);',
    '  }',
    '  for (int i = 0; i < ' + MAX_DROPS + '; i++) {',
    '    if (i >= uCount) break;',
    '    vec4 drop = uDrops[i];',
    '    if (drop.z <= 0.0) continue;',
    '    float d = sdCapsule(p, drop.xy, drop.xy - uTails[i], drop.z);',
    '    if (d > shape.w + uSmooth) continue;',
    '    shape = blend(shape, vec4(uTints[i], d), uSmooth);',
    '  }',
    '  return shape;',
    '}',
    '',
    'void main() {',
    '  vec2 p = vec2(gl_FragCoord.x, uSize.y * uRatio - gl_FragCoord.y) / uRatio;',
    '  vec4 shape = field(p);',
    '  float d = shape.w;',
    '  float aa = max(fwidth(d), 0.35);',
    '  float body = clamp(0.5 - d / aa, 0.0, 1.0);',
    '',
    '  vec2 grad = vec2(dFdx(d), -dFdy(d));',
    '  vec2 n = length(grad) > 0.0001 ? normalize(grad) : vec2(0.0, 1.0);',
    '  float rim = (1.0 - smoothstep(0.0, 1.6, -d)) * max(0.0, -n.y) * 0.3;',
    '  vec3 fill = mix(shape.rgb, vec3(1.0), rim) * (1.0 - 0.06 * max(0.0, n.y) * (1.0 - smoothstep(0.0, 6.0, -d)));',
    '',
    '  float lifted = field(p - vec2(0.0, 3.0)).w;',
    '  float shadow = (1.0 - smoothstep(-3.0, 9.0, lifted)) * uShadow * (1.0 - body);',
    '',
    '  float hover = clamp(0.5 - sdPill(p, uHover) / aa, 0.0, 1.0) * uHoverColor.a;',
    '',
    '  vec4 color = vec4(0.0, 0.0, 0.0, shadow);',
    '  color = vec4(uHoverColor.rgb * hover, hover) + color * (1.0 - hover);',
    '  color = vec4(fill * body, body) + color * (1.0 - body);',
    '  outColor = color;',
    '}',
    ''
  ].join('\n');

  function parse(value) {
    var match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(value).trim());
    if (match) {
      var hex = match[1].length === 3
        ? match[1].replace(/./g, function (digit) { return digit + digit; })
        : match[1];
      return [0, 2, 4].map(function (index) {
        return parseInt(hex.slice(index, index + 2), 16) / 255;
      }).concat(1);
    }
    var rgba = /rgba?\(([^)]+)\)/i.exec(String(value));
    if (rgba) {
      var parts = rgba[1].split(',').map(function (part) { return parseFloat(part); });
      return [parts[0] / 255, parts[1] / 255, parts[2] / 255, parts[3] == null ? 1 : parts[3]];
    }
    return [1, 1, 1, 1];
  }

  function contrastInk(rgb) {
    return (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2] > 0.55) ? '#18161d' : '#ffffff';
  }

  function clamp01(value) {
    return Math.min(1, Math.max(0, value));
  }

  function travelEase(t) {
    var x = clamp01(t);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function bezier(a, b, c, d, t) {
    var u = 1 - t;
    return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
  }

  function pillPath(x, y, w, h) {
    if (w <= 0.5 || h <= 0.5) return '';
    var r = Math.min(w, h) / 2;
    return 'M' + (x + r) + ',' + y +
      'H' + (x + w - r) +
      'A' + r + ',' + r + ' 0 0 1 ' + (x + w) + ',' + (y + r) +
      'V' + (y + h - r) +
      'A' + r + ',' + r + ' 0 0 1 ' + (x + w - r) + ',' + (y + h) +
      'H' + (x + r) +
      'A' + r + ',' + r + ' 0 0 1 ' + x + ',' + (y + h - r) +
      'V' + (y + r) +
      'A' + r + ',' + r + ' 0 0 1 ' + (x + r) + ',' + y +
      'Z';
  }

  function compile(gl, type, source) {
    var shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  }

  var UNIFORMS = [
    'uSize',
    'uRatio',
    'uPills',
    'uHover',
    'uDrops',
    'uTails',
    'uTints',
    'uCount',
    'uSmooth',
    'uPill',
    'uHoverColor',
    'uShadow'
  ];

  function build(gl) {
    var program = gl.createProgram();
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return null;
    }
    var uniforms = {};
    UNIFORMS.forEach(function (name) {
      uniforms[name] = gl.getUniformLocation(program, name);
    });
    var buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    return { program: program, uniforms: uniforms, buffer: buffer, position: gl.getAttribLocation(program, 'aPosition') };
  }

  function GooeyNav(host, options) {
    if (!host) return null;
    options = options || {};

    /* ---- read the source items ----------------------------------------- */
    var items = options.items ? options.items.slice() : [];
    if (!items.length) {
      Array.prototype.forEach.call(host.querySelectorAll('a, button'), function (el) {
        var label = (el.querySelector('.gooey-nav__label') || el).textContent || '';
        label = label.replace(/\s+/g, ' ').trim();
        if (!label) return;
        items.push({ label: label, href: el.getAttribute('href') || '' });
      });
    }
    if (!items.length) return null;

    var palette = options.theme;
    palette = palette === 'light' || palette === 'dark' ? palette : null;

    var current = Math.max(0, Math.min(
      Number(options.initialActiveIndex) || 0,
      items.length - 1
    ));

    var settings = {
      animationTime: options.animationTime == null ? 600 : options.animationTime,
      particleCount: options.particleCount == null ? 15 : options.particleCount,
      timeVariance: options.timeVariance == null ? 300 : options.timeVariance,
      spread: options.spread == null ? 56 : options.spread,
      gooeyness: options.gooeyness == null ? 0.5 : options.gooeyness,
      wobble: options.wobble == null ? 0.5 : options.wobble,
      hoverEffect: options.hoverEffect !== false,
      pillRgb: parse(PILLS.dark.color),
      tints: (options.colors || []).map(parse),
      hoverRgb: parse(PILLS.dark.hover),
      shadow: PILLS.dark.shadow
    };

    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var media = window.matchMedia('(prefers-color-scheme: dark)');

    var explicitTheme = function () {
      var value = document.documentElement.getAttribute('data-theme');
      return value === 'light' || value === 'dark' ? value : '';
    };

    var effectiveTheme = function () {
      return palette || (explicitTheme() || (media.matches ? 'dark' : 'light'));
    };

    /* ---- build the DOM -------------------------------------------------- */
    host.classList.add('gooey-nav', SIZES[options.size] || SIZES.md);
    if (options.frame !== false) host.classList.add('gooey-nav--framed');
    host.style.setProperty('--gn-pill', PILLS[effectiveTheme()].color);
    host.style.setProperty('--gn-active-ink', contrastInk(parse(PILLS[effectiveTheme()].color)));

    var rim = null;
    if (options.frame !== false) {
      rim = document.createElement('span');
      rim.className = 'gooey-nav__rim';
      rim.setAttribute('aria-hidden', 'true');
    }

    var stage = document.createElement('div');
    stage.className = 'gooey-nav__stage';

    var canvas = document.createElement('canvas');
    canvas.className = 'gooey-nav__canvas';
    canvas.setAttribute('aria-hidden', 'true');

    var fallback = document.createElement('span');
    fallback.className = 'gooey-nav__fallback';
    fallback.setAttribute('aria-hidden', 'true');

    var list = document.createElement('ul');
    list.className = 'gooey-nav__list';

    var overlay = document.createElement('ul');
    overlay.className = 'gooey-nav__list gooey-nav__list--active';
    overlay.setAttribute('aria-hidden', 'true');

    function makeLabel(item) {
      var label = document.createElement('span');
      label.className = 'gooey-nav__label';
      label.textContent = item.label;
      return label;
    }

    items.forEach(function (item, index) {
      var li = document.createElement('li');
      li.className = 'gooey-nav__item';
      li.setAttribute('data-gooey-index', String(index));
      if (index === current) li.setAttribute('data-active', '');

      var link;
      if (item.href) {
        link = document.createElement('a');
        link.href = item.href;
      } else {
        link = document.createElement('button');
        link.type = 'button';
      }
      link.className = 'gooey-nav__link';
      if (index === current) link.setAttribute('aria-current', 'page');
      if (item.icon) {
        var icon = document.createElement('span');
        icon.className = 'gooey-nav__icon';
        if (item.icon.nodeType) icon.appendChild(item.icon);
        else icon.innerHTML = item.icon;
        link.appendChild(icon);
      }
      link.appendChild(makeLabel(item));
      link.addEventListener('click', function (event) {
        if (!item.href || item.href === '#') event.preventDefault();
        select(index);
      });
      li.appendChild(link);
      list.appendChild(li);

      var ghost = document.createElement('li');
      ghost.className = 'gooey-nav__item';
      var ghostLink = document.createElement('span');
      ghostLink.className = 'gooey-nav__link';
      if (item.icon) {
        var ghostIcon = document.createElement('span');
        ghostIcon.className = 'gooey-nav__icon';
        if (item.icon.nodeType) ghostIcon.appendChild(item.icon.cloneNode(true));
        else ghostIcon.innerHTML = item.icon;
        ghostLink.appendChild(ghostIcon);
      }
      ghostLink.appendChild(makeLabel(item));
      ghost.appendChild(ghostLink);
      overlay.appendChild(ghost);
    });

    while (host.firstChild) host.removeChild(host.firstChild);
    if (rim) host.appendChild(rim);
    host.appendChild(stage);
    stage.appendChild(canvas);
    stage.appendChild(fallback);
    stage.appendChild(list);
    stage.appendChild(overlay);

    /* ---- palette -------------------------------------------------------- */
    function applyPalette() {
      var theme = effectiveTheme();
      var vars = THEMES[theme];
      Object.keys(vars).forEach(function (key) {
        host.style.setProperty(key, vars[key]);
      });
      host.style.setProperty('--gn-pill', PILLS[theme].color);
      host.style.setProperty('--gn-active-ink', contrastInk(parse(PILLS[theme].color)));
      settings.pillRgb = parse(PILLS[theme].color);
      settings.hoverRgb = parse(PILLS[theme].hover);
      settings.shadow = PILLS[theme].shadow;
      if (engine) engine.refresh();
    }

    function select(index) {
      index = Math.max(0, Math.min(items.length - 1, index));
      if (index === current) return;
      current = index;
      Array.prototype.forEach.call(list.children, function (li, i) {
        if (i === current) li.setAttribute('data-active', '');
        else li.removeAttribute('data-active');
        var link = li.querySelector('.gooey-nav__link');
        if (!link) return;
        if (i === current) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
      if (engine) engine.go(current);
      if (typeof options.onChange === 'function') options.onChange(current, items[current]);
    }

    /* ---- WebGL engine --------------------------------------------------- */
    var gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
    var pipeline = gl ? build(gl) : null;
    fallback.style.display = pipeline ? 'none' : 'block';
    canvas.style.display = pipeline ? 'block' : 'none';

    var view = { width: 0, height: 0 };
    var marginX = MARGIN;
    var marginY = MARGIN;
    var rects = [];
    var target = -1;
    var pills = new Map();
    var drops = [];
    var hover = { x: 0, y: 0, w: 0, h: 0, alpha: 0, index: -1 };
    var pillData = new Float32Array(MAX_PILLS * 4);
    var dropData = new Float32Array(MAX_DROPS * 4);
    var tailData = new Float32Array(MAX_DROPS * 2);
    var tintData = new Float32Array(MAX_DROPS * 3);
    var raf = 0;
    var last = 0;
    var disposed = false;

    function measure() {
      var box = stage.getBoundingClientRect();
      var ratio = Math.min(window.devicePixelRatio || 1, 2);
      view.width = box.width;
      view.height = box.height;
      /* the mobile menu is a full-width panel: keep the canvas inside the
         viewport horizontally so it cannot widen the layout, while the
         vertical margin still gives particles room above and below */
      var narrow = window.matchMedia('(max-width: 767px)').matches;
      marginX = narrow ? 0 : MARGIN;
      marginY = MARGIN;
      var outerWidth = box.width + marginX * 2;
      var outerHeight = box.height + marginY * 2;
      canvas.style.left = -marginX + 'px';
      canvas.style.top = -marginY + 'px';
      canvas.style.width = outerWidth + 'px';
      canvas.style.height = outerHeight + 'px';
      var width = Math.max(1, Math.round(outerWidth * ratio));
      var height = Math.max(1, Math.round(outerHeight * ratio));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      rects = Array.prototype.map.call(list.children, function (item) {
        var rect = item.getBoundingClientRect();
        return { x: rect.left - box.left, y: rect.top - box.top, w: rect.width, h: rect.height };
      });
    }

    function trace(boxes, blobs, smooth) {
      var field = function (x, y) {
        var d = 1e5;
        var merge = function (value) {
          var h = clamp01(0.5 + (0.5 * (value - d)) / smooth);
          d = value + (d - value) * h - smooth * h * (1 - h);
        };
        for (var b = 0; b < boxes.length; b++) {
          var box = boxes[b];
          var r = Math.min(box.hw, box.hh);
          var qx = Math.abs(x - box.cx) - box.hw + r;
          var qy = Math.abs(y - box.cy) - box.hh + r;
          merge(Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r);
        }
        for (var i = 0; i < blobs.length; i++) {
          var blob = blobs[i];
          var px = x - blob.x;
          var py = y - blob.y;
          var bx = -blob.tx;
          var by = -blob.ty;
          var span = bx * bx + by * by;
          var h = span > 0.0001 ? clamp01((px * bx + py * by) / span) : 0;
          var value = Math.hypot(px - bx * h, py - by * h) - blob.r;
          if (value > d + smooth) continue;
          merge(value);
        }
        return d;
      };
      var step = 2;
      var parts = [];
      for (var y = 0; y < view.height; y += 1) {
        var cy = y + 0.5;
        var previous = field(0, cy);
        var start = previous < 0 ? 0 : null;
        for (var x = step; x <= view.width + step; x += step) {
          var value = field(Math.min(x, view.width), cy);
          if ((previous < 0) !== (value < 0)) {
            var cross = x - step + (step * previous) / (previous - value);
            if (value < 0) start = cross;
            else if (start !== null) {
              parts.push('M' + start.toFixed(1) + ',' + y + 'H' + cross.toFixed(1) + 'V' + (y + 1) + 'H' + start.toFixed(1) + 'Z');
              start = null;
            }
          }
          previous = value;
        }
        if (start !== null) parts.push('M' + start.toFixed(1) + ',' + y + 'H' + view.width + 'V' + (y + 1) + 'H' + start.toFixed(1) + 'Z');
      }
      return parts.join('');
    }

    function pill(index) {
      if (!pills.has(index)) pills.set(index, { mass: 0, scale: 0, velocity: 0, outgoing: 0 });
      return pills.get(index);
    }

    function shape(index, amount) {
      var rect = rects[index];
      if (!rect || amount <= 0.002) return null;
      var h = rect.h * Math.min(1.08, 0.42 + 0.58 * Math.sqrt(Math.max(0, amount)));
      var w = Math.max(h, rect.w * Math.pow(Math.max(0, amount), 0.75));
      return { x: rect.x + rect.w / 2 - w / 2, y: rect.y + rect.h / 2 - h / 2, w: w, h: h };
    }

    function plan(drop, index, now, fresh) {
      var rect = rects[index];
      if (!rect) return;
      var reach = Math.max(0, settings.spread);
      var ex = rect.x + rect.w / 2 + (Math.random() - 0.5) * rect.w * 0.45;
      var ey = rect.y + rect.h / 2 + (Math.random() - 0.5) * rect.h * 0.2;
      var base = Math.max(0.15, settings.animationTime / 1000);
      var variance = (Math.random() - 0.5) * (Math.max(0, settings.timeVariance) / 1000);
      var duration = Math.max(0.15, base * (0.62 + Math.random() * 0.32) + variance * 0.6);
      var out = Math.random() * Math.PI * 2;
      var into = Math.random() * Math.PI * 2;
      var burst = reach * (0.7 + Math.random() * 0.6);
      var swing = reach * (0.55 + Math.random() * 0.55);
      var carry = Math.min(duration / 3, 0.12);
      drop.index = index;
      drop.start = now;
      drop.duration = duration;
      drop.path = [
        drop.x,
        drop.y,
        fresh ? drop.x + Math.cos(out) * burst * 1.6 : drop.x + drop.vx * carry,
        fresh ? drop.y + Math.sin(out) * burst * 1.6 : drop.y + drop.vy * carry,
        ex + Math.cos(into) * swing * 1.5,
        ey + Math.sin(into) * swing * 1.5,
        ex,
        ey
      ];
    }

    function emit(from, to, now) {
      var source = pills.get(from);
      var rect = rects[from];
      if (!source || !rect || !rects[to]) return;
      var available = source.mass - source.outgoing;
      if (available <= 0.002) return;
      var room = MAX_DROPS - drops.length;
      var count = Math.min(room, Math.max(1, Math.round(Math.max(1, settings.particleCount) * available)));
      if (count <= 0) return;
      var windowMs = Math.max(0.15, settings.animationTime / 1000) * 0.16;
      for (var i = 0; i < count; i++) {
        var mass = available / count;
        source.outgoing += mass;
        drops.push({
          x: rect.x + rect.w / 2 + (Math.random() - 0.5) * rect.w * 0.6,
          y: rect.y + rect.h / 2 + (Math.random() - 0.5) * rect.h * 0.3,
          vx: 0,
          vy: 0,
          mass: mass,
          size: 0.8 + Math.random() * 0.4,
          given: 0,
          source: from,
          index: to,
          leave: now + Math.random() * windowMs * 1000,
          emerged: 0,
          absorbed: 0,
          state: 'waiting',
          tint: settings.tints.length ? settings.tints[Math.floor(Math.random() * settings.tints.length)] : null
        });
      }
    }

    function render() {
      var height = rects[target] ? rects[target].h : rects[0] ? rects[0].h : 36;
      var smooth = height * (0.18 + 0.5 * clamp01(settings.gooeyness));
      var boxes = [];
      var blobs = [];
      pills.forEach(function (state, index) {
        var box = shape(index, state.scale);
        if (box) boxes.push({ cx: box.x + box.w / 2, cy: box.y + box.h / 2, hw: box.w / 2, hh: box.h / 2 });
      });
      for (var i = 0; i < drops.length; i++) {
        var drop = drops[i];
        if (drop.state === 'waiting') continue;
        var radius = 0.26 * height * drop.size * Math.min(drop.emerged, 1 - drop.absorbed);
        if (radius <= 0.05) continue;
        var speed = Math.hypot(drop.vx, drop.vy);
        var length = Math.min(radius * 1.1, speed * 0.018);
        blobs.push({
          x: drop.x,
          y: drop.y,
          r: radius,
          tx: speed > 0.01 ? (drop.vx / speed) * length : 0,
          ty: speed > 0.01 ? (drop.vy / speed) * length : 0,
          tint: drop.tint
        });
      }

      var settledPill = boxes.length === 1 && !blobs.length;
      if (settledPill) {
        var settled = boxes[0];
        overlay.style.clipPath = "path('" + pillPath(settled.cx - settled.hw, settled.cy - settled.hh, settled.hw * 2, settled.hh * 2) + "')";
      } else {
        overlay.style.clipPath = "path('" + (trace(boxes, blobs, smooth) || 'M0,0Z') + "')";
      }
      overlay.style.visibility = 'visible';

      if (!pipeline || !gl) {
        var box = shape(target, 1);
        if (box) {
          fallback.style.transform = 'translate(' + box.x.toFixed(2) + 'px, ' + box.y.toFixed(2) + 'px)';
          fallback.style.width = box.w + 'px';
          fallback.style.height = box.h + 'px';
        }
        fallback.style.opacity = box ? '1' : '0';
        return;
      }

      var slot = 0;
      for (var b = 0; b < boxes.length; b++) {
        if (slot >= MAX_PILLS) break;
        var item = boxes[b];
        pillData[slot * 4] = item.cx + marginX;
        pillData[slot * 4 + 1] = item.cy + marginY;
        pillData[slot * 4 + 2] = item.hw;
        pillData[slot * 4 + 3] = item.hh;
        slot += 1;
      }
      pillData.fill(0, slot * 4);
      var count = 0;
      for (var d = 0; d < blobs.length; d++) {
        if (count >= MAX_DROPS) break;
        var blob = blobs[d];
        dropData[count * 4] = blob.x + marginX;
        dropData[count * 4 + 1] = blob.y + marginY;
        dropData[count * 4 + 2] = blob.r;
        dropData[count * 4 + 3] = 0;
        tailData[count * 2] = blob.tx;
        tailData[count * 2 + 1] = blob.ty;
        var tint = blob.tint || settings.pillRgb;
        tintData[count * 3] = tint[0];
        tintData[count * 3 + 1] = tint[1];
        tintData[count * 3 + 2] = tint[2];
        count += 1;
      }

      var program = pipeline.program;
      var uniforms = pipeline.uniforms;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, pipeline.buffer);
      gl.enableVertexAttribArray(pipeline.position);
      gl.vertexAttribPointer(pipeline.position, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(uniforms.uSize, view.width + marginX * 2, view.height + marginY * 2);
      gl.uniform1f(uniforms.uRatio, canvas.width / Math.max(1, view.width + marginX * 2));
      gl.uniform4fv(uniforms.uPills, pillData);
      gl.uniform4f(uniforms.uHover, hover.x + marginX, hover.y + marginY, hover.w / 2, hover.h / 2);
      gl.uniform4fv(uniforms.uDrops, dropData);
      gl.uniform2fv(uniforms.uTails, tailData);
      gl.uniform3fv(uniforms.uTints, tintData);
      gl.uniform1i(uniforms.uCount, count);
      gl.uniform1f(uniforms.uSmooth, smooth);
      gl.uniform3f(uniforms.uPill, settings.pillRgb[0], settings.pillRgb[1], settings.pillRgb[2]);
      gl.uniform4f(uniforms.uHoverColor, settings.hoverRgb[0], settings.hoverRgb[1], settings.hoverRgb[2], settings.hoverRgb[3] * hover.alpha);
      gl.uniform1f(uniforms.uShadow, settings.shadow);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    function frame(now) {
      raf = 0;
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      var emergeTime = 0.09;
      var absorbTime = 0.12;

      for (var i = drops.length - 1; i >= 0; i--) {
        var drop = drops[i];
        if (drop.state === 'waiting') {
          if (now < drop.leave) continue;
          drop.state = 'flying';
          plan(drop, drop.index, now, true);
        }
        if (drop.state === 'flying') {
          drop.emerged = Math.min(1, drop.emerged + dt / emergeTime);
          var source = pills.get(drop.source);
          if (source && drop.given < drop.mass) {
            var step = Math.min(drop.mass * (dt / emergeTime), drop.mass - drop.given);
            source.mass = Math.max(0, source.mass - step);
            source.outgoing = Math.max(0, source.outgoing - step);
            drop.given += step;
          }
          var t = clamp01((now - drop.start) / 1000 / drop.duration);
          var eased = travelEase(t);
          var path = drop.path;
          var x = bezier(path[0], path[2], path[4], path[6], eased);
          var y = bezier(path[1], path[3], path[5], path[7], eased);
          if (dt > 0) {
            drop.vx = (x - drop.x) / dt;
            drop.vy = (y - drop.y) / dt;
          }
          drop.x = x;
          drop.y = y;
          if (t >= 1) drop.state = 'absorbing';
        }
        if (drop.state === 'absorbing') {
          var absorbStep = Math.min(1 - drop.absorbed, dt / absorbTime);
          drop.absorbed += absorbStep;
          drop.vx *= 0.8;
          drop.vy *= 0.8;
          var hostPill = pill(drop.index);
          hostPill.mass = Math.min(1, hostPill.mass + drop.mass * absorbStep);
          if (drop.absorbed >= 1) drops.splice(i, 1);
        }
      }

      var zeta = reduced ? 1 : 1 - 0.72 * clamp01(settings.wobble);
      var omega = 26;
      var steps = Math.max(1, Math.ceil(dt / (1 / 240)));
      var h = dt / steps;
      pills.forEach(function (state, index) {
        for (var n = 0; n < steps; n++) {
          state.velocity += (omega * omega * (state.mass - state.scale) - 2 * zeta * omega * state.velocity) * h;
          state.scale += state.velocity * h;
        }
        if (index !== target && state.mass <= 0.002 && state.outgoing <= 0.002 && Math.abs(state.scale) < 0.004) {
          pills.delete(index);
        }
      });

      if (hover.index >= 0 && rects[hover.index]) {
        var rect = rects[hover.index];
        var k = 1 - Math.exp(-dt / 0.06);
        hover.x += (rect.x + rect.w / 2 - hover.x) * k;
        hover.y += (rect.y + rect.h / 2 - hover.y) * k;
        hover.w += (rect.w - hover.w) * k;
        hover.h += (rect.h - hover.h) * k;
      }
      var hoverGoal = settings.hoverEffect && hover.index >= 0 && hover.index !== target ? 1 : 0;
      hover.alpha += (hoverGoal - hover.alpha) * (1 - Math.exp(-dt / 0.08));

      render();

      var hostState = pills.get(target);
      var resting =
        drops.length === 0 &&
        pills.size === 1 &&
        hostState &&
        Math.abs(hostState.mass - hostState.scale) < 0.0008 &&
        Math.abs(hostState.velocity) < 0.004;
      var hoverRect = rects[hover.index];
      var hovering =
        Math.abs(hoverGoal - hover.alpha) > 0.003 ||
        (hoverRect && Math.abs(hoverRect.x + hoverRect.w / 2 - hover.x) + Math.abs(hoverRect.w - hover.w) > 0.1);
      if (!resting || hovering) {
        raf = requestAnimationFrame(frame);
      } else {
        hostState.mass = 1;
        hostState.scale = 1;
        hostState.velocity = 0;
        hover.alpha = hoverGoal;
        render();
      }
    }

    function wake() {
      if (raf || disposed) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }

    function settle(index) {
      pills.clear();
      drops.length = 0;
      target = index;
      var state = pill(index);
      state.mass = 1;
      state.scale = 1;
      state.velocity = 0;
      render();
    }

    function go(index, animate) {
      if (index === target) return;
      if (!rects[index] || !animate || reduced || target < 0) {
        settle(index);
        return;
      }
      var now = performance.now();
      target = index;
      pill(index);
      drops.forEach(function (drop) {
        drop.index = index;
        if (drop.state === 'flying') plan(drop, index, now, false);
        if (drop.state === 'absorbing') {
          drop.state = 'flying';
          drop.mass *= 1 - drop.absorbed;
          drop.absorbed = 0;
          plan(drop, index, now, false);
        }
      });
      Array.from(pills.keys()).forEach(function (from) {
        if (from !== index) emit(from, index, now);
      });
      wake();
    }

    function onOver(event) {
      var item = event.target.closest('[data-gooey-index]');
      if (!item || !list.contains(item)) return;
      var index = Number(item.getAttribute('data-gooey-index'));
      var rect = rects[index];
      if (!rect) return;
      if (hover.alpha < 0.01) {
        hover.x = rect.x + rect.w / 2;
        hover.y = rect.y + rect.h / 2;
        hover.w = rect.w;
        hover.h = rect.h;
      }
      hover.index = index;
      wake();
    }

    function onLeave() {
      hover.index = -1;
      wake();
    }

    var resizeObserver = new ResizeObserver(function () {
      measure();
      if (!drops.length) settle(target < 0 ? current : target);
      else render();
    });
    resizeObserver.observe(stage);
    resizeObserver.observe(list);

    list.addEventListener('pointerover', onOver);
    list.addEventListener('pointerleave', onLeave);

    measure();
    settle(current);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        if (disposed) return;
        measure();
        if (!drops.length) settle(target);
      });
    }

    var engine = {
      go: function (index) { go(index, true); },
      refresh: function () { measure(); render(); wake(); },
      destroy: function () {
        disposed = true;
        cancelAnimationFrame(raf);
        resizeObserver.disconnect();
        list.removeEventListener('pointerover', onOver);
        list.removeEventListener('pointerleave', onLeave);
        if (gl && pipeline) {
          gl.deleteBuffer(pipeline.buffer);
          gl.deleteProgram(pipeline.program);
        }
      }
    };

    /* ---- theme sync ----------------------------------------------------- */
    applyPalette();
    var themeObserver = new MutationObserver(function () {
      applyPalette();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    media.addEventListener('change', function () {
      if (!explicitTheme()) applyPalette();
    });

    var api = {
      select: function (index) { select(index); },
      refresh: function () { engine.refresh(); },
      destroy: function () {
        themeObserver.disconnect();
        engine.destroy();
      }
    };

    return api;
  }

  window.GooeyNav = GooeyNav;
})();
