// The three texts, word for word. No page code in here, so test/guest.mjs can read them on its own.
// Each fits in one paid text of 160 letters, apart from a guest's own note. Plain letters only: one peso sign or curly quote cuts that to 70.
import type { Request } from './ask.ts';
import { RESORT, dayShort, freeRooms, nights, peso } from './resort.ts';

export const LINK = `${RESORT.site}/r/7K4Q`;
const cash = (n: number) => peso(n).replace('₱', 'P'), dates = (r: Request) => `${dayShort(r.from)} to ${dayShort(r.to)}`;
const stay = (r: Request) => `${nights(r.to - r.from)}, ${cash(r.room.price * (r.to - r.from))}`;
const list = (a: string[]) => (a.length < 2 ? a.join() : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);

/** To the owner, when a guest asks for a room. */
export const newRequest = (r: Request) => `New booking request
${r.room.name}, ${r.guests} ${r.guests === 1 ? 'guest' : 'guests'}
${dates(r)}
${stay(r)}
${r.name}
${r.phone}${r.note ? `\nNote: ${r.note.replace(/\s+/g, ' ')}` : ''}
Confirm or decline: ${LINK}`;

/** To the guest, when the owner says yes. */
export const yes = (r: Request) => `${RESORT.name}: your stay is confirmed.
${r.room.name}, ${dates(r)}
${stay(r)}
Check in from ${RESORT.checkIn}. ${RESORT.pay}
See you soon!`;

/** Rooms that are still free on those nights and big enough. */
export const others = (r: Request) => freeRooms(r.from, r.to).filter((o) => o !== r.room && o.sleeps >= r.guests).map((o) => o.name);
/** To the guest, when the owner says no. It offers what is left, so the hotel may still keep the guest. */
export const no = (r: Request) => { const left = others(r); return `Sorry, ${r.room.name} is no longer free from ${dates(r)}.
${left.length ? `Still free: ${list(left)}.\nPick a room` : 'Try other dates'}: ${RESORT.site}`; };
