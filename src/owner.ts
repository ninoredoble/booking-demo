// The owner's side: the text that arrives, Confirm or Decline, and the text the guest gets back.
import type { Request } from './ask.ts';
import { key } from './board.ts';
import { $, closeBox, esc, openBox, rise, settle, still } from './device.ts';
import { RESORT } from './resort.ts';
import { LINK, newRequest, no, others, yes } from './texts.ts';

export type Answer = 'yes' | 'no';
const own = $<HTMLDialogElement>('own'), cell = $('cell'), sms = $('sms');
let req: Request, answer: Answer | null = null, done: (a: Answer) => void = () => {};

/** The phone buzzes and the text drops in. On Android the phone in your hand buzzes too. */
function buzz() {
  if (still()) return;
  try { navigator.vibrate?.([90, 60, 90]); } catch { /* not allowed here */ }
  cell.animate([0, -3, 3, -3, 3, -2, 2, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 420, delay: 160 });
  sms.animate([{ transform: 'translateY(10px) scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, delay: 160, easing: 'ease-out', fill: 'backwards' });
}
function show(a: Answer | null) {
  answer = a; const room = req.room.name, text = !a ? newRequest(req) : a === 'yes' ? yes(req) : no(req), link = a ? RESORT.site : LINK;
  $('ownh').textContent = a ? 'The guest gets this' : 'Now you’re the owner';
  $('ownp').textContent = !a ? 'This text arrives on your phone.' : a === 'yes' ? `${room} is now taken on those nights, so nobody else can ask for it.` : `${room} is marked taken. The text ${others(req).length ? 'offers your other free rooms' : 'asks them to try other dates'}.`;
  cell.classList.toggle('theirs', !!a); $('clock').textContent = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  sms.innerHTML = esc(text).replace(new RegExp(`${link.replace(/\./g, '\\.')}$`), `<button type="button" class="lnk" id="lnk">${link}</button>`);
  for (const b of own.querySelectorAll<HTMLElement>('.infob > *')) b.hidden = !!b.dataset.after !== !!a;
  cell.scrollTop = 0; $('ownh').focus({ preventScroll: true }); buzz();
}
const shut = () => { closeBox(own); if (!('showModal' in own)) end(); };
/** However the sheet closes, an answer that was given counts. */
function end() { const a = answer; answer = null; if (a) done(a); }

export function openOwner(r: Request) { req = r; $('ownkey').innerHTML = key(r.room.id); openBox(own); show(null); rise(own.querySelector('.infoin')!); }
export function onOwner(after: (a: Answer) => void) {
  done = after; own.addEventListener('close', end);
  for (const b of own.querySelectorAll<HTMLElement>('[data-say]')) b.addEventListener('click', () => { settle(); show((b.dataset.say as Answer) || null); });
  $('fin').addEventListener('click', shut); own.addEventListener('click', (e) => { if (e.target === own) shut(); });
  // The link does what it says: the owner's opens the two buttons, the guest's opens the page.
  sms.addEventListener('click', (e) => { if (!(e.target as Element).closest('#lnk')) return; if (answer) return shut(); const b = own.querySelector<HTMLElement>('[data-say=yes]')!; b.focus(); if (!still()) b.parentElement!.animate([0, -7, 0, -3, 0].map((y) => ({ transform: `translateY(${y}px)` })), { duration: 420 }); });
}
