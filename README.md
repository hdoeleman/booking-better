# Booking Better

A browser extension that adds room floors, prices per night, private notes and a Google Maps link to Booking.com, dims or hides the properties you don't want, hides its sales pressure and adds a dark mode.

Works in Chrome, Edge, Brave, Opera and Vivaldi. Not in Firefox or Safari.

See what it looks like, with screenshots: [Booking Better blog](https://betterbooking.blogspot.com/2026/12/booking-better-free-browser-extension.html).

## Install

1. Download this repository (**Code → Download ZIP**) and unzip it.
2. Open your browser's extensions page: `chrome://extensions`, `edge://extensions`, `brave://extensions`, `opera://extensions` or `vivaldi://extensions`.
3. Turn on **Developer mode** (top right; in Edge, in the left panel).
4. Click **Load unpacked** and select the unzipped folder.

## What it does

- **Floor:** shows the floor under each room type, and whether there is a lift or only stairs. It says "Floor not stated" if the property didn't give the floor.
- **Price:** shows the price per night under the total, and the price per m² if the room size is known.
- **Notes:** click **+ Add note** on a property to write a note. You see it on the property page, in the search results and in the list beside the map. Only you can see your notes. They are saved, and synced if sync is on in your browser.
- **Undesirable properties:** click **✕ Undesirable** on a property you don't want. It is greyed out in the search results, in the list beside the map and on the map. Click **↺ Undo undesirable** to undo that. With the extension's toolbar button you can hide these properties instead of greying them out, see them all, and remove the marks.
- **Clean link:** **Copy clean link** on a property page copies its link with your dates and guests, without tracking codes.
- **Address:** the address on a property page is a link to Google Maps, and you can select and copy it.
- **No sales pressure:** hides messages such as "We have 2 left at this price", deal labels, and Genius and Preferred Partner promotions.
- **Dark mode:** shows Booking.com in dark colours. Choose **System**, **Light** or **Dark** with the extension's toolbar button. **System** is the default and follows your browser or computer. **Light** shows Booking.com's own colours. Photos and maps keep their colours, the checkout and pages for which Booking.com has no dark colours stay light, and prints are always light.

Click the extension's toolbar button to switch each of the others on or off, and to see all your notes.

**Sync:** if sync is on in your browser, your notes, undesirable properties and settings are also on your other computers. Install Booking Better there too, in the same browser. They are not synced between different browsers, for example from Chrome to Edge.

## Privacy

Booking Better collects no data and sends nothing to its maker. See [Privacy](PRIVACY.md).

## Problems

Something not working? [Open an issue](https://github.com/hdoeleman/booking-better/issues/new) and include your browser and the Booking.com page where it goes wrong.

## License

[MIT](LICENSE): you may use, copy, change and redistribute this code, also commercially, as long as the copyright and licence notice stay with it.
