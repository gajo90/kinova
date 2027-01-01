// Textura propia de fibra muscular (fascículos, fibras finas y vetas claras). R=altura, G=veta. Repetible.
import sharp from "sharp";
const N = 1024, W = new Float32Array(N * N), V = new Float32Array(N * N);
const h = (x, y, s) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 974634777); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
const S = (t) => t * t * (3 - 2 * t);
const ruido = (u, v, fx, fy, s) => { const x = u * fx, y = v * fy, i = Math.floor(x), j = Math.floor(y), a = S(x - i), b = S(y - j), m = (p, q) => h(((p % fx) + fx) % fx, ((q % fy) + fy) % fy, s);
  return (m(i, j) * (1 - a) + m(i + 1, j) * a) * (1 - b) + (m(i, j + 1) * (1 - a) + m(i + 1, j + 1) * a) * b; };
const cresta = (u, v, fx, fy, s) => 1 - Math.abs(2 * ruido(u, v, fx, fy, s) - 1);
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
  const v = y / N; let u = x / N;
  u += (ruido(u, v, 6, 5, 1) - 0.5) * 0.035 + (ruido(u, v, 14, 9, 2) - 0.5) * 0.012;
  const haz = Math.pow(cresta(u, v, 22, 3, 3), 0.7), medio = cresta(u, v, 60, 6, 4), fina = ruido(u, v, 190, 9, 5), grano = ruido(u, v, 256, 40, 6);
  W[y * N + x] = haz * 0.5 + medio * 0.25 + fina * 0.17 + grano * 0.08;
  const surco = 1 - cresta(u, v, 22, 3, 3);
  V[y * N + x] = Math.max(0, surco - 0.72) / 0.28 * S(Math.min(1, ruido(u, v, 9, 12, 7) * 1.5));
}
const nor = Buffer.alloc(N * N * 3), dat = Buffer.alloc(N * N * 3), at = (x, y) => W[((y + N) % N) * N + ((x + N) % N)];
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
  const dx = (at(x - 1, y) - at(x + 1, y)) * 5, dy = (at(x, y - 1) - at(x, y + 1)) * 5, l = Math.hypot(dx, dy, 1), i = (y * N + x) * 3;
  nor[i] = (dx / l * .5 + .5) * 255; nor[i + 1] = (dy / l * .5 + .5) * 255; nor[i + 2] = (1 / l * .5 + .5) * 255;
  dat[i] = W[y * N + x] * 255; dat[i + 1] = V[y * N + x] * 255;
}
const raw = { raw: { width: N, height: N, channels: 3 } };
await sharp(nor, raw).webp({ quality: 88 }).toFile("../public/modelos/fibra-normal.webp");
await sharp(dat, raw).webp({ quality: 85 }).toFile("../public/modelos/fibra-datos.webp");
