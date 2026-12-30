// Genera public/3d/rider.bin: la figura del regatista a partir de volúmenes suaves (SDF + surface nets).
// Uso: node scripts/build-rider.mjs
import { writeFileSync } from "node:fs";

const CELL = 0.021;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a) => Math.sqrt(dot(a, a));
const mix = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};

const cone = (p, a, b, ra, rb) => {
  const pa = sub(p, a), ba = sub(b, a);
  const h = Math.min(1, Math.max(0, dot(pa, ba) / dot(ba, ba)));
  return len([pa[0] - ba[0] * h, pa[1] - ba[1] * h, pa[2] - ba[2] * h]) - mix(ra, rb, h);
};
const ell = (p, c, r, ax) => {
  const d = sub(p, c);
  const q = [dot(d, ax[0]) / r[0], dot(d, ax[1]) / r[1], dot(d, ax[2]) / r[2]];
  const g = [q[0] / r[0], q[1] / r[1], q[2] / r[2]];
  const k0 = len(q), k1 = len(g);
  return k1 < 1e-6 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1;
};
const norm = (a) => { const l = len(a); return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// Pose: x hacia proa, y arriba, -z barlovento. Manos sobre la botavara, cuerpo colgado a barlovento.
const J = {
  handF: [-0.66, 1.5, 0.08], handB: [-1.05, 1.52, 0.3],
  shF: [-0.83, 1.35, -0.6], shB: [-1.16, 1.34, -0.42],
  hipF: [-0.86, 0.92, -0.47], hipB: [-1.02, 0.91, -0.39],
  footF: [-0.52, 0.2, -0.14], footB: [-1.2, 0.2, -0.06],
};
const sway = (a, b, t, o) => { const m = lerp3(a, b, t); return [m[0] + o[0], m[1] + o[1], m[2] + o[2]]; };
J.elF = sway(J.shF, J.handF, 0.5, [0.05, -0.075, 0.0]);
J.elB = sway(J.shB, J.handB, 0.5, [-0.07, -0.075, 0.0]);
J.knF = sway(J.hipF, J.footF, 0.52, [0.07, 0.03, 0.0]);
J.knB = sway(J.hipB, J.footB, 0.52, [-0.02, 0.02, 0.1]);
const pelvis = lerp3(J.hipF, J.hipB, 0.5);
const chest = lerp3(J.shF, J.shB, 0.5);
const up = norm(sub(chest, pelvis));
const side = norm(sub(J.shF, J.shB));
const front = norm(cross(side, up));
const right = norm(cross(up, front));
const T = [right, up, front];
const at = (b, r, u, f) => [0, 1, 2].map((i) => b[i] + right[i] * r + up[i] * u + front[i] * f);
const neck = at(chest, 0, 0.06, 0.0);
const headC = at(chest, 0.045, 0.27, 0.035);
const look = norm([0.9, -0.04, 0.42]);
const hs = norm(cross([0, 1, 0], look));
const hu = cross(look, hs);
const H = [hs, hu, look];
const hAt = (r, u, f) => [0, 1, 2].map((i) => headC[i] + hs[i] * r + hu[i] * u + look[i] * f);

// Partes: [región, distancia]. 0 neopreno, 1 chaleco, 2 piel, 3 pelo, 4 panel lateral
function parts(p) {
  const legs = [];
  for (const [h, k, f] of [[J.hipF, J.knF, J.footF], [J.hipB, J.knB, J.footB]]) {
    let d = cone(p, h, k, 0.086, 0.058);
    const calf = lerp3(k, f, 0.32);
    d = smin(d, cone(p, k, calf, 0.056, 0.057), 0.04);
    d = smin(d, cone(p, calf, f, 0.055, 0.036), 0.04);
    legs.push(d);
  }
  let suit = smin(legs[0], legs[1], 0.05);
  suit = smin(suit, ell(p, at(pelvis, 0, 0.03, -0.018), [0.142, 0.12, 0.104], T), 0.1);
  suit = smin(suit, ell(p, at(pelvis, 0, 0.2, 0.0), [0.135, 0.17, 0.092], T), 0.09);
  suit = smin(suit, ell(p, at(chest, 0, -0.1, 0.0), [0.178, 0.19, 0.112], T), 0.08);
  suit = smin(suit, cone(p, J.shF, J.shB, 0.062, 0.062), 0.07);
  for (const [s, e, h] of [[J.shF, J.elF, J.handF], [J.shB, J.elB, J.handB]]) {
    suit = smin(suit, cone(p, s, e, 0.06, 0.043), 0.05);
    suit = smin(suit, cone(p, e, lerp3(e, h, 0.86), 0.044, 0.03), 0.025);
  }
  const q = sub(p, at(chest, 0, -0.14, 0));
  const lp = [dot(q, right), dot(q, up), dot(q, front)];
  const barrel = len([lp[0] / 0.2, lp[2] / 0.142, 0]) - 1;
  let vest = -smin(-barrel * 0.142, -(Math.abs(lp[1]) - 0.17), 0.05);
  for (const s of [1, -1]) vest = -smin(-vest, len([lp[0] - s * 0.235, lp[1] - 0.15, lp[2]]) - 0.12, 0.03);
  let skin = cone(p, neck, hAt(0, -0.06, -0.015), 0.052, 0.048);
  let head = ell(p, hAt(0, 0.02, -0.008), [0.076, 0.108, 0.095], H);
  head = smin(head, ell(p, hAt(0, -0.062, 0.03), [0.054, 0.058, 0.062], H), 0.05);
  head = smin(head, ell(p, hAt(0, -0.012, 0.096), [0.013, 0.024, 0.018], H), 0.02);
  skin = smin(skin, head, 0.03);
  for (const [e, h] of [[J.elF, J.handF], [J.elB, J.handB]]) {
    const w = lerp3(e, h, 0.84);
    skin = Math.min(skin, smin(cone(p, w, h, 0.028, 0.036), cone(p, at(h, -0.03, 0.02, 0), at(h, 0.035, 0.02, 0), 0.026, 0.026), 0.03));
  }
  for (const [f, d] of [[J.footF, norm([0.75, 0, 0.55])], [J.footB, norm([0.45, 0, 0.8])]]) {
    const heel = [f[0] - d[0] * 0.05, f[1] - 0.02, f[2] - d[2] * 0.05];
    const toe = [f[0] + d[0] * 0.15, f[1] - 0.034, f[2] + d[2] * 0.15];
    skin = Math.min(skin, smin(cone(p, heel, toe, 0.036, 0.024), cone(p, f, heel, 0.036, 0.034), 0.04));
  }
  let hair = ell(p, hAt(0, 0.042, -0.02), [0.085, 0.103, 0.1], H);
  const cut = dot(sub(p, hAt(0, 0.045, 0.045)), norm([0, 1, 2].map((i) => look[i] * 0.75 - hu[i] * 0.66)));
  hair = Math.max(hair, cut);
  return [suit, vest, skin, hair];
}
const sdf = (p) => {
  const [a, b, c, d] = parts(p);
  return Math.min(smin(a, b, 0.012), c, d);
};
// Distancias relativas de cada material: el shader elige la menor y el borde queda limpio entre vértices
const weights = (p) => {
  const [suit, vest, skin, hair] = parts(p);
  const arm = Math.min(cone(p, lerp3(J.shF, J.elF, 0.2), lerp3(J.shF, J.elF, 0.85), 0.05, 0.035), cone(p, lerp3(J.shB, J.elB, 0.2), lerp3(J.shB, J.elB, 0.85), 0.05, 0.035));
  const d = [suit, vest, skin, hair];
  const m = Math.min(...d);
  return [vest - suit, skin - Math.min(suit, vest), hair - Math.min(skin, suit), arm - 0.017].map((v) => Math.max(-1, Math.min(1, v / 0.05)) + m * 0);
};

const lo = [-1.5, 0.1, -0.85], hi = [-0.2, 1.95, 0.55];
const n = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / CELL) + 1);
const id = (x, y, z) => x + n[0] * (y + n[1] * z);
const F = new Float32Array(n[0] * n[1] * n[2]);
for (let z = 0; z < n[2]; z++) for (let y = 0; y < n[1]; y++) for (let x = 0; x < n[0]; x++)
  F[id(x, y, z)] = sdf([lo[0] + x * CELL, lo[1] + y * CELL, lo[2] + z * CELL]);

const vmap = new Int32Array(F.length).fill(-1);
const V = [], I = [];
for (let z = 0; z < n[2] - 1; z++) for (let y = 0; y < n[1] - 1; y++) for (let x = 0; x < n[0] - 1; x++) {
  let mask = 0;
  const c = [];
  for (let k = 0; k < 8; k++) { const f = F[id(x + (k & 1), y + ((k >> 1) & 1), z + (k >> 2))]; c.push(f); if (f < 0) mask |= 1 << k; }
  if (mask === 0 || mask === 255) continue;
  let s = [0, 0, 0], m = 0;
  for (let a = 0; a < 8; a++) for (const bit of [1, 2, 4]) {
    const b = a | bit;
    if (a === b || (c[a] < 0) === (c[b] < 0)) continue;
    const t = c[a] / (c[a] - c[b]);
    s[0] += mix(a & 1, b & 1, t); s[1] += mix((a >> 1) & 1, (b >> 1) & 1, t); s[2] += mix(a >> 2, b >> 2, t); m++;
  }
  vmap[id(x, y, z)] = V.length;
  V.push([lo[0] + (x + s[0] / m) * CELL, lo[1] + (y + s[1] / m) * CELL, lo[2] + (z + s[2] / m) * CELL]);
}
const quad = (a, b, c, d, flip) => (flip ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d));
for (let z = 1; z < n[2] - 1; z++) for (let y = 1; y < n[1] - 1; y++) for (let x = 1; x < n[0] - 1; x++) {
  const f0 = F[id(x, y, z)] < 0;
  if (f0 !== F[id(x + 1, y, z)] < 0) quad(vmap[id(x, y - 1, z - 1)], vmap[id(x, y, z - 1)], vmap[id(x, y, z)], vmap[id(x, y - 1, z)], !f0);
  if (f0 !== F[id(x, y + 1, z)] < 0) quad(vmap[id(x - 1, y, z - 1)], vmap[id(x - 1, y, z)], vmap[id(x, y, z)], vmap[id(x, y, z - 1)], !f0);
  if (f0 !== F[id(x, y, z + 1)] < 0) quad(vmap[id(x - 1, y - 1, z)], vmap[id(x, y - 1, z)], vmap[id(x, y, z)], vmap[id(x - 1, y, z)], !f0);
}
const e = 0.004;
const grad = (p) => norm([0, 1, 2].map((i) => { const a = [...p], b = [...p]; a[i] += e; b[i] -= e; return sdf(a) - sdf(b); }));

if (V.length > 65535) throw new Error("Demasiados vértices para índices de 16 bits");
const pad = (x, a) => Math.ceil(x / a) * a;
const head = 8;
const posB = V.length * 6, norB = V.length * 4;
const buf = Buffer.alloc(head + pad(posB, 4) + norB * 2 + I.length * 2);
buf.writeUInt32LE(V.length, 0); buf.writeUInt32LE(I.length, 4);
V.forEach((v, i) => {
  for (let k = 0; k < 3; k++) buf.writeInt16LE(Math.round((v[k] / 2) * 32767), head + i * 6 + k * 2);
  const g = grad(v), o = head + pad(posB, 4) + i * 4;
  for (let k = 0; k < 3; k++) buf.writeInt8(Math.round(g[k] * 127), o + k);
  const w = weights(v);
  for (let k = 0; k < 4; k++) buf.writeInt8(Math.round(w[k] * 127), o + norB + k);
});
I.forEach((v, i) => buf.writeUInt16LE(v, head + pad(posB, 4) + norB * 2 + i * 2));
writeFileSync(new URL("../public/3d/rider.bin", import.meta.url), buf);
console.log("vértices", V.length, "triángulos", I.length / 3, "KB", (buf.length / 1024).toFixed(0));
