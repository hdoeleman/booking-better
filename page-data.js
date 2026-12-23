// Reads facts from Booking.com's pages: floors, room sizes, prices and dates. Nothing in this
// file changes the page.

// Property pages carry a JSON block with every room's details, also those Booking.com shows
// only in the room's popup. Returns { roomId: { floors, sizeM2, facilities } } and the dates
// the page was loaded for.
function readRoomData(doc) {
  for (const script of doc.querySelectorAll('script[data-capla-store-data="apollo"]')) {
    if (!script.textContent.includes('"RoomDetails:')) continue;
    let store;
    try {
      store = JSON.parse(script.textContent);
    } catch {
      continue;
    }
    const rooms = {};
    for (const [key, details] of Object.entries(store)) {
      if (!key.startsWith('RoomDetails:') || !details?.id) continue;
      const amenities = store[`RoomData:${details.id}`]?.amenities || [];
      rooms[details.id] = {
        floors: Array.isArray(details.roomFloor) ? details.roomFloor : [],
        sizeM2: details.roomSizeM2 || 0,
        facilities: amenities.map((a) => store[a.__ref]?.id).filter(Boolean),
      };
    }
    const query = Object.keys(store.ROOT_QUERY || {}).find((k) => k.startsWith('roomDetail('));
    const dates = query?.match(/"checkin":"(\d{4}-\d\d-\d\d)","checkout":"(\d{4}-\d\d-\d\d)"/);
    return { rooms, dates: dates ? { checkin: dates[1], checkout: dates[2] } : null };
  }
  return { rooms: {}, dates: null };
}

// The street address in the page's structured data, or null.
function readAddress(doc) {
  for (const script of doc.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      const data = JSON.parse(script.textContent);
      for (const item of Array.isArray(data) ? data : [data]) {
        const street = item?.address?.streetAddress;
        if (street) return street.trim();
      }
    } catch {
      continue;
    }
  }
  return null;
}

// An element's text without the parts that are hidden from view, such as tooltips.
function visibleText(el) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement.closest('[aria-hidden="true"]')
      ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  let text = '';
  while (walker.nextNode()) text += walker.currentNode.nodeValue;
  return text.replace(/\s+/g, ' ').trim();
}

// Booking.com's facility ids.
const GROUND_FLOOR = 131;
const LIFT = 132;
const STAIRS_ONLY = 133;

// [0, 1, 2, 5] -> "Ground floor, floors 1–2, 5"
function floorLabel(room) {
  const floors = [...new Set(room.floors)].filter(Number.isInteger).sort((a, b) => a - b);
  if (!floors.length && room.facilities.includes(GROUND_FLOOR)) floors.push(0);

  const parts = [];
  if (floors.some((f) => f < 0)) parts.push('Basement');
  if (floors.includes(0)) parts.push(parts.length ? 'ground floor' : 'Ground floor');
  const ranges = [];
  for (const f of floors.filter((n) => n > 0)) {
    const last = ranges[ranges.length - 1];
    if (last && f === last[1] + 1) last[1] = f;
    else ranges.push([f, f]);
  }
  if (ranges.length) {
    const single = ranges.length === 1 && ranges[0][0] === ranges[0][1];
    const word = single ? 'floor' : 'floors';
    const text = ranges.map(([a, b]) => (a === b ? `${a}` : `${a}–${b}`)).join(', ');
    parts.push(`${parts.length ? word : word[0].toUpperCase() + word.slice(1)} ${text}`);
  }

  const label = parts.length ? parts.join(', ') : 'Floor not stated';
  // How to reach the upper floors does not matter for a room that is only on the ground floor.
  if (floors.length && floors.every((f) => f === 0)) return label;
  if (room.facilities.includes(STAIRS_ONLY)) return `${label} · stairs only`;
  if (room.facilities.includes(LIFT)) return `${label} · lift`;
  return label;
}

function nightsBetween(checkin, checkout) {
  const nights = Math.round((Date.parse(checkout) - Date.parse(checkin)) / 86400000);
  return nights > 0 ? nights : null;
}

// The dates and guests in a Booking.com URL.
function stayFromUrl(href) {
  const params = new URL(href).searchParams;
  const checkin = params.get('checkin');
  const checkout = params.get('checkout');
  return {
    nights: checkin && checkout ? nightsBetween(checkin, checkout) : null,
    rooms: Number(params.get('no_rooms')) || 1,
  };
}

// "€ 1,089" -> { value: 1089, format: (n) => "€ <n>" }, keeping the currency as shown.
function parsePrice(text) {
  const m = text.match(/\d(?:[\d.,'’\s]*\d)?/);
  if (!m) return null;
  // One or two digits after the last separator are decimals; three are thousands.
  const decimals = m[0].match(/[.,](\d{1,2})$/);
  const whole = decimals ? m[0].slice(0, -decimals[0].length) : m[0];
  const value = Number(whole.replace(/\D/g, '') + (decimals ? `.${decimals[1]}` : ''));
  if (!value) return null;
  const before = text.slice(0, m.index);
  const after = text.slice(m.index + m[0].length);
  return { value, format: (n) => (before + n + after).replace(/\s+/g, '\u00a0').trim() };
}

function formatNumber(n, lang) {
  const digits = n < 10 ? 2 : 0;
  const options = { minimumFractionDigits: digits, maximumFractionDigits: digits };
  try {
    return new Intl.NumberFormat(lang || 'en', options).format(n);
  } catch {
    return new Intl.NumberFormat('en', options).format(n);
  }
}

// "€ 94 per night · € 3.74 per m² per night". size is { value, unit } or null.
function priceLabel(priceText, nights, size, lang) {
  const price = parsePrice(priceText);
  if (!price || !nights) return null;
  const perNight = price.value / nights;
  const parts = [];
  if (nights > 1) parts.push(`${price.format(formatNumber(perNight, lang))} per night`);
  if (size?.value) {
    parts.push(`${price.format(formatNumber(perNight / size.value, lang))} per ${size.unit} per night`);
  }
  return parts.length ? parts.join(' · ') : null;
}

// The size in a text such as "Entire studio • 1 bathroom • 20 m²". Null if there is none, or
// if there are several different ones, because then it is unclear which belongs to the price.
function sizeFromText(text) {
  const found = new Map();
  for (const m of text.matchAll(/(\d+(?:[.,]\d{3})*)\s*(m²|ft²)/g)) {
    found.set(m[0].replace(/\s/g, ''), { value: Number(m[1].replace(/\D/g, '')), unit: m[2] });
  }
  return found.size === 1 ? [...found.values()][0] : null;
}

// The property's address with only the dates and the guests.
function cleanPropertyUrl(href, dates) {
  const from = new URL(href).searchParams;
  const to = new URL(propertyUrlFromId(propertyIdFromUrl(href)));
  const checkin = from.get('checkin') || dates?.checkin;
  const checkout = from.get('checkout') || dates?.checkout;
  if (checkin && checkout) {
    to.searchParams.set('checkin', checkin);
    to.searchParams.set('checkout', checkout);
  }
  for (const key of ['group_adults', 'no_rooms', 'group_children']) {
    if (from.get(key)) to.searchParams.set(key, from.get(key));
  }
  // One "age" per child.
  if (Number(from.get('group_children'))) {
    for (const age of from.getAll('age')) to.searchParams.append('age', age);
  }
  return to.href;
}
