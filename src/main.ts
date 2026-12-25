import '@fontsource/sansita/800.css';
import '@fontsource-variable/anek-latin';
import './style.css';
import { ROOMS, type Day, type Room, dayLong, dayShort, freeRooms, isFree, monthName, nextFriday, nights, peso, today, weekday } from './resort';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const art = (n: string) => `${import.meta.env.BASE_URL}art/${n}.webp`;
let from: Day = nextFriday(), to: Day = from + 2, held: Room | null = null;

// The board ----------------------------------------------------------------
const board = $('board');
board.innerHTML = ROOMS.map((r) => `
  <button class="room" type="button" data-room="${r.id}" aria-pressed="false">
    <span class="hang"><img class="sh" src="${art(r.id + '-shadow')}" alt="" width="552" height="696"><img class="key" src="${art(r.id)}" alt="" width="552" height="696"></span>
    <span class="hook"></span>
    <span class="lab"><b>${r.name}</b><span class="st"></span></span>
  </button>`).join('');
const cells = new Map([...board.querySelectorAll<HTMLButtonElement>('.room')].map((b) => [b.dataset.room!, b]));
const swing = (b: HTMLElement, a = 9, delay = 0) => {
  if (calm.matches) return;
  b.querySelector('.hang')!.animate([0, a, -a * 0.62, a * 0.36, -a * 0.18, a * 0.07, 0].map((d) => ({ rotate: `${d}deg` })), { duration: 1700, delay, easing: 'ease-in-out' });
};

function draw() {
  $('in').textContent = dayShort(from); $('out').textContent = dayShort(to);
  $('dates').setAttribute('aria-label', `Check in ${dayLong(from)}, check out ${dayLong(to)}. Change dates`);
  const lost = held && !isFree(held.id, from, to) ? held : null; if (lost) held = null;
  for (const r of ROOMS) {
    const b = cells.get(r.id)!, free = isFree(r.id, from, to), mine = held?.id === r.id, was = b.classList.contains('taken');
    b.classList.toggle('taken', !free); b.classList.toggle('mine', mine); b.setAttribute('aria-pressed', String(mine)); b.setAttribute('aria-disabled', String(!free));
    b.querySelector('.st')!.textContent = !free ? 'Taken' : mine ? 'Your key' : peso(r.price);
    b.setAttribute('aria-label', free ? `${r.name}, ${r.beds}, sleeps ${r.sleeps}, ${peso(r.price)} a night` : `${r.name}, taken on these dates`);
    if (was && free) swing(b, 11);
  }
  const n = to - from, left = freeRooms(from, to).length;
  document.body.classList.toggle('has', !!held);
  $('pick').innerHTML = held ? `<b>${held.name}</b><span>${nights(n)}, ${peso(held.price * n)}</span>` : left ? `<b>${left} ${left === 1 ? 'room is' : 'rooms are'} free</b><span>${lost ? `${lost.name} is taken on those dates` : 'Tap a key to take it'}</span>` : '<b>No rooms are free</b><span>Try other dates</span>';
  $('slot').innerHTML = held ? `<img src="${art(held.id)}" alt="">` : '';
  $<HTMLButtonElement>('go').hidden = !held;
}

/** Moves the key between its hook and the desk, following the real element from place to place. */
function carry(from: DOMRect, el: HTMLElement, back = false) {
  if (calm.matches) return;
  const r = el.getBoundingClientRect(), dx = from.x + from.width / 2 - r.x - r.width / 2, dy = from.y + from.height / 2 - r.y - r.height / 2;
  const base = getComputedStyle(el).rotate; const turn = back ? '-74deg' : '0deg', end = base === 'none' ? '0deg' : base;
  el.animate([{ translate: `${dx}px ${dy}px`, scale: from.height / el.offsetHeight || 1, rotate: turn }, { translate: `${dx * 0.55}px ${dy * 0.5 - 46}px`, offset: 0.45 }, { translate: '0 0', scale: 1, rotate: end }], { duration: 560, easing: 'cubic-bezier(.3,.7,.25,1)' });
}
const box = (el: Element) => { const r = el.getBoundingClientRect(); return new DOMRect(r.x, r.y, r.width, r.height); };

board.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLButtonElement>('.room'); if (!b) return;
  if (b.classList.contains('taken')) { $('pick').innerHTML = `<b>${ROOMS.find((r) => r.id === b.dataset.room)!.name} is taken</b><span>Try another key or other dates</span>`; return; }
  const r = ROOMS.find((x) => x.id === b.dataset.room)!, start = box(b.querySelector('.key')!), old = held;
  held = old?.id === r.id ? null : r; draw();
  if (held) carry(start, $('slot').querySelector('img')!); if (old) swing(cells.get(old.id)!, 13);
});
board.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse') return; const b = (e.target as Element).closest<HTMLElement>('.room'); if (b && !b.contains(e.relatedTarget as Node) && !b.matches('.taken,.mine')) swing(b, 5); });

$('go').addEventListener('click', () => { $('pick').innerHTML = '<b>Next to build</b><span>The guest’s details, then the message you get as the owner</span>'; });

// The calendar -------------------------------------------------------------
const cal = $<HTMLDialogElement>('cal'); let a: Day | null = from, z: Day | null = to, view: Day = from;
const first = (d: Day) => { const t = new Date(d * 864e5); return Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), 1) / 864e5; };
const step = (d: Day, n: number) => { const t = new Date(d * 864e5); return Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + n, 1) / 864e5; };
function paint(focus?: Day) {
  const m = first(view), end = step(m, 1), now = today(); $('calh').textContent = monthName(m); $<HTMLButtonElement>('prev').disabled = m <= first(now);
  let h = '<span></span>'.repeat(weekday(m));
  for (let d = m; d < end; d++) {
    const past = d < now, full = !past && !freeRooms(d, d + 1).length, on = d === a || d === z, mid = a !== null && z !== null && d > a && d < z;
    h += `<button type="button" data-d="${d}" class="${on ? 'on' : ''}${mid ? ' mid' : ''}${full ? ' full' : ''}" ${past ? 'disabled' : ''} aria-pressed="${on}" aria-label="${dayLong(d)}${full ? ', full' : ''}">${d - m + 1}</button>`;
  }
  $('days').innerHTML = h; $<HTMLButtonElement>('done').disabled = a === null || z === null;
  const n = a !== null && z !== null ? freeRooms(a, z).length : 0;
  $('hint').textContent = a === null || z === null ? 'Now tap the day you leave.' : `${nights(z - a)}, ${n ? `${n} ${n === 1 ? 'room' : 'rooms'} free` : 'no rooms free'}`;
  if (focus !== undefined) $('days').querySelector<HTMLElement>(`[data-d="${focus}"]`)?.focus();
}
$('dates').addEventListener('click', () => { a = from; z = to; view = from; paint(); cal.showModal(); $('days').querySelector<HTMLElement>('.on')?.focus(); });
$('days').addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('button'); if (!b) return; const d = Number(b.dataset.d);
  if (a === null || z !== null || d <= a) { a = d; z = null; } else z = Math.min(d, a + 14); paint(d);
});
$('days').addEventListener('keydown', (e) => {
  const k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key], b = (e.target as Element).closest<HTMLElement>('button'); if (!k || !b) return; e.preventDefault();
  const d = Math.max(today(), Number(b.dataset.d) + k); view = d; paint(d);
});
$('prev').addEventListener('click', () => { view = step(view, -1); paint(); }); $('next').addEventListener('click', () => { view = step(view, 1); paint(); });
$('cancel').addEventListener('click', () => cal.close()); cal.addEventListener('click', (e) => { if (e.target === cal) cal.close(); });
$('done').addEventListener('click', () => { if (a === null || z === null) return; from = a; to = z; cal.close(); draw(); });

draw(); ROOMS.forEach((r, i) => swing(cells.get(r.id)!, 7, 250 + i * 90));
