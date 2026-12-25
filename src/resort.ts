// Everything that changes from one hotel to the next lives in this file.
export interface Room { id: string; name: string; means: string; sleeps: number; beds: string; price: number }

export const RESORT = { name: 'Dungguan Beach House', checkIn: '2 pm', checkOut: '12 noon' };

export const ROOMS: Room[] = [
  { id: 'pawikan', name: 'Pawikan', means: 'turtle', sleeps: 4, beds: '2 queen beds', price: 3200 },
  { id: 'bangsi', name: 'Bangsi', means: 'flying fish', sleeps: 2, beds: '1 queen bed', price: 2400 },
  { id: 'kasag', name: 'Kasag', means: 'crab', sleeps: 3, beds: '1 queen, 1 single', price: 2800 },
  { id: 'bituon', name: 'Bituon', means: 'star', sleeps: 2, beds: '1 king bed', price: 2600 },
  { id: 'sakayan', name: 'Sakayan', means: 'boat', sleeps: 6, beds: '2 queen, 2 single', price: 4500 },
  { id: 'kinhason', name: 'Kinhason', means: 'seashell', sleeps: 4, beds: '2 queen beds', price: 3200 },
];

/** Days since 1970 for a calendar date. Working in whole days keeps time zones out of it. */
export type Day = number;
export const today = (): Day => { const n = new Date(); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 864e5; };
export const weekday = (d: Day) => (((d + 4) % 7) + 7) % 7;
export const nextFriday = (): Day => { const t = today(); return t + 1 + ((5 - weekday(t + 1) + 7) % 7); };

/** Sample bookings: made up, but always the same for the same night. The coming weekend always has two rooms gone. */
export function isTaken(room: string, night: Day): boolean {
  const fri = nextFriday(), i = ROOMS.findIndex((r) => r.id === room);
  if (night >= fri && night < fri + 2) return room === 'bangsi' || room === 'kinhason';
  const block = Math.floor((night + i * 2) / 3), h = Math.sin(block * 12.9898 + i * 78.233) * 43758.5453;
  return h - Math.floor(h) < (weekday(night) === 5 || weekday(night) === 6 ? 0.34 : 0.14);
}
export const isFree = (room: string, from: Day, to: Day) => { for (let d = from; d < to; d++) if (isTaken(room, d)) return false; return true; };
export const freeRooms = (from: Day, to: Day) => ROOMS.filter((r) => isFree(r.id, from, to));

const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...o });
const short = fmt({ weekday: 'short', day: 'numeric', month: 'short' }), long = fmt({ weekday: 'long', day: 'numeric', month: 'long' }), month = fmt({ month: 'long', year: 'numeric' });
export const dayShort = (d: Day) => short.format(d * 864e5).replace(',', '');
export const dayLong = (d: Day) => long.format(d * 864e5);
export const monthName = (d: Day) => month.format(d * 864e5);
export const peso = (n: number) => '₱' + n.toLocaleString('en-PH');
export const nights = (n: number) => `${n} ${n === 1 ? 'night' : 'nights'}`;
