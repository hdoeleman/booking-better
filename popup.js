const modes = document.getElementById('modes');
const switches = document.getElementById('switches');
const notes = document.getElementById('notes');
const marks = document.getElementById('marks');
const markCount = document.getElementById('mark-count');
const hideMarked = document.getElementById('hide-marked');
const removeAll = document.getElementById('remove-marks');
const error = document.getElementById('error');

for (const [mode, text] of Object.entries(MODES)) {
  const label = document.createElement('label');
  const radio = document.createElement('input');
  radio.type = 'radio';
  radio.name = 'mode';
  radio.value = mode;
  radio.addEventListener('change', () => saveMode(mode));
  label.append(radio, text);
  modes.append(label);
}

for (const [feature, text] of Object.entries(FEATURES)) {
  const label = document.createElement('label');
  const box = document.createElement('input');
  box.type = 'checkbox';
  box.dataset.feature = feature;
  box.addEventListener('change', () => saveSwitch(feature, box.checked));
  label.append(box, text);
  switches.append(label);
}

// A list item with a link to the property and a button.
function propertyItem(id, name, buttonText, onClick) {
  const item = document.createElement('li');
  const row = document.createElement('div');
  const link = document.createElement('a');
  link.href = propertyUrlFromId(id);
  link.target = '_blank';
  link.textContent = name || id;
  const button = document.createElement('button');
  button.textContent = buttonText;
  button.addEventListener('click', onClick);
  row.append(link, button);
  item.append(row);
  return item;
}

function noteItem(id, note) {
  const item = propertyItem(id, note.name, 'Delete', () => removeNote(id));
  const text = document.createElement('p');
  text.textContent = note.text;
  item.append(text);
  return item;
}

function showItems(list, items, emptyText) {
  list.replaceChildren(...items);
  if (items.length) return;
  const empty = document.createElement('li');
  empty.className = 'empty';
  empty.textContent = emptyText;
  list.append(empty);
}

function unmark(ids) {
  removeMarks(ids, (message) => {
    error.textContent = message ? `Not removed: ${message}` : '';
  });
}

hideMarked.addEventListener('change', () => saveHideMarked(hideMarked.checked));

removeAll.addEventListener('click', () => {
  if (!confirm('Remove all marks? This also removes them on your other computers.')) return;
  loadState((state) => unmark(Object.keys(state.marks)));
});

function showMode(mode) {
  document.documentElement.classList.toggle('dark', isDarkMode(mode));
}

function render() {
  loadState((state) => {
    showMode(state.mode);
    for (const radio of modes.querySelectorAll('input')) radio.checked = radio.value === state.mode;
    for (const box of switches.querySelectorAll('input')) box.checked = state.on[box.dataset.feature];
    const noteEntries = Object.entries(state.notes).sort((a, b) => b[1].updatedAt - a[1].updatedAt);
    showItems(notes, noteEntries.map(([id, note]) => noteItem(id, note)), 'No notes yet.');
    const markEntries = Object.entries(state.marks).sort((a, b) => b[1].markedAt - a[1].markedAt);
    showItems(marks, markEntries.map(([id, mark]) => (
      propertyItem(id, mark.name, 'Remove', () => unmark([id])))), 'No undesirable properties.');
    markCount.textContent = markEntries.length;
    hideMarked.checked = state.hideMarked;
    removeAll.hidden = !markEntries.length;
  });
}

// Until the saved mode is read.
showMode('system');
render();
DARK_PREFERENCE.addEventListener('change', render);
chrome.storage.onChanged.addListener(render);
