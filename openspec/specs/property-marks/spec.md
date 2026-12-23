# property-marks Specification

## Purpose

Lets users mark properties they do not want as undesirable, so that those properties are dimmed or hidden in the search results, in the list beside the map and on the map.

## Requirements

### Requirement: Mark and unmark a property
Each property in the search results and in the list beside the map, and the property page, SHALL have a button that marks the property as undesirable, and that removes the mark if the property is marked. The button SHALL show which of the two it does.

#### Scenario: Mark in the search results
- **WHEN** the user clicks "Undesirable" on a property in the search results
- **THEN** the property is marked, and the button changes to "Undo undesirable"
- **AND** the property's page is not opened

#### Scenario: Mark in the list beside the map
- **WHEN** the user clicks "Undesirable" on a property in the list beside the map
- **THEN** the property is marked in the list and on the map

#### Scenario: Mark on the property page
- **WHEN** the user clicks "Undesirable" on a property page
- **THEN** the property is marked, and the button stays in view while the page scrolls

#### Scenario: Remove a mark
- **WHEN** the user clicks "Undo undesirable" in any of these places
- **THEN** the mark is removed and the property looks as it did before it was marked

#### Scenario: Results change
- **WHEN** the user filters, sorts or loads more results
- **THEN** every property shown has a button that matches that property's own mark

### Requirement: Marked properties are dimmed
Unless the user chose to hide them, marked properties SHALL be dimmed in the search results, in the list beside the map and on the map. The button SHALL stay fully visible.

#### Scenario: Dimmed in the lists
- **WHEN** a marked property appears in the search results or in the list beside the map
- **THEN** it is grey and faded, including its note, and its button is not

#### Scenario: Dimmed on the map
- **WHEN** a marked property has a pin on the map
- **THEN** the pin is grey and faded, and it cannot be clicked or reached with the keyboard

### Requirement: Marked properties can be hidden
The popup SHALL offer a choice to hide marked properties instead of dimming them. It SHALL be off until the user turns it on, and SHALL take effect on open pages without reloading.

#### Scenario: Hide
- **WHEN** the user turns on hiding while search results with a marked property are open
- **THEN** the property disappears from the search results, from the list beside the map and from the map

#### Scenario: Show again
- **WHEN** the user turns hiding off
- **THEN** the marked properties are visible again and dimmed

#### Scenario: Property page of a marked property
- **WHEN** hiding is on and the user opens the page of a marked property
- **THEN** the page is shown as usual, with the button to remove the mark

### Requirement: Marked properties are recognised on the map in any language
A pin SHALL be treated as a marked property's pin only if its label names that property. This SHALL work in every language of Booking.com.

#### Scenario: Language other than English
- **WHEN** the map is open in Japanese or Arabic and a property in the list beside it is marked
- **THEN** that property's pin is dimmed

#### Scenario: Similar names
- **WHEN** "Hotel A" is marked and the map also has a pin for "Hotel A Annex"
- **THEN** only the pin of "Hotel A" is dimmed

#### Scenario: Pin cannot be identified
- **WHEN** a pin's label does not show for certain which property it belongs to
- **THEN** the pin is left as Booking.com shows it

### Requirement: Marks are listed in the popup
The popup SHALL show how many properties are marked and list them, the most recently marked first, each with a link to its page and a button to remove its mark.

#### Scenario: List of marks
- **WHEN** the user has marked properties and opens the popup
- **THEN** the popup shows their number and their names, the most recently marked first

#### Scenario: Remove one mark
- **WHEN** the user removes a mark in the popup
- **THEN** the property leaves the list and is no longer dimmed or hidden on open pages

#### Scenario: No marks
- **WHEN** no property is marked
- **THEN** the popup says so and does not offer to remove all marks

### Requirement: All marks can be removed at once
The popup SHALL offer to remove all marks, and SHALL ask for confirmation first. Notes and settings SHALL NOT be affected.

#### Scenario: Confirmed
- **WHEN** the user chooses to remove all marks and confirms
- **THEN** no property is marked, and all notes and settings are as they were

#### Scenario: Not confirmed
- **WHEN** the user chooses to remove all marks and does not confirm
- **THEN** all marks are kept

### Requirement: Marks are kept and shared like notes
Marks SHALL be stored only in the browser's sync storage, and a change SHALL appear in all open Booking.com tabs and in the popup without reloading.

#### Scenario: Two tabs
- **WHEN** the user marks a property in one tab while another tab shows the same property
- **THEN** the other tab shows it as marked without being reloaded

#### Scenario: Browser restarted
- **WHEN** the user restarts the browser
- **THEN** the marks and the choice to dim or hide are as they were

#### Scenario: Update from an earlier version
- **WHEN** a user with notes, switched-off features and a chosen color mode updates the extension
- **THEN** those are unchanged, and no property is marked

### Requirement: A mark that cannot be saved is reported
If the browser does not save or remove a mark, the property SHALL keep its previous state and the user SHALL be told.

#### Scenario: Storage full
- **WHEN** the user marks a property and the browser's sync storage is full
- **THEN** the property is not shown as marked, and the button says that the mark was not saved

### Requirement: Marking can be switched off
The popup SHALL have a switch for marking, on by default, that takes effect without reloading the page. Switching it off SHALL NOT delete any marks.

#### Scenario: Switched off
- **WHEN** the user switches marking off while the search results, the map or a property page is open
- **THEN** the buttons disappear, and marked properties and their pins look as they do without the extension

#### Scenario: Switched on again
- **WHEN** the user switches marking on again
- **THEN** the same properties are marked as before

### Requirement: Property without a link or name
A property SHALL be marked by the country and name in its web address. If Booking.com does not show that address for a property in a list, the property SHALL have no button.

#### Scenario: No link on a card
- **WHEN** a property in the search results or in the list beside the map has no link to its page
- **THEN** it has no button and looks as Booking.com shows it

#### Scenario: Name missing
- **WHEN** the user marks a property whose name is not found on the page
- **THEN** the property is marked, and the popup lists it by the part of its web address that identifies it

### Requirement: Marks from booking-undesirable can be copied
Marks and the choice to dim or hide, as stored by the `booking-undesirable` extension, SHALL work unchanged when copied into this extension's storage.

#### Scenario: Copied marks
- **WHEN** the user follows the steps in the README of `booking-undesirable` to copy the marks
- **THEN** the popup lists the same properties, and they are dimmed or hidden as they were in `booking-undesirable`
- **AND** the notes, switches and color mode are unchanged
