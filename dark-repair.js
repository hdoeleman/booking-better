// Repairs what is left light or unreadable on a page that color-mode.js made dark. Booking.com has
// parts with fixed colours that its dark theme does not change, on more pages than dark.css can
// name. They are recognised by their colours: elements with a nearly white background, and text and
// icons with too little contrast with a dark background. The elements get an attribute, and dark.css
// holds the colours for it.
(() => {
  const root = document.documentElement;
  // On elements with a light background: "", or "clear" for a field on a surface that is dark already.
  const SURFACE = 'data-bb-surface';
  // On elements with their own text: "text", "red", "green" or "blue", and on shapes in icons: "icon".
  const COLOR = 'data-bb-color';
  // On elements with a light grey border: "", or "line" for a list item with a line drawn beside it.
  const BORDER = 'data-bb-border';
  // Switches off transitions, so that colours can be measured at once.
  const MEASURE = 'data-bb-measure';
  // Photos, maps and embedded pages keep their colours. This extension's own elements have theirs.
  const SKIP = 'img, picture, video, canvas, iframe, script, style, noscript, .gm-style, '
    + '[data-testid^="marker-"], :not(html)[class^="bb-"]';
  const MAX_ICON_SIZE = 64;
  const MAX_KNOB_SIZE = 28;

  // Elements of which the content must be checked.
  let queue = new Set();
  let scheduled = false;

  const isOn = () => root.classList.contains('bb-dark');

  const isRepaired = (el) => [SURFACE, COLOR, BORDER].some((name) => el.hasAttribute(name));

  // [red, green, blue, alpha], or null for a notation that is not known here.
  function parse(color) {
    const m = color.match(/^rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)$/);
    return m && [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])];
  }

  function luminance(color) {
    const [r, g, b] = color.map((v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function contrast(a, b) {
    const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
    return (high + 0.05) / (low + 0.05);
  }

  const chroma = ([r, g, b]) => Math.max(r, g, b) - Math.min(r, g, b);
  const isDark = (color) => luminance(color) < 0.18;
  const isNearlyWhite = (color) => color[3] > 0.5 && luminance(color) > 0.75 && chroma(color) < 50;

  function mix(top, bottom) {
    return [0, 1, 2].map((i) => top[i] * top[3] + bottom[i] * (1 - top[3]));
  }

  // The name of the readable colour that is closest to a dark one.
  function readable(color) {
    const [r, g, b] = color;
    if (chroma(color) < 50) return 'text';
    if (r >= g && r >= b) return 'red';
    return g >= b ? 'green' : 'blue';
  }

  // A round element such as the knob of a switch, which stays light.
  function isKnob(style) {
    return parseFloat(style.width) <= MAX_KNOB_SIZE && parseFloat(style.borderTopLeftRadius) > 0;
  }

  // A code to scan needs its light background.
  function holdsCode(el) {
    return [...el.children].some((child) => child.matches('svg, canvas')
      && child.getBoundingClientRect().width > MAX_ICON_SIZE);
  }

  // A background drawn with ::before or ::after, which the measured background leaves out.
  function hasDrawnBackground(el) {
    for (let e = el, i = 0; e !== document.body && i < 3; e = e.parentElement, i++) {
      for (const pseudo of ['::before', '::after']) {
        const style = getComputedStyle(e, pseudo);
        if (style.content === 'none' || style.position !== 'absolute') continue;
        if (style.backgroundImage !== 'none' || (parse(style.backgroundColor)?.[3] ?? 1) > 0) return true;
      }
      // An element with a background of its own covers what is behind it.
      if (parse(getComputedStyle(e).backgroundColor)?.[3] === 1) return false;
    }
    return false;
  }

  const ownText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim())
    || el.matches('input, textarea, select');

  // The background behind an element: [red, green, blue], or null if it is not known, such as a photo.
  function backgroundOf(el, style, behind, base, changes) {
    const color = parse(style.backgroundColor);
    // The background image of a form field is an icon.
    if (!color || (style.backgroundImage !== 'none' && !el.matches('input, select, textarea, label'))) return null;
    if (color[3] === 0) return behind;
    if (isNearlyWhite(color) && !isKnob(style) && !holdsCode(el)) {
      const clear = behind && isDark(behind) && el.matches('input, textarea');
      changes.push([el, SURFACE, clear ? 'clear' : '']);
      return clear ? behind : base;
    }
    return behind || color[3] === 1 ? mix(color, behind || color) : null;
  }

  const isLightGrey = (color) => color && isNearlyWhite(color) && luminance(color) < 0.9;

  // White borders are part of Booking.com's dark theme, for example around the selected tab.
  function hasLightBorder(style) {
    return ['Top', 'Right', 'Bottom', 'Left'].some((side) => {
      if (parseFloat(style[`border${side}Width`]) === 0) return false;
      return isLightGrey(parse(style[`border${side}Color`]));
    });
  }

  // A line between list items, drawn with ::before or ::after.
  function hasLightLine(el) {
    return el.localName === 'li' && ['::before', '::after'].some((pseudo) => {
      const style = getComputedStyle(el, pseudo);
      return style.content !== 'none' && parseFloat(style.height) <= 2
        && isLightGrey(parse(style.backgroundColor));
    });
  }

  function checkIcon(svg, behind, changes) {
    if (!behind || !isDark(behind)) return;
    const { width } = svg.getBoundingClientRect();
    if (width > MAX_ICON_SIZE) return;
    for (const shape of svg.querySelectorAll('path, circle, rect, polygon, ellipse')) {
      const fill = parse(getComputedStyle(shape).fill);
      if (fill && fill[3] > 0.5 && chroma(fill) < 50 && contrast(fill, behind) < 3) {
        changes.push([shape, COLOR, 'icon']);
      }
    }
  }

  function check(el, behind, base, changes) {
    if (el.matches(SKIP)) return;
    if (el.localName === 'svg') {
      checkIcon(el, behind, changes);
      return;
    }
    const style = getComputedStyle(el);
    const background = backgroundOf(el, style, behind, base, changes);
    if (background && isDark(background)) {
      if (hasLightBorder(style)) changes.push([el, BORDER, '']);
      else if (hasLightLine(el)) changes.push([el, BORDER, 'line']);
    }
    if (background && isDark(background) && ownText(el)
      && !el.matches(':disabled, [aria-disabled="true"]')) {
      const color = parse(style.color);
      if (color && color[3] > 0 && contrast(mix(color, background), background) < 4.5
        && !hasDrawnBackground(el)) {
        changes.push([el, COLOR, readable(color)]);
      }
    }
    for (const child of el.children) check(child, background, base, changes);
  }

  // The background behind an element whose ancestors were checked before.
  function backgroundBehind(el, base) {
    const above = [];
    for (let e = el.parentElement; e; e = e.parentElement) above.push(e);
    let behind = base;
    for (const e of above.reverse()) {
      if (e.matches(SKIP)) return undefined;
      behind = backgroundOf(e, getComputedStyle(e), behind, base, []);
    }
    return behind;
  }

  function run() {
    scheduled = false;
    const all = [...queue].filter((el) => el.isConnected);
    queue = new Set();
    if (!isOn() || !document.body) return;
    // Without the elements that are inside another one.
    const queued = new Set(all);
    const tops = all.filter((el) => {
      for (let e = el.parentElement; e; e = e.parentElement) if (queued.has(e)) return false;
      return true;
    });

    const before = [];
    for (const top of tops) {
      for (const el of [top, ...top.querySelectorAll(`[${SURFACE}], [${COLOR}], [${BORDER}]`)]) {
        if (!isRepaired(el)) continue;
        before.push(el);
        el.setAttribute(MEASURE, '');
        el.removeAttribute(SURFACE);
        el.removeAttribute(COLOR);
        el.removeAttribute(BORDER);
      }
    }
    const base = parse(getComputedStyle(document.body).backgroundColor)?.slice(0, 3);
    const changes = [];
    if (base && isDark(base)) {
      for (const top of tops) {
        const behind = backgroundBehind(top, base);
        if (behind !== undefined) check(top, behind, base, changes);
      }
    }
    for (const [el, name, value] of changes) el.setAttribute(name, value);
    for (const el of before) el.removeAttribute(MEASURE);
  }

  function enqueue(el) {
    if (!isOn() || el.nodeType !== 1 || !document.body?.contains(el)) return;
    queue.add(el);
    if (scheduled) return;
    scheduled = true;
    // Before the browser draws the change, so that new content is not light first.
    requestAnimationFrame(run);
  }

  const enqueueAll = () => document.body && enqueue(document.body);

  new MutationObserver((records) => {
    for (const { type, target, addedNodes } of records) {
      if (type === 'childList') addedNodes.forEach(enqueue);
      else if (target === root) enqueueAll();
      else enqueue(target);
    }
  }).observe(root, { childList: true, subtree: true, attributeFilter: ['class'] });

  // A class change with a transition gives its new colour only at the end.
  document.addEventListener('transitionend', (e) => {
    if (/color|fill/.test(e.propertyName) && !isRepaired(e.target)) enqueue(e.target);
  }, true);
  document.addEventListener('load', (e) => {
    if (e.target.tagName === 'LINK') enqueueAll();
  }, true);
  window.addEventListener('load', enqueueAll);
})();
