# Tasks

## 1. Marks in the lists and on the property page

- [x] 1.1 Add the switch `marks`, the marks and `hideMarked` to `shared.js`, with functions to save and remove marks that report errors. Verify with a profile that has notes, a switched-off feature and a chosen color mode: all three are unchanged after the update, and no property is marked.
- [x] 1.2 Add the button and the dimming to the cards in the search results and in the list beside the map. Verify on live search results for Amsterdam and the map: mark and unmark in both lists, filter, sort and scroll for more results; each button matches its own property, and a click does not open the property.
- [x] 1.3 Add the button to the property page. Verify on a live property page: it stays in view while scrolling, and a mark made there appears in search results in another tab without reloading.
- [x] 1.4 Report marks that are not saved or removed. Verify with a full sync storage: the property is not shown as marked and the button says "Not saved".
- [x] 1.5 Hide marked properties when `hideMarked` is on, and remove all buttons, dimming and hiding when the switch is off. Verify on search results, the list beside the map and a property page that both take effect without reloading, and that the marks are still there after switching on again.
- [x] 1.6 Add colours for light and dark mode. Verify that the button has a contrast of at least 4.5:1 in all its states in both modes, that it covers nothing needed on cards and on the property page, and that prints of a property page do not show it.

## 2. Map pins

- [x] 2.1 Recognise pins by the page's own label form and dim or hide those of marked properties. Verify on the live map in English, Dutch, Japanese and Arabic: the pin of a marked property is dimmed, all other pins are unchanged, and unmarking restores the pin, including its place in the keyboard order.
- [x] 2.2 Verify with test labels that marking "Hotel A" does not dim "Hotel A Annex", and that no pin is dimmed when no listed property has a pin.

## 3. Popup

- [x] 3.1 Add the list of marked properties with their number, the choice to hide, a button to remove each mark, and a button to remove all marks after confirmation. Verify each of them with several marks, one mark and none, in light and dark mode, and that notes and settings are unchanged after removing all marks.

## 4. Copying marks, documentation and version

- [x] 4.1 Find and test the two commands that copy marks from `booking-undesirable`. Verify in a test profile with both extensions, with marks and hiding on: Booking Better lists the same properties and hides them, and its notes, switches and color mode are unchanged.
- [x] 4.2 Update `README.md` with the new feature, the steps to copy marks, and the advice to turn `booking-undesirable` off. Verify that each statement matches what was observed.
- [x] 4.3 Set version 1.3.0 and a description of at most 132 characters in `manifest.json`. Verify that the browser's extensions page shows the version without errors, warnings or new permissions.

## 5. Checks of the whole

- [x] 5.1 Compare the address link with `booking-address-link` on the same live property pages, in English and Dutch: same text, same Google Maps link, selecting without opening it, and other header buttons unchanged. Also check the switch, and a page from which the address data has been removed.
- [x] 5.2 Check that floors, prices, notes, clean link, sales pressure and dark mode still work on the property page, the search results and the list beside the map.
- [x] 5.3 Commit and push Booking Better. Verify that GitHub shows version 1.3.0.

## 6. Delete booking-address-link

- [x] 6.1 Check again that the GitHub repository has no issues, pull requests or commits that are not in the local folder, and that the folder has no files that are not on GitHub. Verify by listing them; if there are any, ask the user first.
- [x] 6.2 Ask the user to remove the extension from the browser, to allow deletion on GitHub, and to confirm deleting the repository and the folder. Verify that the user has answered yes to the deletion.
- [x] 6.3 Delete `hdoeleman/booking-address-link` on GitHub, then move the local folder to the Recycle Bin. Verify that GitHub no longer finds the repository and that the folder is gone.
- [x] 6.4 Verify that `booking-undesirable` is unchanged on GitHub and on this computer, compared with commit `3447bbc`.
