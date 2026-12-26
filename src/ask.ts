// The guest's details: who is staying, and a number the owner can text back.
import { key } from './board.ts';
import { $, closeBox, esc, openBox, rise, settle, still } from './device.ts';
import { type Read, readName, readPhone } from './guest.ts';
import { type Day, type Room, dayShort, nights, peso } from './resort.ts';

export interface Stay { room: Room; from: Day; to: Day }
export interface Request extends Stay { name: string; phone: string; guests: number; note: string }

const ask = $<HTMLDialogElement>('ask'), form = $<HTMLFormElement>('form'), after = $('after'), who = $<HTMLInputElement>('who'), phone = $<HTMLInputElement>('phone'), note = $<HTMLTextAreaElement>('note');
const mouse = matchMedia('(hover: hover)');
let stay: Stay, room = '';

/** The line under a field holds its hint, or what is wrong. It is always there, so nothing jumps while someone reaches for a button. */
function tell(f: HTMLInputElement, problem = '') {
  const p = $(f.id + '-say'); p.dataset.hint ??= p.textContent!; p.textContent = problem || p.dataset.hint; p.classList.toggle('bad', !!problem); f.setAttribute('aria-invalid', String(!!problem));
}
function check(f: HTMLInputElement, read: (t: string) => Read) {
  const r = read(f.value); if ('problem' in r) { tell(f, r.problem); return null; }
  f.value = r.value; tell(f); return r.value;
}
const wrong = (f: HTMLInputElement) => f.getAttribute('aria-invalid') === 'true';
for (const [f, read] of [[who, readName], [phone, readPhone]] as const) f.addEventListener('input', () => { if (!wrong(f)) return; const r = read(f.value); tell(f, 'problem' in r ? r.problem : ''); });
phone.addEventListener('blur', () => { if (phone.value.trim()) check(phone, readPhone); });
// Enter goes to the next field. On a phone it then puts the keyboard away, so the rest of the card shows.
who.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); phone.focus(); } });
phone.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !mouse.matches) { e.preventDefault(); phone.blur(); } });
note.addEventListener('input', () => { const p = $('note-say'), left = note.maxLength - note.value.length; p.dataset.hint ??= p.textContent!; p.textContent = left > 30 ? p.dataset.hint : `${left} letters left`; });

function show(sent: Request | null) {
  form.hidden = !!sent; after.hidden = !sent; ask.setAttribute('aria-labelledby', sent ? 'afterh' : 'askh');
  for (const b of ask.querySelectorAll<HTMLElement>('.infob > *')) b.hidden = !!b.dataset.after !== !!sent;
  if (!sent) return;
  const row = (k: string, v: string) => (v ? `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>` : '');
  after.innerHTML = `<h2 id="afterh" tabindex="-1">Request sent</h2><p class="lead">The owner checks the dates, then texts <b>${esc(sent.phone)}</b>. Nothing to pay until then.</p>
    <dl>${row('Name', sent.name)}${row('Guests', String(sent.guests))}${row('Note', sent.note)}</dl><p class="fine">This is a sample page, so no request really went out.</p>`;
}

/** Opens the card for this stay, or what was already sent for it. What the guest typed stays until "Start again" or a reload. */
export function openAsk(s: Stay, sent: Request | null) {
  stay = s; const { room: r, from, to } = s, n = to - from;
  $('askkey').innerHTML = key(r.id); $('stay').innerHTML = `<b>${r.name}</b><span>${dayShort(from)} to ${dayShort(to)}</span><span>${nights(n)}, ${peso(r.price * n)}</span>`;
  if (room !== r.id) {
    const was = Number(new FormData(form).get('guests')) || 2; room = r.id; $('most').textContent = `up to ${r.sleeps}`;
    $('guests').innerHTML = Array.from({ length: r.sleeps }, (_, i) => `<label><input type="radio" name="guests" value="${i + 1}"${i + 1 === Math.min(was, r.sleeps) ? ' checked' : ''}><span>${i + 1}</span></label>`).join('');
  }
  show(sent); $('go').focus({ preventScroll: true }); openBox(ask); form.scrollTop = after.scrollTop = 0;
  // With a mouse, start typing at once. On a phone the keyboard waits for a tap, so the whole card shows first.
  (sent ? $('afterh') : mouse.matches ? who : $('askh')).focus({ preventScroll: true }); rise(ask.querySelector('.infoin')!);
}

/** Clears the card, so the next person to hold this phone never sees the last one's details. */
export function forget() { form.reset(); room = $('guests').innerHTML = after.innerHTML = ''; tell(who); tell(phone); note.dispatchEvent(new Event('input')); }

export function onAsk(send: (r: Request) => void, again: () => void, owner: () => void) {
  form.addEventListener('submit', (e) => {
    e.preventDefault(); const name = check(who, readName), number = check(phone, readPhone);
    if (name === null || number === null) return (name === null ? who : phone).focus();
    const r: Request = { ...stay, name, phone: number, guests: Number(new FormData(form).get('guests')), note: note.value.trim() };
    const top = ask.getBoundingClientRect().top; send(r); show(r); settle(); $('afterh').focus({ preventScroll: true });
    if (still()) return; // the shorter card slides from where the long one stood
    ask.animate([{ transform: `translateY(${top - ask.getBoundingClientRect().top}px)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.3,.7,.25,1)' }); $('askkey').querySelector('img')!.animate([-74, -58, -82, -70, -74].map((d) => ({ transform: `rotate(${d}deg)` })), { duration: 700, easing: 'ease-in-out' });
  });
  $('again').addEventListener('click', () => { closeBox(ask); again(); });
  $('theirs').addEventListener('click', () => { closeBox(ask); owner(); });
  for (const b of ask.querySelectorAll('[data-close]')) b.addEventListener('click', () => closeBox(ask));
  ask.addEventListener('click', (e) => { if (e.target === ask) closeBox(ask); });
}
