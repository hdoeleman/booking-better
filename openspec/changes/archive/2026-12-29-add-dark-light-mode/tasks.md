# Tasks

Checks are manual, in a Chromium-based browser with the repository folder loaded unpacked. "The three pages" are a property page with dates, the search results with dates, and the list beside the map.

## 1. Setting and popup

- [x] 1.1 Add the `t:mode` key to `shared.js`: document it in the storage comment, include the mode in `loadState`, add a function that saves it, and add a function that gives light or dark from the mode and the browser's preference. Verify in the popup's console that a missing and an unknown value both give System, and that existing notes and switches still load.
- [x] 1.2 Add the System, Light and Dark radio buttons to `popup.html` and `popup.js`. Verify that System is chosen on first use, that each choice is kept after closing the popup and restarting the browser, and that the arrow keys change the choice.
- [x] 1.3 Give the popup a light and a dark set of colours. Verify all three choices with the browser set to light and to dark, and check text, links, button labels and the "No notes yet." text for a contrast ratio of at least 4.5:1.

## 2. Dark mode on Booking.com's pages

- [x] 2.1 Add `color-mode.js` and its `document_start` entry in `manifest.json`, and move `shared.js` to that entry. Verify on the three pages that Dark changes the theme attributes, that Light restores the original values, and that all existing features still work.
- [x] 2.2 Add the check that the dark theme works. Verify on a property page that the page stays light and readable after removing the dark theme rules or using an unknown theme name in the developer tools, and that a Booking.com page without `data-bui-theme` is unchanged.
- [x] 2.3 Handle elements added later and attributes that are set again. Verify on the search results by changing filters, scrolling to load more results and opening the calendar, and on a property page by opening a room's details.
- [x] 2.4 React to changes of the storage and of the browser's preference. Verify with two open tabs that both change without reloading, for a change in the popup and for a change of the system's setting while System is chosen.
- [x] 2.5 Use light colours for printing. Verify in the print preview of a property page in dark mode, and that the page is dark again after closing the preview.
- [x] 2.6 Add `dark.css` with the page background and the repairs for the search box, review score card, room selection lists, "Compare" checkbox and the space around cards. Verify on the three pages that no white surfaces remain apart from images and embedded content, and that text has a contrast ratio of at least 4.5:1.

## 3. Existing features in dark mode

- [x] 3.1 Recognise scarcity messages in both themes in `content.js`, and render again when `bb-dark` changes. Verify on the search results that the same messages are hidden in light and dark mode, also after changing the mode on an open page, and that crossed-out original prices stay visible.
- [x] 3.2 Add dark colours to `content.css` for floors, prices, notes, the note editor, buttons, errors and the address link. Verify each on a property page, and the price and note on the search results and the list beside the map.

## 4. Documentation and release

- [x] 4.1 Add color mode to the features in `README.md`, including that System is the default, that Light shows Booking.com's own colours, and that some Booking.com pages may stay light. Verify the text against the behaviour in the browser.
- [x] 4.2 Update the description in `manifest.json` and raise the version to 1.2.0. Verify that the browser's extensions page loads the folder without errors and asks for no new permissions.

## 5. Integration checks

- [x] 5.1 Check the home page, the sign-in page and the first checkout page in dark mode, without completing a booking. Verify that each is either dark and readable or completely light. If not, keep that host light and record it in design.md.
- [x] 5.2 Repeat the checks on the three pages in one other language, for example Dutch, and verify that dark mode and hiding sales pressure work the same.
- [x] 5.3 Load the search results five times in dark mode and verify that the page does not stay light for a visible period before it becomes dark.
