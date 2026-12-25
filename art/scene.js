import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { contours } from 'd3-contour';
import { TAGS } from './tags.js';

const PPU = 240, TILT = 0.24, VALLEY = new THREE.Vector3(0, -0.2, 0.44), TAG = 1.62 / 1000;
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.02; renderer.localClippingEnabled = true;
const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const brass = new THREE.MeshStandardMaterial({ color: '#f0bd5a', metalness: 0.72, roughness: 0.3 });

function noise(c, w, h, amt) { const d = c.getImageData(0, 0, w, h), a = d.data; for (let i = 0; i < a.length; i += 4) { const n = (rnd() - 0.5) * amt; a[i] += n; a[i + 1] += n; a[i + 2] += n; } c.putImageData(d, 0, 0); }

function tagMesh(t) {
  const S = 1000, sil = canvas(S, S), s = sil.getContext('2d', { willReadFrequently: true }); s.fillStyle = '#fff'; t.cut(s);
  const small = canvas(500, 500), m = small.getContext('2d', { willReadFrequently: true }); m.filter = 'blur(3px)'; m.drawImage(sil, 0, 0, 500, 500);
  const a = m.getImageData(0, 0, 500, 500).data, v = new Float64Array(250000); for (let i = 0; i < v.length; i++) v[i] = a[i * 4 + 3] / 255;
  const poly = contours().size([500, 500]).contour(v, 0.5).coordinates.sort((p, q) => q[0].length - p[0].length)[0];
  const P = ([x, y]) => new THREE.Vector2((x * 2 - 500) * TAG, (500 - y * 2) * TAG);
  const shape = new THREE.Shape(poly[0].slice(0, -1).map(P)); for (const h of poly.slice(1)) if (h.length > 24) shape.holes.push(new THREE.Path(h.slice(0, -1).map(P)));
  let g = new THREE.ExtrudeGeometry(shape, { depth: 0.09, bevelEnabled: true, bevelThickness: 0.055, bevelSize: 0.045, bevelOffset: -0.045, bevelSegments: 7, steps: 1 });
  g = toCreasedNormals(g, 0.9); const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / TAG / 1000 + 0.5, p.getY(i) / TAG / 1000 + 0.5);
  // paint, with bare wood showing where the edge has been handled
  const col = canvas(S, S), c = col.getContext('2d', { willReadFrequently: true }); c.fillStyle = t.base; c.fillRect(0, 0, S, S); t.paint(c);
  c.globalAlpha = 0.07; for (let i = 0; i < 260; i++) { c.fillStyle = i % 2 ? '#fff' : '#000'; c.fillRect(rnd() * S, rnd() * S, 3 + rnd() * 5, 80 + rnd() * 260); } c.globalAlpha = 1;
  const soft = canvas(S, S), sc = soft.getContext('2d', { willReadFrequently: true }); sc.filter = 'blur(9px)'; sc.drawImage(sil, 0, 0);
  const e = sc.getImageData(0, 0, S, S).data, px = c.getImageData(0, 0, S, S), q = px.data, grit = new Float32Array(2601).map(() => rnd());
  const vn = (x, y) => { const X = x / 20, Y = y / 20, i = X | 0, j = Y | 0, f = X - i, k = Y - j, G = (u, w) => grit[(w % 51) * 51 + (u % 51)]; return (G(i, j) * (1 - f) + G(i + 1, j) * f) * (1 - k) + (G(i, j + 1) * (1 - f) + G(i + 1, j + 1) * f) * k; };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (y * S + x) * 4, near = 1 - e[i + 3] / 255; if (near > 0.16 && near + vn(x, y) * 0.62 > 0.86) { const w = 0.86 + vn(x * 3, y) * 0.2; q[i] = 202 * w; q[i + 1] = 152 * w; q[i + 2] = 96 * w; } }
  c.putImageData(px, 0, 0); noise(c, S, S, 7);
  // carved relief: a gentle pillow plus grooves along the brushwork
  const bmp = canvas(S, S), b = bmp.getContext('2d'); b.fillStyle = '#000'; b.fillRect(0, 0, S, S); b.globalAlpha = 0.5; for (const r of [26, 60]) { b.filter = `blur(${r}px)`; b.drawImage(sil, 0, 0); } b.filter = 'grayscale(1) blur(1.5px)'; b.globalAlpha = 0.14; b.drawImage(col, 0, 0);
  const map = new THREE.CanvasTexture(col); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const mat = new THREE.MeshPhysicalMaterial({ map, bumpMap: new THREE.CanvasTexture(bmp), bumpScale: 9, roughness: 0.5, clearcoat: 0.55, clearcoatRoughness: 0.28 });
  return new THREE.Mesh(g, mat);
}

function keyMesh() {
  const g = new THREE.Group(), add = (geo, x, y, z = 0, rx = 0, rz = 0) => { const m = new THREE.Mesh(geo, brass); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); g.add(m); return m; };
  for (const [x, y] of [[0, -0.02], [-0.135, -0.2], [0.135, -0.2]]) add(new THREE.TorusGeometry(0.115, 0.036, 16, 40), x, y);
  add(new THREE.CylinderGeometry(0.075, 0.06, 0.1, 24), 0, -0.36); add(new THREE.TorusGeometry(0.062, 0.022, 12, 30), 0, -0.45, 0, Math.PI / 2);
  add(new THREE.CylinderGeometry(0.046, 0.046, 1.12, 24), 0, -0.95); add(new THREE.SphereGeometry(0.052, 20, 16), 0, -1.51);
  const s = new THREE.Shape(); s.moveTo(0, 0); for (const [x, y] of [[0.27, 0], [0.27, -0.11], [0.17, -0.11], [0.17, -0.17], [0.27, -0.17], [0.27, -0.33], [0, -0.33]]) s.lineTo(x, y);
  add(new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.012, bevelSegments: 3 }), 0.03, -1.13, -0.025); return g;
}

function hung(id) {
  const t = TAGS[id], g = new THREE.Group(); g.position.copy(VALLEY);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.021, 14, 60), brass); ring.position.y = -0.15; ring.rotation.y = 0.5; g.add(ring);
  const key = keyMesh(); key.position.set(0.05, -0.36, -0.13); key.rotation.z = 0.27; g.add(key);
  const sw = new THREE.Group(); sw.position.set(-0.02, -0.3, 0.05); sw.rotation.z = -0.1; const tag = tagMesh(t);
  tag.position.set(-(t.top[0] - 500) * TAG, -(500 - t.top[1]) * TAG - 0.07, -0.06); sw.add(tag);
  const eye = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.018, 12, 28), brass); eye.position.set(0, -0.03, 0); eye.rotation.y = 0.9; sw.add(eye); g.add(sw); return g;
}

function woodTexture(w, h) {
  const k = canvas(w, h), c = k.getContext('2d', { willReadFrequently: true }); c.fillStyle = '#8c5430'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 150; i++) { let y = rnd() * h; const amp = 2 + rnd() * 6, f = 0.002 + rnd() * 0.004, ph = rnd() * 9; c.beginPath(); for (let x = 0; x <= w; x += 12) c.lineTo(x, y + Math.sin(x * f + ph) * amp); c.strokeStyle = rnd() > 0.5 ? 'rgba(62,30,14,.32)' : 'rgba(214,146,88,.26)'; c.lineWidth = 0.8 + rnd() * 2.6; c.stroke(); }
  noise(c, w, h, 12); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function hook() {
  const g = new THREE.Group(), curve = new THREE.CatmullRomCurve3([[0, 0.06, 0.1], [0, 0.05, 0.2], [0, -0.08, 0.29], [0, -0.22, 0.38], [0, -0.225, 0.49], [0, -0.12, 0.56], [0, 0.0, 0.57]].map((p) => new THREE.Vector3(...p)));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.034, 16), brass)); const tip = new THREE.Mesh(new THREE.SphereGeometry(0.056, 24, 18), brass); tip.position.set(0, 0.01, 0.57); g.add(tip);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.125, 0.04, 40), brass); plate.rotation.x = Math.PI / 2; plate.position.set(0, 0.06, 0.1); g.add(plate); return g;
}

// Render many times with the sun and the camera nudged, then average: soft shadows and clean edges.
async function shoot(build, w, h, cy, { shadow = false, only = false, clip = 0, n = 40 } = {}) {
  const W = Math.round(w * PPU), H = Math.round(h * PPU); renderer.setSize(W, H, false); renderer.setClearColor(0, 0);
  const scene = new THREE.Scene(); scene.environment = env; scene.environmentIntensity = 0.62; const obj = build(); scene.add(obj);
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.ShadowMaterial({ color: '#0c3d46', opacity: 0.5 })); plane.receiveShadow = true; plane.visible = shadow || only; scene.add(plane);
  obj.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; if (only) { o.material = o.material.clone(); o.material.colorWrite = o.material.depthWrite = false; } if (clip) { o.material = o.material.clone(); o.material.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 0, 1), -clip)]; } } });
  const sun = new THREE.DirectionalLight('#fff3dc', 3.1), x = w / 2 + 1; sun.castShadow = true; sun.shadow.mapSize.set(w > 6 ? 4096 : 2048, 2048); Object.assign(sun.shadow.camera, { left: -x, right: x, top: 3.4, bottom: -3.4, near: 1, far: 24 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.012; scene.add(sun, sun.target); sun.target.position.y = cy;
  const cam = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0.1, 40); const dir = new THREE.Vector3(0, Math.sin(TILT), Math.cos(TILT)); cam.position.set(0, cy, 0).addScaledVector(dir, 14); cam.lookAt(0, cy, 0);
  const gl = renderer.getContext(), buf = new Uint8Array(W * H * 4), sum = new Float32Array(W * H * 4);
  for (let i = 0; i < n; i++) {
    const r = 0.62 * Math.sqrt((i + 0.5) / n), a = i * 2.39996; sun.position.set(-3.4 + Math.cos(a) * r, cy + 4.6 + Math.sin(a) * r, 7.4);
    cam.setViewOffset(W, H, ((i * 0.754877) % 1) - 0.5, ((i * 0.56984) % 1) - 0.5, W, H); renderer.render(scene, cam); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, buf); for (let j = 0; j < buf.length; j++) sum[j] += buf[j];
  }
  const k = canvas(W, H), c = k.getContext('2d'), out = c.createImageData(W, H), d = out.data;
  for (let y = 0; y < H; y++) for (let q = 0; q < W; q++) { const s = ((H - 1 - y) * W + q) * 4, t = (y * W + q) * 4, al = sum[s + 3] / n; d[t + 3] = al; if (al > 0) for (let z = 0; z < 3; z++) d[t + z] = Math.min(255, (sum[s + z] / n / al) * 255); }
  c.putImageData(out, 0, 0); const v = VALLEY.clone().sub(new THREE.Vector3(0, cy, 0)); return { png: k.toDataURL('image/png'), w: W, h: H, valley: (h / 2 - (v.y * Math.cos(TILT) - v.z * Math.sin(TILT)) * 1) / h };
}

function wall() {
  const W = 1200, H = 1200, B = 8, k = canvas(W, H), c = k.getContext('2d', { willReadFrequently: true });
  for (let b = 0; b < B; b++) {
    const x = (b * W) / B, w = W / B, l = (rnd() - 0.5) * 3; c.fillStyle = `hsl(${171 + rnd() * 5} 39% ${73 + l}%)`; c.fillRect(x, 0, w, H);
    for (let i = 0; i < 70; i++) { const sx = x + rnd() * w, y = rnd() * H, len = 200 + rnd() * 700; c.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.045)' : 'rgba(20,90,90,.04)'; const wd = 1 + rnd() * 4; c.fillRect(sx, y, wd, len); c.fillRect(sx, y - H, wd, len); }
    const g = c.createLinearGradient(x, 0, x + 13, 0); g.addColorStop(0, 'rgba(18,82,84,.62)'); g.addColorStop(0.3, 'rgba(18,82,84,.2)'); g.addColorStop(0.55, 'rgba(255,255,255,.34)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x, 0, 13, H);
    const e = c.createLinearGradient(x + w - 9, 0, x + w, 0); e.addColorStop(0, 'rgba(18,82,84,0)'); e.addColorStop(1, 'rgba(18,82,84,.3)'); c.fillStyle = e; c.fillRect(x + w - 9, 0, 9, H);
  }
  noise(c, W, H, 6); return { png: k.toDataURL('image/png'), w: W, h: H };
}

function palm() {
  const W = 1200, H = 1200, k = canvas(W, H), c = k.getContext('2d'); c.filter = 'blur(6px)'; c.strokeStyle = c.fillStyle = '#0c4a50';
  const frond = (x, y, ang, len, bend) => {
    c.save(); c.translate(x, y); c.rotate(ang); const at = (t) => [len * t, len * bend * t * t]; c.lineWidth = 9; c.beginPath(); for (let i = 0; i <= 30; i++) c.lineTo(...at(i / 30)); c.stroke();
    for (let i = 2; i <= 23; i++) { const t = i / 23, [px, py] = at(t), l = len * 0.4 * Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.18)) + 30, dir = Math.atan(2 * bend * t); for (const s of [-1, 1]) { c.save(); c.translate(px, py); c.rotate(dir + s * (0.98 - t * 0.55) + (rnd() - 0.5) * 0.1); c.beginPath(); c.moveTo(0, -4); c.quadraticCurveTo(l * 0.45, -10, l, 5 * s); c.quadraticCurveTo(l * 0.45, 9, 0, 4); c.fill(); c.restore(); } } c.restore();
  };
  frond(1240, 40, Math.PI * 0.87, 900, -0.22); frond(1230, -30, Math.PI * 0.64, 820, -0.2); return { png: k.toDataURL('image/png'), w: W, h: H };
}

function desk() {
  const W = 1600, H = 240, t = woodTexture(W, H).image, k = canvas(W, H), c = k.getContext('2d'); c.drawImage(t, 0, 0); c.fillStyle = 'rgba(52,22,8,.42)'; c.fillRect(0, 0, W, H);
  const g = c.createLinearGradient(0, 0, 0, 26); g.addColorStop(0, 'rgba(255,214,160,.75)'); g.addColorStop(0.22, 'rgba(255,196,130,.28)'); g.addColorStop(1, 'rgba(255,196,130,0)'); c.fillStyle = g; c.fillRect(0, 0, W, 26); return { png: k.toDataURL('image/png'), w: W, h: H };
}

window.render = async (what) => {
  if (what === 'wall') return wall(); if (what === 'palm') return palm(); if (what === 'desk') return desk();
  const rail = () => { const g = new THREE.Group(), box = new THREE.Mesh(new RoundedBoxGeometry(12.6, 0.44, 0.1, 6, 0.035), new THREE.MeshPhysicalMaterial({ map: woodTexture(3000, 120), roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.2 })); box.position.set(0, 0.06, 0.05); g.add(box); for (let i = 0; i < 6; i++) { const h = hook(); h.position.x = -5 + i * 2; g.add(h); } return g; };
  if (what === 'rail') return shoot(rail, 12, 1.1, -0.06, { shadow: true, n: 28 });
  if (what === 'hooks') return shoot(() => { const g = new THREE.Group(); for (let i = 0; i < 6; i++) { const h = hook(); h.position.x = -5 + i * 2; g.add(h); } return g; }, 12, 1.1, -0.06, { clip: 0.475, n: 28 });
  const [id, part] = what.split(':'); return shoot(() => hung(id), 2.3, 2.9, -1.28, { only: part === 'shadow' });
};
window.ready = true;
