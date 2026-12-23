// Storage: chrome.storage.sync, which the browser's sync service may copy to other computers.
//   "n:<country>/<slug>": { name: string, text: string, updatedAt: number }   one entry per note
//   "p:<country>/<slug>": { name: string, markedAt: number }   one entry per undesirable property
//   "hideMarked": boolean   true hides undesirable properties, false or missing dims them
//   "s:<feature>": boolean   the feature's switch; a missing entry means on
//   "t:mode": "system" | "light" | "dark"   the color mode; a missing or unknown value means system
// The entries for undesirable properties have the format of the extension booking-undesirable, so
// that they can be copied from it.
// One entry per note and per property because sync storage allows at most 8 KB per entry, 512 entries and
// 100 KB in total.

const NOTE_PREFIX = 'n:';
const MARK_PREFIX = 'p:';
const HIDE_MARKED_KEY = 'hideMarked';
const SWITCH_PREFIX = 's:';
const MODE_KEY = 't:mode';
const NOTE_MAX_LENGTH = 1000;

const FEATURES = {
  floor: 'Show the floor of each room',
  price: 'Show the price per night and per m²',
  notes: 'Private notes',
  marks: 'Mark properties as undesirable',
  link: 'Copy a clean link',
  address: 'Link the address to Google Maps',
  calm: 'Hide sales pressure',
};

const MODES = { system: 'System', light: 'Light', dark: 'Dark' };

// The browser's preference, which follows the operating system unless the user set it differently.
const DARK_PREFERENCE = matchMedia('(prefers-color-scheme: dark)');

function isDarkMode(mode) {
  return mode === 'dark' || (mode === 'system' && DARK_PREFERENCE.matches);
}

// https://www.booking.com/hotel/nl/bob-w-oosterpark.en-gb.html?aid=1 -> "nl/bob-w-oosterpark"
function propertyIdFromUrl(href) {
  try {
    const m = new URL(href).pathname.match(/^\/hotel\/([a-z]{2})\/([^./]+)/i);
    return m ? `${m[1].toLowerCase()}/${m[2].toLowerCase()}` : null;
  } catch {
    return null;
  }
}

function propertyUrlFromId(id) {
  return `https://www.booking.com/hotel/${id}.html`;
}

// Reads everything into { notes: { id: { name, text, updatedAt } },
// marks: { id: { name, markedAt } }, hideMarked: boolean, on: { feature: boolean }, mode: string }.
function loadState(callback) {
  chrome.storage.sync.get(null, (all) => {
    const mode = Object.hasOwn(MODES, all[MODE_KEY]) ? all[MODE_KEY] : 'system';
    const state = { notes: {}, marks: {}, hideMarked: Boolean(all[HIDE_MARKED_KEY]), on: {}, mode };
    for (const feature of Object.keys(FEATURES)) {
      state.on[feature] = all[SWITCH_PREFIX + feature] !== false;
    }
    for (const [key, value] of Object.entries(all)) {
      if (key.startsWith(NOTE_PREFIX)) state.notes[key.slice(NOTE_PREFIX.length)] = value;
      if (key.startsWith(MARK_PREFIX)) state.marks[key.slice(MARK_PREFIX.length)] = value;
    }
    callback(state);
  });
}

// Calls callback(error), where error is null or the browser's message, for example when the
// sync storage is full.
function saveNote(id, name, text, callback) {
  const note = { name, text, updatedAt: Date.now() };
  chrome.storage.sync.set({ [NOTE_PREFIX + id]: note }, () => {
    callback(chrome.runtime.lastError?.message || null);
  });
}

function removeNote(id, callback = () => {}) {
  chrome.storage.sync.remove(NOTE_PREFIX + id, () => {
    callback(chrome.runtime.lastError?.message || null);
  });
}

// The callbacks of saveMark and removeMarks are called like that of saveNote.
function saveMark(id, mark, callback = () => {}) {
  chrome.storage.sync.set({ [MARK_PREFIX + id]: mark }, () => {
    callback(chrome.runtime.lastError?.message || null);
  });
}

function removeMarks(ids, callback = () => {}) {
  chrome.storage.sync.remove(ids.map((id) => MARK_PREFIX + id), () => {
    callback(chrome.runtime.lastError?.message || null);
  });
}

function saveHideMarked(hide) {
  chrome.storage.sync.set({ [HIDE_MARKED_KEY]: hide });
}

function saveSwitch(feature, on) {
  chrome.storage.sync.set({ [SWITCH_PREFIX + feature]: on });
}

function saveMode(mode) {
  chrome.storage.sync.set({ [MODE_KEY]: mode });
}
