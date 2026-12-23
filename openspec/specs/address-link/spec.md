# address-link Specification

## Purpose

Lets users select and copy the address on a property page and open it in Google Maps, which Booking.com's own address button does not allow.

## Requirements

### Requirement: Address links to Google Maps
The address in the header of the property page SHALL be a link that opens that address in Google Maps in a new tab. The search results and the list beside the map are not affected.

#### Scenario: Click the address
- **WHEN** the user clicks the address on a property page
- **THEN** Google Maps opens in a new tab with a search for that address

#### Scenario: Other buttons in the header
- **WHEN** the header also has other buttons, such as the distance to the nearest station
- **THEN** those buttons are unchanged

#### Scenario: Header rendered again
- **WHEN** Booking.com renders the header again after the page has loaded
- **THEN** the address appears once, as the link

### Requirement: Address can be selected
The user SHALL be able to select the address with the mouse and copy it, without opening Google Maps.

#### Scenario: Select by dragging
- **WHEN** the user drags over the address and releases the mouse
- **THEN** the text is selected and Google Maps does not open

### Requirement: Address link can be switched off
The popup SHALL have a switch for the address link, on by default, that takes effect without reloading the page.

#### Scenario: Switched off
- **WHEN** the user switches the address link off while a property page is open
- **THEN** Booking.com's own address button is back and the link is gone

### Requirement: Address data missing
If the page's data holds no address, the link SHALL use the address that Booking.com shows in the header. If there is none either, the header SHALL be left unchanged.

#### Scenario: No address in the page's data
- **WHEN** a property page has no address in its data but shows one in the header
- **THEN** the shown address is the link's text and the place searched for

#### Scenario: No address at all
- **WHEN** a property page has no address in its data or in the header
- **THEN** the header looks as Booking.com shows it
