# Proposal

## Why

The user has three extensions for Booking.com: Booking Better, `booking-undesirable` and `booking-address-link`. Booking Better should do what the other two do, so that one extension is enough and `booking-address-link` can be deleted.

## What Changes

- **Marking properties as undesirable (new in Booking Better, taken from `booking-undesirable`):**
  - A button on each property in the search results and in the list beside the map, and on the property page, marks the property and removes the mark.
  - Marked properties are dimmed in the search results, in the list beside the map and on the map itself, or hidden if the user chooses that.
  - The popup lists the marked properties, removes one or all marks, and holds the choice between dimming and hiding.
  - The feature has its own switch in the popup, on by default, like Booking Better's other features.
- **Differences from `booking-undesirable`:**
  - Marked properties are recognised on the map in every language. `booking-undesirable` recognises none in Japanese.
  - If the browser cannot save a mark, the user is told. `booking-undesirable` shows the property as marked although nothing was saved.
  - The button and the list have dark colours in dark mode.
  - On cards beside the map the button is at the bottom left, where the wishlist button does not cover it, and on the property page it does not cover dialogs.
- **Moving existing marks:** the marks are stored in the same format, so the user can copy them with two commands in the browser's developer tools. The README explains how. The extensions cannot read each other's storage.
- **Address link:** Booking Better already does everything `booking-address-link` does, with the same logic. No code changes. The behaviour is written down as a spec and checked on live pages before `booking-address-link` is deleted.
- **Deleting `booking-address-link`:** after Booking Better's new version is on GitHub, the repository is deleted from GitHub and its folder from this computer.
- `booking-undesirable` is not changed or deleted.

## Capabilities

### New Capabilities
- `property-marks`: marking properties as undesirable, how marked properties are shown in lists and on the map, and managing the marks in the popup.
- `address-link`: the address on the property page as selectable text that links to Google Maps. This describes behaviour that exists already.

### Modified Capabilities
- `color-mode`: dimmed properties are exempt from the contrast requirement, and the new button follows the page's colours.

## Impact

- Code: `shared.js`, `content.js`, `content.css`, `popup.html`, `popup.js`, `manifest.json` (version 1.3.0 and description).
- Documentation: `README.md`.
- Storage: new entries `p:<country>/<slug>`, `hideMarked` and `s:marks` in the browser's sync storage. Notes, switches and the color mode are unchanged. Marks share the limits of 512 entries and 100 KB with the notes.
- Permissions: none are added.
- GitHub: `hdoeleman/booking-address-link` is deleted, and links to it stop working. On 2026-12-29 it had no stars, forks, issues, pull requests or releases.
- This computer: the folder `C:\Users\heikk\Documents\source\booking-address-link` is deleted. On 2026-12-29 it was identical to GitHub, with no uncommitted, ignored or stashed files.
