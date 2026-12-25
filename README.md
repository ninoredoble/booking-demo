# Dungguan Beach House

A sample booking-request page for an invented beach house. Pick dates, take a room key, look inside a room. The resort, rooms, prices and bookings are all made up.

- `npm run dev` opens it at http://127.0.0.1:4330
- `npm test` builds it and checks rooms, keys, dates, slow signal, no signal and older browsers
- `npm run speed` measures loading on slow networks
- `src/resort.ts` holds everything that changes from one hotel to the next

## Kept light on purpose

- The page, styles and script are one file of about 15 KB compressed, so it works before any picture arrives.
- Room photos load only when a room is opened, one at a time. On a slow signal the next one waits for a swipe.
- What a visitor has loaded opens again with no signal.
- On a computer that can't keep up, the page stops animating.
- Target: browsers from 2020 onward. Tested in Chrome 95 (2021) and current Chrome.

`python3 art/fonts.py` cuts the fonts down. `npm run art` redraws the pictures. See `CREDITS.md` for photos and fonts.
