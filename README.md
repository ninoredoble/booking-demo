# Dungguan Beach House

A sample booking-request page for an invented beach house. Pick dates, take a room key, look inside a room, send a request, then see the owner's text and answer it. The resort, rooms, prices and bookings are all made up.

Try it: https://ninoredoble.github.io/booking-demo/

- `npm run dev` opens it at http://127.0.0.1:4330
- `npm test` builds it and checks rooms, keys, dates, the guest's form, the owner's texts, slow signal, no signal and older browsers
- `npm run speed` measures loading on slow networks
- `src/resort.ts` holds everything that changes from one hotel to the next
- `src/guest.ts` reads names and mobile numbers the way guests here type them

## The guest's form

- Nothing typed is sent or saved. It stays in the page until "Start again" or a reload, so one visitor never sees another's details.
- Taps are ignored for a third of a second after a sheet opens or closes, so a double tap can't press the next red button.

## The owner's texts

- `src/texts.ts` holds all three texts. Each fits in one paid text of 160 plain letters, apart from a guest's own note. A test checks every room over a month of dates.
- A text can't hold buttons, so its link opens Confirm and Decline. The page says so.
- Either answer closes those nights on the board. "Start again" opens them and clears the guest's details.
- Real ones can go by email at first, which costs nothing to send.

## Kept light on purpose

- The page, styles and script are one file of about 20 KB compressed, so it works before any picture arrives.
- Room photos load only when a room is opened, one at a time. On a slow signal the next one waits for a swipe.
- What a visitor has loaded opens again with no signal.
- On a computer that can't keep up, the page stops animating.
- Target: browsers from 2020 onward. Tested in Chrome 95 (2021) and current Chrome.

`python3 art/fonts.py` cuts the fonts down. `npm run art` redraws the pictures. See `CREDITS.md` for photos and fonts.
