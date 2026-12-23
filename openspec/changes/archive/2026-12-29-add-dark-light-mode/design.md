# Design

## Context

See proposal.md for motivation. The facts below were observed on live pages on 2026-12-29, signed out, on the home page, a property page and the search results, unless a narrower scope is given.

- Booking.com takes most of its colours from CSS variables named `--bui_color_*`. The variables are set per theme, by the attribute `data-bui-theme` on `<body>` and on some nested elements. Values seen: `traveller-light` and `traveller_ex-light`.
- On the property page, the stylesheets also contain `traveller-dark` and `traveller_ex-dark`, with a full set of dark values. Changing `-light` to `-dark` in each attribute made the property page and the search results mostly dark.
- Setting the attribute on `<html>` has no effect, because `<body>` sets it again.
- Some surfaces stayed white with light text on them: the search box, the review score card, the room selection lists, the "Compare" checkbox on cards and the space around cards. Some use `--bui_color_white`, which is `#fff` in both themes; others have fixed colours.
- `content.js` recognises scarcity messages by the computed colour `rgb(212, 17, 30)`. In the dark theme the same messages are `rgb(229, 107, 116)`, so they are not recognised.
- Content scripts run at `document_idle`, after the page is first shown.

The sign-in page (`account.booking.com`) works in the dark theme without repairs. The first checkout page (`secure.booking.com/book.html`) does not: its price summary has light text on a light background. Pages for signed-in users and the payment step were not inspected.

## Goals / Non-Goals

**Goals:**

- Rely on Booking.com's own dark colours, so that the extension carries as few colours for Booking.com's content as possible.
- Leave a page light when dark mode cannot be applied properly.

**Non-Goals:**

- Dark mode on Booking.com pages that carry no theme attribute.
- Dark mode on `secure.booking.com`, the host of the checkout.

## Decisions

### Use Booking.com's own dark theme

Change the suffix `-light` to `-dark` in every `data-bui-theme` attribute. The part before the suffix is kept, so theme names not seen so far also work.

Alternatives considered:

- *Override the `--bui_color_*` variables with own values.* Tested, and it works, but the extension would have to maintain dozens of colours that Booking.com already defines consistently.
- *Invert the page with a CSS filter.* Photos and maps must be inverted back, brand colours change, and a filter on the page changes how fixed elements are positioned.

### Check that the dark theme works before keeping it

After the change, read the computed `--bui_color_background_base` on the themed element. If it is not a dark colour, put the light attribute back. If it is missing, keep the dark attribute until the page's `load` event, because the stylesheets may still be loading. The check runs when the attribute is changed, when a stylesheet has loaded and on `load`.

The theme of `<body>` decides whether the page is dark. An element inside a dark page whose own dark theme does not work keeps its light theme, which defines all its colours.

Without this check, a page whose dark theme was removed could combine the additions' dark colours with a light page.

### Keep the checkout light

`color-mode.js` does nothing on `secure.booking.com`. The price summary there would need repairs, and the payment step cannot be checked without making a booking.

Alternative considered: repairing the first checkout page only. The page would then change from dark to an unchecked payment step.

### Apply the mode in a new script at `document_start`

A new file `color-mode.js`, listed with `shared.js` in a separate `content_scripts` entry with `run_at: document_start`. It:

1. reads the mode from storage and the preference from `matchMedia('(prefers-color-scheme: dark)')`;
2. changes the attributes, and records each original value in the attribute `data-bb-theme` on the same element, so that Light restores exactly what the extension changed;
3. sets the class `bb-dark` on `<html>` only while the page is dark;
4. watches the document with a `MutationObserver` for new elements with `data-bui-theme` and for changes of that attribute, because Booking.com adds dialogs later and its code may set the attribute again;
5. listens to storage changes, preference changes, `beforeprint` and `afterprint`.

`shared.js` is then loaded once, in the first entry. Both entries share one script scope, so `content.js` keeps using it.

Alternative considered: doing this in `content.js` at `document_idle`. The page would be shown in light colours first on every load.

### Repair the remaining white surfaces in a separate style file

A new file `dark.css`, in which every rule starts with `.bb-dark`. It sets the page background from `--bui_color_background_base` and repairs the surfaces listed under Context. For each surface, use the first option that works:

1. a selector on `data-testid`, or on a readable class name such as `hprt-nos-select`, with `--bui_color_*` variables as colours;
2. a different value for `--bui_color_white`, limited to the part of the page that needs it.

The page background needs a selector with the strength of an id, because Booking.com's property page sets its background by id. Icons with a fixed dark colour get the colour of their text.

Do not use generated class names such as `c256f1a28a`, because they change with Booking.com's releases. Do not change `--bui_color_white` for the whole page: in the experiment this also made the price column's header text dark.

### Recognise scarcity messages in both themes

Replace the single colour in `content.js` with the two known ones, for light and dark. Both are always accepted, so the result does not depend on the moment the mode changes. The rule for the crossed-out original price depends on its position and stays as it is.

`content.js` only renders when elements are added or removed, so it must also render when `bb-dark` changes.

Alternative considered: reading the colour from `--bui_color_destructive_foreground`. That follows Booking.com's changes, but would also change what is recognised in light mode, which works today.

### Store the mode under its own key

`"t:mode": "system" | "light" | "dark"` in `chrome.storage.sync`. A missing or unknown value means `system`. The existing prefixes `n:` and `s:` are unchanged, and no migration is needed. The `s:` prefix is not reused, because its values are booleans.

Like the other settings, the mode is synced to the user's other computers. With System, each computer still follows its own setting.

### Selector and colours in the popup

A group of three radio buttons above the switches, which gives keyboard use and a visible choice without extra code. The popup's colours become CSS variables with a light and a dark set. `popup.js` chooses the set with the same function as `color-mode.js`, placed in `shared.js`.

## Risks / Trade-offs

- [Booking.com changes or removes its undocumented dark theme] → The check keeps the page light. The additions follow the page.
- [Booking.com changes individual parts, which then have wrong colours in dark mode] → `dark.css` uses few and stable selectors. Users can choose Light.
- [Reading storage is asynchronous, so a light page may be visible for a moment] → The script starts at `document_start`, before `<body>` exists in most cases. A short flash remains possible.
- [Booking.com's code sets the light theme again repeatedly] → The observer only acts on values that end in `-light`, so its own changes do not trigger it again.
- [Pages that were not inspected, such as those for signed-in users, are partly readable] → Users can choose Light. Repairs go in `dark.css`.
- [Existing users with a dark system see dark pages after the update] → This follows from System as the default. The README says how to choose Light.

## Migration Plan

Users update by replacing the unpacked folder and reloading the extension. Going back to an earlier version is safe: it ignores the key `t:mode`.
