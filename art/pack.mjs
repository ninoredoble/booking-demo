// Makes the small files the page really loads: artwork from art/out/*.png, room photos from Pexels. Usage: node art/pack.mjs
import sharp from 'sharp'; import { existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
const O = 'art/out/', A = 'public/art/', P = 'public/photos/', ids = ['pawikan', 'bangsi', 'kasag', 'bituon', 'sakayan', 'kinhason'];
for (const d of [A, P]) { rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); }
const png = (n, w, out, quality, alphaQuality = 80) => sharp(`${O}${n}.png`).resize(w).webp({ quality, alphaQuality, effort: 6, smartSubsample: true }).toFile(A + out + '.webp');
await Promise.all([
  ...ids.flatMap((i) => [png(i, 300, i + '-s', 78), png(i, 552, i, 78), png(i + '-shadow', 140, i + '-shadow', 30, 60)]),
  png('rail', 1600, 'rail-s', 60), png('rail', 2880, 'rail', 60), png('hooks', 1600, 'hooks-s', 78), png('hooks', 2880, 'hooks', 74),
  png('palm', 300, 'palm', 20, 40), png('wall', 1000, 'wall', 50), png('desk', 1400, 'desk', 55),
]);
// Pexels licence: free to use and change, no credit needed. Photographers are still listed in CREDITS.md.
const photos = { 14025023: 'centre', 14025032: 'centre', 14025896: 'centre', 12652920: 'centre', 19533230: 'centre', 34956269: 'centre', 5028910: 'south', 14025907: 'centre', 14025909: 'centre', 14465265: 'centre', 14465273: 0.6, 29000312: 'centre', 29000313: 'centre' }, tiny = {}, keys = {};
await Promise.all(Object.entries(photos).map(async ([id, position]) => {
  const src = `${O}photos/${id}.jpg`;
  if (!existsSync(src)) { mkdirSync(O + 'photos', { recursive: true }); const r = await fetch(`https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1600`); writeFileSync(src, Buffer.from(await r.arrayBuffer())); }
  // A number means "this far down a tall photo".
  const m = await sharp(src).metadata(), ch = Math.round(m.width / 1.5), at = (w) => (typeof position === 'number' ? sharp(src).extract({ left: 0, top: Math.round((m.height - ch) * position), width: m.width, height: ch }) : sharp(src)).resize(w, Math.round(w / 1.5), { fit: 'cover', position: typeof position === 'number' ? 'centre' : position });
  await Promise.all([720, 1280].flatMap((w) => [at(w).avif({ quality: w > 800 ? 46 : 48, effort: 6 }).toFile(`${P}${id}-${w}.avif`), at(w).webp({ quality: w > 800 ? 62 : 64, effort: 6 }).toFile(`${P}${id}-${w}.webp`)]));
  tiny[id] = (await at(18).webp({ quality: 20, effort: 6 }).toBuffer()).toString('base64');
}));
// Blurred stand-ins that travel inside the page, so a free room never looks like an empty hook while its key is still loading.
for (const i of ids) keys[i] = (await sharp(`${O}${i}.png`).resize(24).webp({ quality: 15, alphaQuality: 20, effort: 6 }).toBuffer()).toString('base64');
writeFileSync('src/blur-photos.json', JSON.stringify(tiny, null, 1) + '\n'); writeFileSync('src/blur-keys.json', JSON.stringify(keys, null, 1) + '\n');
for (const d of [A, P]) { const g = {}; for (const f of readdirSync(d)) { const k = d === A ? f : f.replace(/^\d+-/, ''); (g[k] ??= []).push(statSync(d + f).size); } for (const [k, v] of Object.entries(g)) console.log((v.reduce((a, b) => a + b) / v.length / 1024).toFixed(1).padStart(7), 'KB', k, v.length > 1 ? `(average of ${v.length})` : ''); }
