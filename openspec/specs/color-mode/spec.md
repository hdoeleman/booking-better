# color-mode Specification

## Purpose

Lets users see Booking.com and the extension's popup in light or dark colours, following the browser's or system's setting unless they choose otherwise.

## Requirements

### Requirement: Color mode selector
The popup SHALL offer a color mode selector with exactly three choices, System, Light and Dark, and SHALL show which one is chosen. System SHALL be chosen until the user chooses another mode.

#### Scenario: First use
- **WHEN** a user who has never chosen a mode opens the popup
- **THEN** the selector shows System as chosen

#### Scenario: Update from an earlier version
- **WHEN** a user with saved notes and switched-off features updates the extension
- **THEN** the selector shows System as chosen
- **AND** the notes and switches are as they were before the update

#### Scenario: Keyboard use
- **WHEN** a user moves to the selector with the keyboard
- **THEN** the user can choose each mode without a mouse

### Requirement: System follows the browser or system
While System is chosen, the mode SHALL be the one the browser reports as preferred, and SHALL follow it when it changes.

#### Scenario: Dark preference
- **WHEN** System is chosen and the browser reports a preference for dark
- **THEN** Booking.com's pages and the popup are dark

#### Scenario: Light or no preference
- **WHEN** System is chosen and the browser does not report a preference for dark
- **THEN** Booking.com's pages and the popup are light

#### Scenario: Preference changes while a page is open
- **WHEN** System is chosen and the browser's or system's setting changes from light to dark
- **THEN** open Booking.com pages become dark without being reloaded

### Requirement: Explicit choice overrides the browser or system
While Light or Dark is chosen, that mode SHALL apply whatever the browser or system prefers.

#### Scenario: Dark chosen on a light system
- **WHEN** the user chooses Dark and the browser prefers light
- **THEN** Booking.com's pages and the popup are dark

#### Scenario: Light chosen on a dark system
- **WHEN** the user chooses Light and the browser prefers dark
- **THEN** Booking.com's pages and the popup are light

### Requirement: Choice is saved and applied everywhere
The chosen mode SHALL be saved with the user's other settings and SHALL apply to all open Booking.com pages that support dark mode and to the popup without reloading.

#### Scenario: Choice made with pages open
- **WHEN** the user chooses Dark in the popup while two Booking.com tabs are open
- **THEN** the popup and both tabs become dark without being reloaded

#### Scenario: Browser restarted
- **WHEN** the user chooses Dark and restarts the browser
- **THEN** Dark is still chosen

### Requirement: Light leaves Booking.com's colours unchanged
While the mode is light, the extension SHALL NOT change the colours of Booking.com's own content. This is how the feature is switched off.

#### Scenario: Switching back from dark
- **WHEN** the user changes the mode from Dark to Light on an open page
- **THEN** Booking.com's content has the colours it has without the extension

### Requirement: Dark mode covers the main pages
In dark mode, the property page, the search results and the list beside the map SHALL have dark backgrounds, and their text SHALL have a contrast ratio of at least 4.5:1 with its background, except text that is disabled or on a property that is dimmed because the user marked it as undesirable.

#### Scenario: Property page
- **WHEN** a property page with dates is opened in dark mode
- **THEN** the search box, header, review score card, room table with its selection lists, reviews and footer are dark with readable text

#### Scenario: Search results
- **WHEN** search results are opened in dark mode
- **THEN** the search box, filters, sorting and property cards are dark with readable text

#### Scenario: List beside the map
- **WHEN** the map is opened from the search results in dark mode
- **THEN** the property cards in the list beside it are dark with readable text

#### Scenario: Popups on the map
- **WHEN** the user points at or clicks a city or a property on the map in dark mode
- **THEN** the popup is dark with readable text

#### Scenario: Cookie banner
- **WHEN** Booking.com shows its cookie banner or cookie settings in dark mode
- **THEN** they are dark with readable text

#### Scenario: Content loaded later
- **WHEN** results, dialogs or other parts of the page appear after the page has loaded
- **THEN** they are dark as well

### Requirement: Dark mode covers parts with fixed light colours
On every page shown in dark mode, parts for which Booking.com has set fixed light colours SHALL get a dark background when the part appears. Text and icons on a dark background SHALL get a readable colour if theirs is too dark, and red, green and blue text SHALL stay red, green and blue. Light grey lines SHALL become dark grey.

#### Scenario: Cards with a fixed white background
- **WHEN** a page in dark mode contains cards with a fixed white background and dark text
- **THEN** the cards are dark and their text and icons are readable

#### Scenario: Other parts of Booking.com
- **WHEN** the pages for flights, car rental, activities or airport transfers are opened in dark mode
- **THEN** their search boxes, results and dialogs are dark with readable text

#### Scenario: Codes to scan
- **WHEN** a page in dark mode contains a QR code on a white background
- **THEN** the code keeps its white background

### Requirement: Images and embedded content keep their colours
In dark mode, the extension SHALL NOT change the colours of photos, map tiles or embedded third-party content.

#### Scenario: Photos and map
- **WHEN** a property page and the map are opened in dark mode
- **THEN** the photos and the map tiles look the same as in light mode

### Requirement: Pages without a usable dark theme stay light
If Booking.com's dark theme is missing from a page or does not give dark backgrounds, that page SHALL stay completely light, including what the extension adds to it.

#### Scenario: Page without theme information
- **WHEN** a Booking.com page that carries no theme information is opened in dark mode
- **THEN** the page looks the same as in light mode

#### Scenario: Booking.com removes its dark theme
- **WHEN** a page carries theme information but its stylesheets contain no dark theme
- **THEN** the page looks the same as in light mode and all its text is readable

### Requirement: Checkout stays light
The checkout pages SHALL stay light, whatever mode is chosen.

#### Scenario: Checkout in dark mode
- **WHEN** the user reserves a room while the mode is dark
- **THEN** the checkout page looks the same as in light mode

### Requirement: Additions follow the page
The floor, price, note, clean link, address and marking features SHALL have readable colours that match the mode of the page they are on, except for what is on a dimmed property.

#### Scenario: Additions on a dark page
- **WHEN** a property page and search results are shown in dark mode
- **THEN** floors, prices, notes, the note editor, buttons and the address link are readable on the dark background

#### Scenario: Button on a dimmed property
- **WHEN** a marked property is dimmed in light or in dark mode
- **THEN** the button to remove the mark is readable

### Requirement: Sales pressure stays hidden in dark mode
Hiding sales pressure SHALL hide the same content in dark mode as in light mode.

#### Scenario: Scarcity message on a card
- **WHEN** sales pressure is hidden and a search result says how many rooms are left at this price
- **THEN** the message is hidden in light mode and in dark mode

#### Scenario: Original price
- **WHEN** sales pressure is hidden and a search result shows a crossed-out original price
- **THEN** the original price is visible in light mode and in dark mode

### Requirement: Printing uses light colours
Printing a Booking.com page SHALL use the light mode, whatever mode is chosen.

#### Scenario: Print from dark mode
- **WHEN** the user prints a page that is shown in dark mode
- **THEN** the print has Booking.com's light colours
- **AND** the page is dark again after printing
