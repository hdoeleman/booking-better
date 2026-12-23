// Shows Booking.com's pages in light or dark colours, with Booking.com's own dark theme.
//
// Booking.com names the theme in the attribute data-bui-theme, for example "traveller-light", on
// <body> and on some elements inside it. Its stylesheets also hold the dark theme,
// "traveller-dark". A page of which <body> has no theme, or no working dark theme, stays light.
//
// The host of the checkout always stays light. Booking.com's dark theme leaves its price summary
// unreadable, and the payment step cannot be checked without making a booking.
(() => {
  if (location.host === 'secure.booking.com') return;

  const root = document.documentElement;
  const THEME = 'data-bui-theme';
  // Holds Booking.com's own value on the elements that this script changed.
  const ORIGINAL = 'data-bb-theme';

  let mode = null;
  let printing = false;
  // Elements without a working dark theme, until another stylesheet has loaded.
  let unusable = new WeakSet();

  // true or false, or null if no stylesheet has set the theme's colours yet.
  function hasDarkBackground(el) {
    const color = getComputedStyle(el).getPropertyValue('--bui_color_background_base').trim();
    if (!color) return null;
    const hex = color.match(/^#(?:([\da-f])([\da-f])([\da-f])|([\da-f]{2})([\da-f]{2})([\da-f]{2}))$/i);
    if (!hex) return false;
    const parts = hex.slice(1).filter(Boolean).map((p) => parseInt(p.length === 1 ? p + p : p, 16));
    return Math.max(...parts) < 100;
  }

  // False if Booking.com has set another theme, or none, in the meantime.
  function isDarkened(el) {
    return el.hasAttribute(ORIGINAL) && Boolean(el.getAttribute(THEME)?.endsWith('-dark'));
  }

  function restore(el) {
    if (isDarkened(el)) el.setAttribute(THEME, el.getAttribute(ORIGINAL));
    el.removeAttribute(ORIGINAL);
  }

  function verify(el) {
    const dark = hasDarkBackground(el);
    if (dark || (dark === null && document.readyState !== 'complete')) return;
    restore(el);
    unusable.add(el);
  }

  function darken(el) {
    if (unusable.has(el)) return;
    const theme = el.getAttribute(THEME);
    el.setAttribute(ORIGINAL, theme);
    el.setAttribute(THEME, theme.replace(/-light$/, '-dark'));
    verify(el);
  }

  const observer = new MutationObserver(apply);

  function apply() {
    const { body } = document;
    if (!body || !mode) return;
    const wanted = isDarkMode(mode) && !printing;
    if (wanted && body.matches(`[${THEME}$="-light"]`)) darken(body);
    const dark = wanted && isDarkened(body);
    if (dark) {
      for (const el of body.querySelectorAll(`[${THEME}$="-light"]`)) darken(el);
    } else {
      for (const el of document.querySelectorAll(`[${ORIGINAL}]`)) restore(el);
    }
    if (root.classList.contains('bb-dark') !== dark) root.classList.toggle('bb-dark', dark);
    // Leave out the changes made here.
    observer.takeRecords();
  }

  function stylesheetLoaded() {
    unusable = new WeakSet();
    for (const el of document.querySelectorAll(`[${ORIGINAL}]`)) verify(el);
    apply();
  }

  function readMode() {
    loadState((state) => {
      mode = state.mode;
      apply();
    });
  }

  readMode();
  // Booking.com adds themed elements later, such as dialogs, and may set the theme again.
  observer.observe(root, { childList: true, subtree: true, attributeFilter: [THEME] });
  document.addEventListener('load', (e) => {
    if (e.target.tagName === 'LINK') stylesheetLoaded();
  }, true);
  window.addEventListener('load', stylesheetLoaded);
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && changes[MODE_KEY]) readMode();
  });
  DARK_PREFERENCE.addEventListener('change', apply);
  for (const type of ['beforeprint', 'afterprint']) {
    window.addEventListener(type, () => {
      printing = type === 'beforeprint';
      apply();
    });
  }
})();
