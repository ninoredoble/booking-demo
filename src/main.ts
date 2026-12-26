import './style.css';
import { type Request, forget, onAsk, openAsk } from './ask.ts';
import blurs from './blur-photos.json' with { type: 'json' };
import { key, shadow } from './board.ts';
import { $, closeBox, openBox, rise, slowNet, still, watchSpeed } from './device.ts';
import { type Answer, onOwner, openOwner } from './owner.ts';
import { RESORT, ROOMS, type Day, type Room, closeNights, dayLong, dayShort, freeRooms, isFree, monthName, nextFree, nextFriday, nights, openNights, peso, today, weekday } from './resort.ts';

let from: Day = nextFriday(), to: Day = from + 2, held: Room | null = null, sent: Request | null = null, ended: { name: string; answer: Answer } | null = null;

// The board ----------------------------------------------------------------
const board = $('board');
const cells = new Map([...board.querySelectorAll<HTMLElement>('.room')].map((b) => [b.dataset.room!, b]));
const swing = (b: HTMLElement, a = 9, delay = 0) => {
  if (still()) return;
  b.querySelector('.hang')!.animate([0, a, -a * 0.62, a * 0.36, -a * 0.18, a * 0.07, 0].map((d) => ({ transform: `rotate(${d}deg)` })), { duration: 1700, delay, easing: 'ease-in-out' });
};

function draw() {
  $('in').textContent = dayShort(from); $('out').textContent = dayShort(to);
  $('dates').setAttribute('aria-label', `Check in ${dayLong(from)}, check out ${dayLong(to)}. Change dates`);
  const lost = held && !isFree(held.id, from, to) ? held : null; if (lost) held = null;
  if (sent && (sent.room !== held || sent.from !== from || sent.to !== to)) sent = null; // another room or other dates is a new request
  for (const r of ROOMS) {
    const b = cells.get(r.id)!, free = isFree(r.id, from, to), mine = held?.id === r.id, was = b.classList.contains('taken');
    const take = b.querySelector('.take')!, lab = b.querySelector('.lab')!;
    b.classList.toggle('taken', !free); b.classList.toggle('mine', mine); take.setAttribute('aria-pressed', String(mine));
    b.querySelector('.st')!.textContent = !free ? 'Taken' : mine ? (sent ? 'Requested' : 'Your key') : peso(r.price);
    take.setAttribute('aria-label', free ? `${r.name} key, ${peso(r.price)} a night` : `${r.name}, taken on these dates`);
    lab.setAttribute('aria-label', `See inside ${r.name}, sleeps ${r.sleeps}, ${free ? `${peso(r.price)} a night` : 'taken on these dates'}`);
    if (was && free) swing(b, 11);
  }
  const n = to - from, left = freeRooms(from, to).length;
  document.body.classList.toggle('has', !!held);
  if (held) ended = null;
  $('pick').innerHTML = ended ? `<b>${ended.name} is ${ended.answer === 'yes' ? 'booked' : 'marked taken'}</b><span>The next guest sees an empty hook</span>` : sent ? `<b>Request sent</b><span>The owner will text you</span>` : held ? `<b>${held.name}</b><span>${nights(n)}, ${peso(held.price * n)}</span>` : left ? `<b>${left} ${left === 1 ? 'room is' : 'rooms are'} free</b><span>${lost ? `${lost.name} is taken on those dates` : 'Tap a key to take it, or a name to look inside'}</span>` : '<b>No rooms are free</b><span>Try other dates</span>';
  $('slot').innerHTML = held ? key(held.id) : '';
  $('go').hidden = !held && !ended; $('go').textContent = ended ? 'Start again' : sent ? 'See request' : 'Request room';
}

/** Moves the key from where it was to the desk, where it lies on its side. */
function carry(from: DOMRect, el: HTMLElement) {
  if (still() || !from.width) return;
  const r = el.getBoundingClientRect(), dx = from.x + from.width / 2 - r.x - r.width / 2, dy = from.y + from.height / 2 - r.y - r.height / 2, s = from.height / el.offsetHeight || 1;
  el.animate([{ transform: `translate(${dx}px,${dy}px) rotate(0deg) scale(${s})` }, { transform: `translate(${dx * 0.55}px,${dy * 0.5 - 46}px) rotate(-30deg) scale(${(s + 1) / 2})`, offset: 0.45 }, { transform: 'translate(0,0) rotate(-74deg) scale(1)' }], { duration: 560, easing: 'cubic-bezier(.3,.7,.25,1)' });
}
const box = (el: Element) => { const r = el.getBoundingClientRect(); return new DOMRect(r.x, r.y, r.width, r.height); };

/** Takes this room's key, or hangs it back up if it is already on the desk. */
function toggle(r: Room, start: DOMRect) {
  if (sent?.room === r) return openAsk(sent, sent); // already asked for, so show that instead of dropping it
  const old = held; held = old?.id === r.id ? null : r; draw();
  if (held) carry(start, $('slot').querySelector('img')!); if (old) swing(cells.get(old.id)!, 13);
}
board.addEventListener('click', (e) => {
  const t = e.target as Element, b = t.closest<HTMLElement>('.room'); if (!b) return;
  const r = ROOMS.find((x) => x.id === b.dataset.room)!;
  if (t.closest('.lab')) return showRoom(r);
  if (b.classList.contains('taken')) { $('pick').innerHTML = `<b>${r.name} is taken</b><span>Tap its name to see when it is free</span>`; return; }
  toggle(r, box(b.querySelector('.key')!));
});
board.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse') return; const b = (e.target as Element).closest<HTMLElement>('.take'); if (b && !b.contains(e.relatedTarget as Node) && !b.closest('.taken,.mine')) swing(b, 5); });

$('go').addEventListener('click', () => { if (held) openAsk({ room: held, from, to }, sent); else if (ended) again(); });
/** Back to the first screen, with every key where it was. */
function again() { const old = held; held = ended = null; forget(); openNights(); from = nextFriday(); to = from + 2; draw(); if (old) swing(cells.get(old.id)!, 13); $('dates').focus({ preventScroll: true }); }
onAsk((r) => { sent = r; draw(); }, again, () => { if (sent) openOwner(sent); });
// Either answer closes those nights: the room is booked, or the owner said it isn't free.
onOwner((answer) => { if (!sent) return; const { room, from: a, to: z } = sent; closeNights(room.id, a, z); held = null; ended = { name: room.name, answer }; forget(); draw(); $('go').focus({ preventScroll: true }); });

// Inside a room ------------------------------------------------------------
const info = $<HTMLDialogElement>('info'), infoin = $('infoin');
const files = (f: string, type: string) => `./photos/${f}-720.${type} 720w, ./photos/${f}-1280.${type} 1280w`;
function photo(f: string, shows: string) {
  const sizes = slowNet() ? '320px' : '(min-width: 900px) 600px, (min-width: 640px) 500px, 88vw';
  return `<source type="image/avif" srcset="${files(f, 'avif')}" sizes="${sizes}"><img src="./photos/${f}-720.webp" srcset="${files(f, 'webp')}" sizes="${sizes}" alt="${shows}" width="1280" height="853" decoding="async">`;
}
function showRoom(r: Room) {
  const n = to - from, free = isFree(r.id, from, to), mine = held?.id === r.id, next = free ? null : nextFree(r.id, from, n);
  const row = (k: string, v: string) => `<div><dt>${k}</dt><dd>${v}</dd></div>`, day = (d: Day) => dayShort(d).replace(/ /g, '\u00a0'), whole = (list: string) => list.split(', ').map((x) => `<span>${x}</span>`).join(', ');
  const rows = [
    ...(free ? [row('Price', `<b>${peso(r.price * n)}</b> for ${nights(n)}<br>${peso(r.price)} a night`)] : [row('Taken', `${day(from)} to ${day(to)}`), ...(next === null ? [] : [row('Free from', `<b>${day(next)}</b> for ${nights(n)}`)]), row('Price', `${peso(r.price)} a night`)]),
    row('Beds', whole(`${r.beds}, sleeps ${r.sleeps}`)), row('Where', r.where), row('Included', whole(r.has)),
    ...(free ? [row('Check in', `${day(from)}, from ${RESORT.checkIn}`), row('Check out', `${day(to)}, by ${RESORT.checkOut}`)] : []),
  ].join('');
  infoin.innerHTML = `<div class="shots"><div class="strip" tabindex="0" role="group" aria-label="${r.photos.length} photos of ${r.name}">${r.photos.map(([f]) => `<picture style="background-image:url(data:image/webp;base64,${(blurs as Record<string, string>)[f]})"></picture>`).join('')}</div><button class="nextp" type="button" aria-label="Next photo"></button></div>
  <div class="card">${free && !mine ? `<div class="tag" aria-hidden="true">${shadow(r.id)}${key(r.id)}</div>` : ''}<h2 id="infoh">${r.name}</h2><p class="means">Bisaya for ${r.means}</p>
    <dl>${rows}</dl>
    <p class="fine">Sample photos from Pexels. Yours would go here.</p></div>
  <div class="infob"><button type="button" class="txt" data-do="back" autofocus>Back</button><button type="button" class="go" data-do="${mine || free ? 'take' : next === null ? 'dates' : 'move'}">${mine ? (sent ? 'See request' : 'Put the key back') : free ? 'Take this key' : next === null ? 'Change dates' : `Stay from ${dayShort(next)}`}</button></div>`;
  // One photo at a time, so the first is never held up by the others. On a slow signal the rest wait for a swipe.
  const strip = infoin.querySelector<HTMLElement>('.strip')!, frames = [...strip.querySelectorAll('picture')], lazy = slowNet(); let at = 0;
  const fill = () => { const f = frames[at], p = r.photos[at++]; if (!f || !p) return; f.innerHTML = photo(...p); const i = f.querySelector('img')!, more = () => { if (!lazy) fill(); }; i.onload = more; i.onerror = () => { f.innerHTML = '<span>This photo needs a signal</span>'; more(); }; };
  const end = () => strip.scrollLeft + strip.clientWidth > strip.scrollWidth - 20;
  strip.addEventListener('scroll', () => { while (lazy && at < frames.length && strip.scrollLeft > frames[at].offsetLeft - strip.clientWidth) fill(); nextp.classList.toggle('prev', end()); nextp.setAttribute('aria-label', end() ? 'First photo' : 'Next photo'); }, { passive: true });
  const nextp = infoin.querySelector<HTMLElement>('.nextp')!;
  nextp.addEventListener('click', () => strip.scrollTo({ left: end() ? 0 : strip.scrollLeft + frames[0].offsetWidth, behavior: still() ? 'auto' : 'smooth' }));
  infoin.querySelector<HTMLElement>('[data-do=back]')!.addEventListener('click', () => closeBox(info));
  infoin.querySelector<HTMLElement>('.infob .go')!.addEventListener('click', (e) => {
    const what = (e.currentTarget as HTMLElement).dataset.do, tag = infoin.querySelector('.tag .key'), start = tag ? box(tag) : new DOMRect(); closeBox(info);
    if (what === 'dates') return openDates(); if (what === 'move') { from = next!; to = next! + n; ended = null; draw(); return; }
    toggle(r, start);
  });
  cells.get(r.id)!.querySelector<HTMLElement>('.lab')!.focus({ preventScroll: true }); // Back returns here, also in Safari
  openBox(info); fill(); infoin.querySelector('.card')!.scrollTop = 0;
  rise(infoin);
}
info.addEventListener('click', (e) => { if (e.target === info) closeBox(info); });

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
const openDates = () => { a = from; z = to; view = from; paint(); openBox(cal); $('days').querySelector<HTMLElement>('.on')?.focus(); };
$('dates').addEventListener('click', openDates);
$('days').addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('button'); if (!b) return; const d = Number(b.dataset.d);
  if (a === null || z !== null || d <= a) { a = d; z = null; } else z = Math.min(d, a + 14); paint(d);
});
$('days').addEventListener('keydown', (e) => {
  const k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key], b = (e.target as Element).closest<HTMLElement>('button'); if (!k || !b) return; e.preventDefault();
  const d = Math.max(today(), Number(b.dataset.d) + k); view = d; paint(d);
});
$('prev').addEventListener('click', () => { view = step(view, -1); paint(); }); $('next').addEventListener('click', () => { view = step(view, 1); paint(); });
$('cancel').addEventListener('click', () => closeBox(cal)); cal.addEventListener('click', (e) => { if (e.target === cal) closeBox(cal); });
$('done').addEventListener('click', () => { if (a === null || z === null) return; from = a; to = z; closeBox(cal); ended = null; draw(); });

draw(); watchSpeed(); requestAnimationFrame(() => requestAnimationFrame(() => board.classList.add('ready'))); // taken keys are gone from the first frame; only later changes fade
// Each key swings when its own picture arrives, so a slow signal never leaves them moving unseen.
ROOMS.forEach((r, i) => { const b = cells.get(r.id)!, img = b.querySelector<HTMLImageElement>('.key')!, go = () => swing(b, 7, 80 + i * 90); if (img.complete) go(); else img.addEventListener('load', go, { once: true }); });

// Keep what was loaded for the next visit, even with no signal.
if (import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol.startsWith('http')) addEventListener('load', () => {
  navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then((r) => r.active?.postMessage(performance.getEntriesByType('resource').map((e) => e.name).filter((u) => u.startsWith(location.origin)))).catch(() => {});
});
