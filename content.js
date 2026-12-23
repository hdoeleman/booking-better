(() => {
  // Result list cards, and the cards in the list beside the map.
  const MAP_CARD = '[data-testid="property-list-map-card"]';
  const CARD = `[data-testid="property-card"], ${MAP_CARD}`;
  const CARD_LINK = 'a[href*="/hotel/"]';
  const CARD_TITLE = '[data-testid="title"], [data-testid="header-title"]';
  const CARD_PRICE = '[data-testid="price-and-discounted-price"]';
  const CARD_TAXES = '[data-testid="taxes-and-charges"]';
  const CARD_PRICE_BLOCK = '[data-testid="card-price-container"]';
  // The parts of a card that can hold "We have 2 left at this price".
  const CARD_SCARCITY = `[data-testid="recommended-units"] li, ${CARD_PRICE_BLOCK}`;
  // Pins on the map. Each is in a button with a label such as
  // "Property marker: <name>, available for € 181 total".
  const PIN = '[data-testid="marker-base"]';
  // Property page.
  const PAGE_NAME = 'h1.pp-header__title, #hp_hotel_name h1, #hp_hotel_name h2';
  const ROOM_LINK = '#hprt-table a.hprt-roomtype-link[data-room-id]';
  const RATE_ROW = '#hprt-table tr[data-block-id]';
  const RATE_PRICE = '.hprt-price-block .bui-price-display__value';
  const HEADER = '[data-testid="PropertyHeaderAddressDesktop-wrapper"]';
  // Booking.com's colours for scarcity messages, in its light and its dark theme. The text differs
  // per language, the colours do not.
  const SCARCITY_COLORS = ['rgb(212, 17, 30)', 'rgb(229, 107, 116)'];

  let state = null;
  const pageId = propertyIdFromUrl(location.href);
  const roomData = pageId ? readRoomData(document) : { rooms: {}, dates: null };
  const address = pageId ? readAddress(document) : null;
  const lang = document.documentElement.lang;

  function element(tag, className, text) {
    const el = document.createElement(tag);
    el.className = className;
    if (text) el.textContent = text;
    return el;
  }

  function button(text, onClick) {
    const btn = element('button', 'bb-btn', text);
    btn.type = 'button';
    btn.addEventListener('click', onClick);
    return btn;
  }

  // Creates, updates or removes the one line with this class inside scope.
  // place(line) puts a new line on the page.
  function setLine(scope, className, text, place) {
    let line = scope.querySelector(`.${className}`);
    if (!text) {
      line?.remove();
      return;
    }
    if (!line) {
      line = element('div', className);
      place(line);
    }
    if (line.textContent !== text) line.textContent = text;
  }

  // --- Floors and prices on the property page ---

  function renderRooms() {
    for (const link of document.querySelectorAll(ROOM_LINK)) {
      const room = roomData.rooms[link.dataset.roomId];
      const block = link.closest('.hprt-roomtype-block') || link.parentElement;
      setLine(block, 'bb-floor', state.on.floor && room ? floorLabel(room) : null,
        (line) => block.append(line));
    }

    const stay = stayFromUrl(location.href);
    const nights = stay.nights
      || (roomData.dates && nightsBetween(roomData.dates.checkin, roomData.dates.checkout));
    for (const row of document.querySelectorAll(RATE_ROW)) {
      const price = row.querySelector(RATE_PRICE);
      if (!price) continue;
      const sizeM2 = roomData.rooms[row.dataset.blockId.split('_')[0]]?.sizeM2;
      const size = sizeM2 ? { value: sizeM2, unit: 'm²' } : null;
      const block = price.closest('.hprt-price-block');
      setLine(block, 'bb-price',
        state.on.price ? priceLabel(price.textContent.trim(), nights, size, lang) : null,
        (line) => block.append(line));
    }
  }

  // --- Prices and scarcity messages on cards ---

  function renderCardPrice(card, link) {
    const price = card.querySelector(CARD_PRICE);
    let label = null;
    if (price && state.on.price) {
      const stay = stayFromUrl(link.href);
      const nights = stay.nights || stayFromUrl(location.href).nights;
      // The price is for all rooms together, so the size only fits it when there is one room.
      const details = [...card.querySelectorAll('[data-testid="recommended-units"]')];
      const text = (details.length ? details : [card]).map((el) => el.textContent).join(' ');
      const size = stay.rooms === 1 ? sizeFromText(text) : null;
      label = priceLabel(price.textContent.trim(), nights, size, lang);
    }
    setLine(card, 'bb-price', label, (line) => {
      const taxes = card.querySelector(CARD_TAXES);
      if (taxes) taxes.before(line);
      else price.parentElement.after(line);
    });
  }

  function markScarcity(card) {
    const price = card.querySelector(CARD_PRICE);
    for (const part of card.querySelectorAll(CARD_SCARCITY)) {
      // The crossed-out original price has the same colour; it comes before the price.
      const inPriceBlock = price && part.contains(price);
      const messages = [...part.querySelectorAll('div, span')].filter((el) => (
        !el.childElementCount && /\d/.test(el.textContent)
        && (!inPriceBlock
          || price.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)
        && SCARCITY_COLORS.includes(getComputedStyle(el).color)));
      const hide = part.tagName === 'LI' && messages.length ? [part] : messages;
      for (const el of card.querySelectorAll('.bb-scarcity')) {
        if (part.contains(el) && !hide.includes(el)) el.classList.remove('bb-scarcity');
      }
      for (const el of hide) el.classList.add('bb-scarcity');
    }
  }

  // --- Notes ---

  function showNote(box) {
    const note = state.notes[box.dataset.bbId];
    box.classList.remove('bb-note--editing');
    box.dataset.bbShown = note?.text || '';
    const edit = button(note ? 'Edit note' : '+ Add note', () => editNote(box));
    if (note) box.replaceChildren(element('span', 'bb-note-text', note.text), edit);
    else box.replaceChildren(edit);
  }

  function editNote(box) {
    const id = box.dataset.bbId;
    const note = state.notes[id];
    const input = element('textarea', 'bb-note-input');
    input.maxLength = NOTE_MAX_LENGTH;
    input.rows = 3;
    input.value = note?.text || '';
    input.setAttribute('aria-label', 'Private note');
    const error = element('div', 'bb-error');

    const done = (message, apply) => {
      if (message) {
        error.textContent = `Not saved: ${message}`;
        return;
      }
      apply();
      showNote(box);
      render();
    };
    const remove = () => removeNote(id, (message) => done(message, () => delete state.notes[id]));
    const save = () => {
      const text = input.value.trim();
      if (!text) {
        remove();
        return;
      }
      const name = box.dataset.bbName || id;
      saveNote(id, name, text, (message) => done(message, () => {
        state.notes[id] = { name, text, updatedAt: Date.now() };
      }));
    };

    const buttons = [button('Save', save), button('Cancel', () => showNote(box))];
    if (note) buttons.push(button('Delete', remove));
    box.classList.add('bb-note--editing');
    box.replaceChildren(input, ...buttons, error);
    input.focus();
  }

  function renderNote(scope, id, name, place) {
    let box = scope.querySelector('.bb-note');
    // Booking.com re-uses card elements when results change.
    if (box && (!state.on.notes || box.dataset.bbId !== id)) {
      box.remove();
      box = null;
    }
    if (!state.on.notes) return;
    if (!box) {
      box = element('div', 'bb-note');
      box.dataset.bbId = id;
      // Keep clicks and keys in the note away from the card and Booking.com's shortcuts.
      for (const type of ['click', 'keydown', 'keyup', 'keypress']) {
        box.addEventListener(type, (e) => e.stopPropagation());
      }
      showNote(box);
      place(box);
    }
    if (name && box.dataset.bbName !== name) box.dataset.bbName = name;
    const text = state.notes[id]?.text || '';
    if (!box.classList.contains('bb-note--editing') && box.dataset.bbShown !== text) showNote(box);
  }

  // --- Undesirable properties ---

  // Property id -> the browser's message, for marks that could not be saved or removed.
  const markErrors = new Map();
  // Properties of which the stored name was replaced since the page was loaded.
  const renamed = new Set();

  function toggleMark(id, name) {
    const previous = state.marks[id];
    const done = (message) => {
      if (!message) return;
      if (previous) state.marks[id] = previous;
      else delete state.marks[id];
      markErrors.set(id, message);
      render();
    };
    markErrors.delete(id);
    if (previous) {
      delete state.marks[id];
      removeMarks([id], done);
    } else {
      state.marks[id] = { name, markedAt: Date.now() };
      saveMark(id, state.marks[id], done);
    }
    render();
  }

  // Keeps the stored name equal to the name that Booking.com shows, which can change and differs
  // per language. Once per property, because sync storage allows 120 writes per minute.
  function refreshMarkName(id, name) {
    const mark = state.marks[id];
    if (!mark || !name || mark.name === name || renamed.has(id)) return;
    renamed.add(id);
    mark.name = name;
    saveMark(id, mark);
  }

  function markButton(id) {
    const btn = element('button', 'bb-mark');
    btn.type = 'button';
    btn.dataset.bbId = id;
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleMark(id, btn.dataset.bbName || id);
    });
    return btn;
  }

  // Creates, updates or removes the button that is a child of parent.
  function renderMarkButton(parent, id, name) {
    let btn = parent.querySelector(':scope > .bb-mark');
    // Booking.com re-uses card elements when results change.
    if (btn && (!state.on.marks || btn.dataset.bbId !== id)) {
      btn.remove();
      btn = null;
    }
    if (!state.on.marks) return;
    if (!btn) {
      btn = markButton(id);
      parent.prepend(btn);
    }
    if (name && btn.dataset.bbName !== name) btn.dataset.bbName = name;
    refreshMarkName(id, name);

    const marked = Boolean(state.marks[id]);
    const error = markErrors.get(id);
    let text = marked ? '↺ Undo undesirable' : '✕ Undesirable';
    let title = marked ? 'Remove the mark from this property' : 'Mark this property as undesirable';
    if (error) {
      text = 'Not saved, try again';
      title = error;
    }
    // Only when it differs, because a new text makes the page's observer render again.
    if (btn.textContent !== text) btn.textContent = text;
    if (btn.title !== title) btn.title = title;
    btn.classList.toggle('bb-mark--marked', marked);
  }

  // Sets how a card or a pin is shown. An attribute, because Booking.com replaces the classes of
  // its elements.
  function showMarked(el, marked) {
    if (!marked) delete el.dataset.bbMarked;
    else el.dataset.bbMarked = state.hideMarked ? 'hidden' : 'dimmed';
  }

  // The text before the name and the character after it in the labels of the pins, which differ per
  // language. They are found with the pins of properties whose name is on the page. Null without
  // such a pin.
  function pinLabelForm(labels, names) {
    const counts = new Map();
    for (const label of labels) {
      const name = names.find((n) => label.includes(n));
      if (!name) continue;
      const start = label.indexOf(name);
      const end = start + name.length;
      const form = JSON.stringify([label.slice(0, start), label.slice(end, end + 1)]);
      counts.set(form, (counts.get(form) || 0) + 1);
    }
    const [best] = [...counts].sort((a, b) => b[1] - a[1]);
    return best ? JSON.parse(best[0]) : null;
  }

  // A pin has no property id, so it is recognised by the name in its label.
  // namesOnPage: Map of name -> property id.
  function renderPins(namesOnPage) {
    const pins = [...document.querySelectorAll(PIN)].map((el) => el.closest('button') || el);
    if (!pins.length) return;
    const label = (pin) => pin.getAttribute('aria-label') || '';
    const longestFirst = (map) => [...map.keys()].sort((a, b) => b.length - a.length);

    const form = state.on.marks && pinLabelForm(pins.map(label), longestFirst(namesOnPage));
    const ids = new Map(namesOnPage);
    for (const [id, { name }] of Object.entries(state.marks)) {
      if (name && !ids.has(name)) ids.set(name, id);
    }
    const names = longestFirst(ids);
    for (const pin of pins) {
      const name = form && names.find((n) => label(pin).startsWith(form[0] + n + form[1]));
      const marked = Boolean(name && state.marks[ids.get(name)]);
      const wasMarked = 'bbMarked' in pin.dataset;
      showMarked(pin, marked);
      if (marked) pin.tabIndex = -1;
      else if (wasMarked) pin.removeAttribute('tabindex');
    }
  }

  // --- Address on the property page ---

  function addressLink(text) {
    const link = element('a', 'bb-address', text);
    link.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(text)}`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    // Not draggable, so dragging over the text selects it instead of dragging the link.
    link.draggable = false;
    // Releasing the mouse after selecting text counts as a click on the link.
    link.addEventListener('click', (e) => {
      const selection = getSelection();
      if (!selection.isCollapsed && link.contains(selection.anchorNode)) e.preventDefault();
    });
    return link;
  }

  // Booking.com shows the address in a button, whose text cannot be selected. The button is
  // hidden and not removed, because Booking.com's own code still updates it.
  function renderAddress() {
    const header = document.querySelector(HEADER);
    if (!header) return;
    const link = header.querySelector('.bb-address');
    if (!state.on.address) {
      link?.remove();
      for (const hidden of header.querySelectorAll('.bb-address-button')) {
        hidden.classList.remove('bb-address-button');
      }
      return;
    }
    // The header has more buttons, such as the distance to the nearest station.
    const buttons = [...header.querySelectorAll('button:not(.bb-address-button)')];
    const match = address && buttons.find((b) => visibleText(b) === address);
    // With the link in place, a match is an address button that Booking.com rendered again.
    const original = match || (link ? null : buttons[0]);
    if (!original) return;
    const text = address || visibleText(original);
    if (!text) return;
    original.classList.add('bb-address-button');
    if (!link) original.before(addressLink(text));
  }

  // --- Property page header: copy link and note ---

  async function copyLink(btn) {
    const url = cleanPropertyUrl(location.href, roomData.dates);
    try {
      await navigator.clipboard.writeText(url);
      btn.textContent = 'Link copied';
    } catch {
      btn.textContent = 'Could not copy the link';
    }
    setTimeout(() => { btn.textContent = 'Copy clean link'; }, 2000);
  }

  function renderHeader() {
    let bar = document.getElementById('bb-bar');
    if (!state.on.link && !state.on.notes) {
      bar?.remove();
      return;
    }
    if (!bar) {
      const header = document.querySelector(HEADER);
      const anchor = header?.closest('[data-capla-component-boundary]') || header
        || document.querySelector('#hp_hotel_name');
      if (!anchor) return;
      bar = element('div', 'bb-bar');
      bar.id = 'bb-bar';
      anchor.after(bar);
    }
    let copy = bar.querySelector('.bb-copy');
    if (state.on.link && !copy) {
      copy = button('Copy clean link', () => copyLink(copy));
      copy.classList.add('bb-copy');
      bar.prepend(copy);
    } else if (!state.on.link) {
      copy?.remove();
    }
    const name = document.querySelector(PAGE_NAME)?.textContent.trim();
    renderNote(bar, pageId, name, (box) => bar.append(box));
  }

  function render() {
    document.documentElement.classList.toggle('bb-calm', state.on.calm);
    const namesOnPage = new Map();
    if (pageId) {
      renderRooms();
      renderAddress();
      renderHeader();
      const name = document.querySelector(PAGE_NAME)?.textContent.trim();
      if (name) namesOnPage.set(name, pageId);
      renderMarkButton(document.body, pageId, name);
    }
    for (const card of document.querySelectorAll(CARD)) {
      const link = card.querySelector(CARD_LINK);
      const id = link && propertyIdFromUrl(link.href);
      if (!id) {
        // An element that Booking.com used for another property before.
        card.querySelector(':scope > .bb-mark')?.remove();
        showMarked(card, false);
        continue;
      }
      renderCardPrice(card, link);
      if (state.on.calm) markScarcity(card);
      const name = card.querySelector(CARD_TITLE)?.textContent.trim();
      // Cards beside the map have a fixed layout with room for the note only below the price.
      const mapPrice = card.matches(MAP_CARD) && card.querySelector(CARD_PRICE_BLOCK);
      renderNote(card, id, name, (box) => (mapPrice ? mapPrice.after(box) : card.append(box)));
      if (name) namesOnPage.set(name, id);
      renderMarkButton(card, id, name);
      showMarked(card, state.on.marks && Boolean(state.marks[id]));
    }
    renderPins(namesOnPage);
  }

  loadState((loaded) => {
    state = loaded;
    render();

    // Results load and re-render dynamically (filters, sorting, scrolling, the map).
    let scheduled = false;
    new MutationObserver(() => {
      if (scheduled) return;
      scheduled = true;
      setTimeout(() => {
        scheduled = false;
        render();
      }, 100);
    }).observe(document.body, { childList: true, subtree: true, attributeFilter: ['aria-label'] });

    // color-mode.js switches the page between light and dark.
    const isDark = () => document.documentElement.classList.contains('bb-dark');
    let dark = isDark();
    new MutationObserver(() => {
      if (isDark() === dark) return;
      dark = !dark;
      render();
    }).observe(document.documentElement, { attributeFilter: ['class'] });

    // Changes from the popup, other tabs and other computers.
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'sync') return;
      loadState((fresh) => {
        state = fresh;
        render();
      });
    });
  });
})();
