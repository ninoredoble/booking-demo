// Everything that changes from one hotel to the next lives in this file.
export interface Room { id: string; name: string; means: string; sleeps: number; beds: string; where: string; has: string; price: number; photos: [file: string, shows: string][] }

export const RESORT = { name: 'Dungguan Beach House', site: 'dungguan.example', checkIn: '2 pm', checkOut: '12 noon', pay: 'Pay at the front desk.' };

export const ROOMS: Room[] = [
  { id: 'pawikan', name: 'Pawikan', means: 'sea turtle', sleeps: 4, beds: '2 double beds', where: 'Ground floor, sea-view deck', has: 'Breakfast, aircon, hot shower, Wi-Fi, TV', price: 3200,
    photos: [['14025023', 'Two double beds with red pillows and a glass door to the garden'], ['14025032', 'The same room from the bathroom side, with a TV and a long bench'], ['14025896', 'A roofed deck with two chairs facing the sea']] },
  { id: 'bangsi', name: 'Bangsi', means: 'flying fish', sleeps: 2, beds: '1 queen bed', where: 'Upstairs, balcony over the water', has: 'Breakfast, electric fan, hot shower, Wi-Fi', price: 2400,
    photos: [['12652920', 'A queen bed beside a balcony with two chairs and the sea behind'], ['19533230', 'Chairs and small tables on a terrace by the bay']] },
  { id: 'kasag', name: 'Kasag', means: 'crab', sleeps: 3, beds: '1 queen bed, 1 daybed', where: 'Upstairs, hammock and terrace', has: 'Breakfast, electric fan, hot shower, Wi-Fi', price: 2800,
    photos: [['34956269', 'A dark wood room with a queen bed, a daybed and a hammock by the windows'], ['5028910', 'A rattan chair and a round table on a wooden terrace']] },
  { id: 'bituon', name: 'Bituon', means: 'star', sleeps: 2, beds: '1 king bed', where: 'Ground floor, opens to a porch', has: 'Breakfast, aircon, hot shower, Wi-Fi, TV', price: 2600,
    photos: [['14025907', 'A king bed under a white net in a room with wooden walls'], ['14025909', 'The same room from the bed side, with a desk and a porch door']] },
  { id: 'sakayan', name: 'Sakayan', means: 'boat', sleeps: 6, beds: '1 king bed, 2 double beds', where: 'Wooden cabin, two bedrooms', has: 'Breakfast, aircon, hot shower, Wi-Fi', price: 4500,
    photos: [['14465265', 'The first bedroom, with two double beds and a wide window'], ['14465273', 'The second bedroom, with a king bed on a wooden floor']] },
  { id: 'kinhason', name: 'Kinhason', means: 'seashell', sleeps: 4, beds: '2 queen beds', where: 'Ground floor, biggest bathroom', has: 'Breakfast, aircon, hot shower, Wi-Fi, desk', price: 3200,
    photos: [['29000312', 'Two queen beds under a white net, with a blue headboard'], ['29000313', 'The same room from the side, with a desk and a tiled bathroom']] },
];

/** Days since 1970 for a calendar date. Working in whole days keeps time zones out of it. */
export type Day = number;
export const today = (): Day => { const n = new Date(); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 864e5; };
export const weekday = (d: Day) => (((d + 4) % 7) + 7) % 7;
export const nextFriday = (): Day => { const t = today(); return t + 1 + ((5 - weekday(t + 1) + 7) % 7); };

/** Nights that went during this visit, because the owner answered a request. */
const gone = new Set<string>();
export const closeNights = (room: string, from: Day, to: Day) => { for (let d = from; d < to; d++) gone.add(room + d); };
export const openNights = () => gone.clear();

/** Sample bookings: made up, but always the same for the same night. The coming weekend always has two rooms gone. */
export function isTaken(room: string, night: Day): boolean {
  if (gone.has(room + night)) return true;
  const fri = nextFriday(), i = ROOMS.findIndex((r) => r.id === room);
  if (night >= fri && night < fri + 2) return room === 'bangsi' || room === 'kinhason';
  const block = Math.floor((night + i * 2) / 3), h = Math.sin(block * 12.9898 + i * 78.233) * 43758.5453;
  return h - Math.floor(h) < (weekday(night) === 5 || weekday(night) === 6 ? 0.34 : 0.14);
}
export const isFree = (room: string, from: Day, to: Day) => { for (let d = from; d < to; d++) if (isTaken(room, d)) return false; return true; };
/** First day on or after `from` when the room is free for that many nights in a row. */
export const nextFree = (room: string, from: Day, n: number): Day | null => { for (let d = from; d < from + 120; d++) if (isFree(room, d, d + n)) return d; return null; };
export const freeRooms = (from: Day, to: Day) => ROOMS.filter((r) => isFree(r.id, from, to));

const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...o });
const short = fmt({ weekday: 'short', day: 'numeric', month: 'short' }), long = fmt({ weekday: 'long', day: 'numeric', month: 'long' }), month = fmt({ month: 'long', year: 'numeric' });
export const dayShort = (d: Day) => short.format(d * 864e5).replace(',', '');
export const dayLong = (d: Day) => long.format(d * 864e5);
export const monthName = (d: Day) => month.format(d * 864e5);
export const peso = (n: number) => '₱' + n.toLocaleString('en-PH');
export const nights = (n: number) => `${n} ${n === 1 ? 'night' : 'nights'}`;
