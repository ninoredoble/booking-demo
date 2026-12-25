// The six hooks. This markup is written into index.html when the site is built, so the rooms show before any script runs.
import { ROOMS, peso, type Room } from './resort.ts';
import keys from './blur-keys.json' with { type: 'json' };

const art = (n: string) => `./art/${n}.webp`;
/** A room key. Small screens load the small file. The blurred stand-in goes away once the real one is in. */
export const key = (id: string, more = '') => `<img class="key" src="${art(id + '-s')}" srcset="${art(id + '-s')} 300w, ${art(id)} 552w" sizes="(min-width: 1800px) 345px, (min-width: 640px) 19.2vw, 38.4vw" alt="" width="552" height="696"${more}>`;
export const shadow = (id: string) => `<img class="sh" src="${art(id + '-shadow')}" alt="" width="552" height="696">`;

const standIn = (id: string) => ` style="background:url(data:image/webp;base64,${(keys as Record<string, string>)[id]}) 0 0/100% 100%" onload="this.style.background='none'"`;
const cell = (r: Room) => `
  <div class="room" data-room="${r.id}">
    <button class="take" type="button" aria-pressed="false" aria-label="Take the ${r.name} key"><span class="hang">${shadow(r.id)}${key(r.id, standIn(r.id))}</span><span class="hook"></span></button>
    <button class="lab" type="button" aria-haspopup="dialog"><b>${r.name}</b><span class="st">${peso(r.price)}</span></button>
  </div>`;
export const boardHtml = () => ROOMS.map(cell).join('');
