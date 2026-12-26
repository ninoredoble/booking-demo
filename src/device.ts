// Slow phones, slow signal, old browsers.
export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
export const esc = (t: string) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
type Net = { saveData?: boolean; effectiveType?: string };
const net = (navigator as { connection?: Net }).connection;
export const slowNet = () => !!net && (!!net.saveData || /2g|3g/.test(net.effectiveType ?? ''));
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let tired = false;
/** Nothing moves for people who asked for that, or on a computer that can't keep up. */
export const still = () => tired || calm.matches;
/** Counts frames while the keys swing in. Under 24 a second, the page stops animating for good. */
export function watchSpeed() {
  let n = 0, t0 = 0; const tick = (t: number) => { t0 ||= t; n++; if (t - t0 < 1000) requestAnimationFrame(tick); else if (!document.hidden && n < 24) { tired = true; document.documentElement.classList.add('still'); } };
  requestAnimationFrame(tick);
}
// The red buttons sit in the same corner from one sheet to the next, so the second half of a double tap could press the wrong one. Just after a change, taps are ignored.
let changed = -1e4;
export const settle = () => { changed = performance.now(); };
addEventListener('click', (e) => { if (e.isTrusted && e.detail && performance.now() - changed < 350) { e.preventDefault(); e.stopPropagation(); } }, true);
// Browsers from before 2022 may not know showModal. The sheet still opens, just more simply.
export const openBox = (d: HTMLDialogElement) => { settle(); if (d.showModal) d.showModal(); else { d.setAttribute('open', ''); document.documentElement.classList.add('nodlg'); } };
export const closeBox = (d: HTMLDialogElement) => { settle(); if ('showModal' in d) d.close(); else (d as HTMLElement).removeAttribute('open'); };
/** The sheet rises a little as it opens. */
export const rise = (el: HTMLElement, by = 40) => { if (!still()) el.animate([{ transform: `translateY(${by}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'ease-out' }); };
