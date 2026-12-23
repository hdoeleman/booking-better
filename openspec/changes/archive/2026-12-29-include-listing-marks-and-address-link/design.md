# Design

## Context

See `proposal.md` for the reasons, and `specs/` for the behaviour.

- `booking-undesirable` and Booking Better are both plain JavaScript without a build step. They use the same selectors for property cards, the same property id (`<country>/<slug>` from the web address) and the same sync storage.
- Booking Better reads its whole state again after each storage change, and renders again after page changes, at most once per 100 ms.
- The address code in both extensions was compared line by line on 2026-12-29. The way they find the address, choose the button, build the link and handle text selection is the same. Booking Better adds the switch.

Findings from live map pages on 2026-12-29:

- A pin carries no property id, only a label with the property's name.
- `booking-undesirable` looks for `: <name>,` in the label. That matched 39 of 46 pins in English, 38 of 45 in Dutch and German, and 0 of 44 in Japanese, where the label is `宿泊施設マーカーによると、<name>は、…`.
- Within one page, the text before the name and the character after it were the same for every pin whose property was in the list, in English, French, Arabic and Japanese. The unmatched pins that were looked at (three per language) had the same form.

## Goals / Non-Goals

**Goals:**
- A user of `booking-undesirable` finds the same functions in the same places.
- Existing marks work without conversion.

**Non-Goals:**
- An import function in the popup. The user chose copying by hand.
- Running next to `booking-undesirable`. With both on, each property has two buttons, and the extensions keep separate marks. The README says to turn `booking-undesirable` off.
- Changes to the address code.

## Decisions

### Same storage format as booking-undesirable
Marks are `p:<country>/<slug>: { name, markedAt }`, and the choice to hide is `hideMarked`. The prefixes `n:`, `s:` and `t:` that Booking Better uses do not overlap with these. The switch is `s:marks`, a new entry in `FEATURES`, so a missing value means on.

Alternative: Booking Better's own naming for `hideMarked`, such as `t:hide`. Rejected, because copied data would need conversion.

### Copying by hand
The user runs one command in the developer tools of `booking-undesirable`'s popup that copies its storage as text, and one in Booking Better's popup that saves it. `booking-undesirable` stores only marks and `hideMarked`, so the copy cannot overwrite notes or settings. The exact commands are tested before they go into the README.

### Button in the same places
The button is at the top left of a card in the search results and fixed at the bottom right of the property page, as in `booking-undesirable`. Its classes get Booking Better's prefix `bb-`. There are two differences, for problems seen on live pages:

- On cards beside the map it is at the bottom left. At the top left, Booking.com's wishlist button covers part of it.
- On the property page it is below Booking.com's dialogs, so that it cannot cover a button in them.

Alternative: the bar in the property page's header, next to "Copy clean link". Rejected, because the button would scroll out of view, which it does not do now.

### Recognising pins by the page's own label form
For each pin whose label contains the name of a property in the list, the text before the name and the one character after it are recorded. The combination that occurs most often is the label form of this page. A pin belongs to a property if its label starts with that text, followed by the property's name and that character. If several names fit, the longest is used. Without a pin for a listed property there is no label form, and no pin is dimmed.

Alternatives:
- The rule of `booking-undesirable`. Rejected: it depends on punctuation that differs per language.
- The name anywhere in the label. Rejected: marking "Hotel A" would dim "Hotel A Annex".

### Marked state in an attribute
Cards and pins get the attribute `data-bb-marked` with the value `dimmed` or `hidden`, and not a class, because Booking.com replaces the classes of its elements when it renders them again.

### Dimming the whole card
Everything in a marked card except the button is dimmed, including the note. On cards beside the map the note is inside an element that is dimmed as a whole, so keeping only the notes readable would work on one kind of card and not on the other. The note stays readable on the property page and in the popup. This is why the `color-mode` spec gets an exception.

### Saving before showing
A mark is shown as soon as the user clicks. If the browser reports an error, the state goes back to what it was and the button says "Not saved" with the browser's message in its tooltip. Removing a mark works the same way.

### Current names
As in `booking-undesirable`, the stored name is replaced when Booking.com shows another one, at most once per property per page load, because sync storage allows 120 writes per minute. Pins are matched by name, so the name must be the one in the page's language.

## Risks / Trade-offs

- [A marked property that is not in the list beside the map is matched by its stored name, which can be in another language] → Its pin is then not dimmed. It is dimmed once the property has been shown in the list.
- [Two properties with the same name] → A pin with that name is dimmed if the property in the list, or else the stored one, is marked. The label has nothing to tell them apart. `booking-undesirable` has the same limit.
- [Marks and notes share 512 entries and 100 KB] → A mark that cannot be saved is reported.
- [Booking.com changes its cards or pins] → Buttons or dimming disappear, and the rest of the extension keeps working.
- [Deleting `booking-address-link` cannot be undone reliably] → It is done last, after Booking Better's new version is on GitHub and the address link has been checked, and only after the user confirms it. The local folder goes to the Recycle Bin.
- [The browser may have loaded `booking-address-link` from the folder that is deleted] → The user removes it from the browser's extensions page first.

## Migration Plan

1. Build and check version 1.3.0, commit it and push it.
2. The user reloads Booking Better, copies the marks, and turns `booking-undesirable` off.
3. The user removes `booking-address-link` from the browser and confirms the deletion.
4. The GitHub login on this computer does not have the right to delete repositories (`delete_repo`). The user grants it, or deletes the repository on GitHub's website.
5. The repository and then the folder are deleted.

Going back: version 1.2.0 ignores the new storage entries, so notes and settings are not affected. `booking-undesirable` keeps its own marks throughout.
