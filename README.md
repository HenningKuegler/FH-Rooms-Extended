# FH-Room-Extended
Browser extension for Chromium browsers (Chrome, Edge, Brave, …) that adds filters, availability colors and booking
shortcuts to [rooms.fh-dortmund.de](https://rooms.fh-dortmund.de), and also checks the library group rooms
(EF44 Bibliothek) that are booked through anny.co.

This Plug in was created using Claude Sonnet 5.5 and Opus 5.5, use only on own risk!

## Features
- **Time filter (Von / Bis):** type any time or pick one from the 15-minute suggestions (08:00–22:00). All colors,
  hints and booking links use this range.
- **People filter:** minimum / maximum number of places, optionally counting workspaces only ("Nur Arbeitsplätze").
- **Room type filter:** filter by room type, including the combined option "Focus Work (All)".
- **Availability colors:** on the room plan, desks turn green (free) or red (booked) for the selected time. In the
  room list and on the dashboard, rooms and desks are colored the same way and get a "Frei / Belegt" label.
- **One-click booking:** "Buchen" buttons on the room plan dialog, the room list and the dashboard open the booking
  page with the start and end time already filled in (adjusted to the earliest start time and the maximum booking
  duration if needed).
- **Time tips:** if shortening the selected range by a few minutes would free up more rooms, a tip with one-click
  buttons appears.
- **Booking chains:** "Ketten suchen" finds the fewest bookings that together cover the selected range, switching
  rooms in between (with a minimum duration per booking).
- **EF44 Bibliothek (anny.co):** shows whether one of the library group rooms is free for the selected time
  (green: free, orange: only partly free, red: nothing free), with a button to the anny overview of all rooms for that
  day. A notice below the filters lists free rooms, chains that combine FH rooms with a library room, or the free
  slots. Booking chains include the library rooms too.

All filter settings are saved in the browser and restored on the next visit.

## Installation
1. Download or clone this repository.
2. Open `chrome://extensions` (Edge: `edge://extensions`) and turn on **Developer mode**.
3. Click **Load unpacked** and select the project folder.
4. Accept the permission for `b.anny.co` (needed to read the library room availability).

After an update, click the reload icon of the extension on the extensions page and reload rooms.fh-dortmund.de.

## Quick start
1. Open [rooms.fh-dortmund.de](https://rooms.fh-dortmund.de) and go to a room plan, a room list or the dashboard.
2. Set **Von / Bis** to the time you need, and optionally the number of people and the room type.
3. Green means free for the whole range. Click a room or its **Buchen** button to open the booking page with your time
   already filled in.
4. Nothing fits? Use a time tip, or set a minimum duration and click **Ketten suchen** to get a sequence of bookings.
5. Check the **EF44 Bibliothek** box for the library rooms and click **Übersicht öffnen** to book them on anny.co.

## Notes on the library rooms (anny.co)
- Library rooms are booked in fixed 2-hour slots (08–10, 10–12, …), and anny allows only one booking per day. By
  default a range therefore has to fit into one slot, and a chain uses at most one library room.
- **Mehrere Buchungen** lifts that limit: back-to-back free slots of a room count as one free range (e.g. 12–14 +
  14–16) and chains may use several library rooms. anny may still reject a second booking on the same day.
- Library rooms count as 8 places and are hidden when a room type filter is set.
- Bookings themselves happen on anny.co (FH email address required). The extension only reads the public
  availability from `b.anny.co`.
