# Spec Delta

## MODIFIED Requirements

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

#### Scenario: Content loaded later
- **WHEN** results, dialogs or other parts of the page appear after the page has loaded
- **THEN** they are dark as well

### Requirement: Additions follow the page
The floor, price, note, clean link, address and marking features SHALL have readable colours that match the mode of the page they are on, except for what is on a dimmed property.

#### Scenario: Additions on a dark page
- **WHEN** a property page and search results are shown in dark mode
- **THEN** floors, prices, notes, the note editor, buttons and the address link are readable on the dark background

#### Scenario: Button on a dimmed property
- **WHEN** a marked property is dimmed in light or in dark mode
- **THEN** the button to remove the mark is readable
