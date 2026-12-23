# Proposal

## Why

Booking.com offers its visitors no dark mode, so people who use a dark browser or system get bright white pages. The extension can offer the choice, for Booking.com's pages as well as for its own popup.

## What Changes

- The popup gets a **Color mode** selector with three choices: **System**, **Light** and **Dark**.
- **System** is the default. It follows the browser's appearance setting, which follows the operating system unless the user set it differently in the browser.
- The chosen mode applies to Booking.com's pages, to what the extension adds to them (floors, prices, notes, buttons, address link) and to the popup.
- A change of the selector, or of the browser or system setting while System is chosen, takes effect without reloading the page.
- **Light** shows Booking.com's pages as Booking.com made them. It is how the feature is switched off.
- Hiding sales pressure keeps working in dark mode. It recognises some messages by their colour, which differs in dark mode.
- After the update, existing users whose browser or system is dark see Booking.com in dark mode without having chosen it.

Out of scope: the checkout, which stays light; changing photos, map tiles and embedded third-party content; a separate mode per page or per computer; other colour themes.

## Capabilities

### New Capabilities

- `color-mode`: choosing between light, dark and the browser's or system's setting, and how that choice applies to Booking.com's pages, the extension's additions and the popup.

### Modified Capabilities

None. The project has no specs yet.

## Impact

- `manifest.json`: a content script that runs at the start of page loading, the description and the version. No new permissions.
- `shared.js`: one new entry in sync storage for the mode. Existing notes and switches are unchanged.
- New script for applying the mode, and new styles for dark mode on Booking.com's pages.
- `content.js`: recognising scarcity messages in both modes.
- `content.css`, `popup.html`, `popup.js`: dark colours and the selector.
- `README.md`: the new feature.
- Depends on Booking.com's own dark theme, which is present in its stylesheets but undocumented.
