// Movimientos de cada día: subir y bajar escaleras, sentarse y tropezar.
// Escaleras y silla: trayectorias de pies y pelvis derivadas de «SoftUpperFlight», «SoftLowerFlight» y «Short» de Ajian Motion (MIT), llevadas a la talla de este cuerpo; las piernas se resuelven para que cada pie pise de verdad.
// El tropiezo se construye sobre nuestra marcha con lo que describen Eng y col. (1994) y King y col. (2019). Son animaciones, no registros de pacientes.
import T from "../data/trayectos.json";
import { donde, numeros, pierna } from "./esqueleto";
import { caminar, ZANCADA } from "./marcha";
import type { Pose } from "./poses";
type Canal = "hy" | "hz" | "dy" | "dz" | "dp" | "iy" | "iz" | "ip" | "tr" | "fd" | "cd" | "fi" | "ci";
type Cuadro = Record<Canal, number>;
const G = 180 / Math.PI, uno = (f: number) => ((f % 1) + 1) % 1, ola = (x: number) => { const s = Math.min(1, Math.max(0, x)); return s * s * (3 - 2 * s); };
const CANALES: Canal[] = ["hy", "hz", "dy", "dz", "dp", "iy", "iz", "ip", "tr", "fd", "cd", "fi", "ci"];
/** curva suave y periódica por los puntos guardados */
const lee = (v: number[], f: number) => { const n = v.length, x = uno(f) * n, i = Math.floor(x), t = x - i, a = v[(i + n - 1) % n], b = v[i % n], c = v[(i + 1) % n], d = v[(i + 2) % n]; return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); };
/** Del lugar de la pelvis y de los pies a una postura. `dp` es la inclinación del pie: positiva con la punta hacia abajo. */
const BOLA = [-0.0856, 0.125], ALZA = 30; // grados que dobla el tobillo antes de que se despegue el talón
const posar = (c: Cuadro, inclina: number, aire = 0): Pose => {
  const baja = 0.862 - c.hy, tr = c.tr * inclina, a = tr * 0.4, ca = Math.cos(a / G), sa = Math.sin(a / G); // parte de la inclinación sale de la pelvis
  // los huesos en reposo no están a plomo: 1,85° el muslo y 0,94° la pierna
  const resolver = (y: number, z: number) => { const l = pierna(y + baja, z - c.hz - 0.02); return { c: l.cadera + 1.85, r: l.rodilla + 0.91 }; };
  const pie = (y: number, z: number, p: number, libre: number) => { let l = resolver(y, z); for (let i = 0; i < 6; i++) { const e = -ALZA - (p + l.c - l.r); if (e < 0.05 || libre >= 1) break; const q = p + e * 0.7, A = p / G, B = q / G; y += Math.cos(A) * BOLA[0] - Math.sin(A) * BOLA[1] - Math.cos(B) * BOLA[0] + Math.sin(B) * BOLA[1]; z += Math.sin(A) * BOLA[0] + Math.cos(A) * BOLA[1] - Math.sin(B) * BOLA[0] - Math.cos(B) * BOLA[1]; p = q; l = resolver(y, z); } const t = p + l.c - l.r; return { cadera: l.c + a, rodilla: l.r, tobillo: t + (Math.max(t, -18) - t) * libre }; }, d = pie(c.dy, c.dz, c.dp, aire), k = c.cd / G;
  return { ...d, izqP: pie(c.iy, c.iz, c.ip, 0), tronco: tr - a, raiz: [a, 0, c.hy - (ca * 0.862 + sa * 0.02), c.hz - (sa * 0.862 - ca * 0.02)], abd: 6, flex: c.fd - c.tr * (1 - inclina), codo: c.cd, prona: -Math.min(2.5, 0.9 + k * 2.6) * G, muneca: 0.35 * Math.min(1, k * 1.5) * G, izq: { abd: 6, flex: c.fi - c.tr * (1 - inclina), codo: c.ci } };
};
const guardado = (n: keyof typeof T, f: number) => Object.fromEntries(CANALES.map((k) => [k, lee(T[n][k], f)])) as Cuadro;
export const PELDANO = { alto: 0.1733, fondo: 0.293 };
/** centro de un peldaño y altura de su cara de arriba, vistos desde el cuerpo */
export const peldano = (sube: boolean, n: number, f: number): [number, number] => { const s = sube ? 1 : -1, k = n - uno(f) * 2; return [k * PELDANO.alto * s, k * PELDANO.fondo + 0.05 - T[sube ? "subir" : "bajar"].z]; };
export const SILLA = { alto: Math.min(...T.sentarse.hy) - 0.094, z: Math.min(...T.sentarse.hz) + 0.04 };

// ---- tropiezo: dos zancadas; en la primera, el pie derecho choca al empezar a salir ----
const DESDE = 0.3, CHOCA = 0.7, LIBRA = 0.77, CAE = 1.12;
export const zancadaDe = (f: number) => DESDE + uno(f) * 2;
const normal = (g: number): Cuadro => { const p = caminar(uno(g)), u = numeros(p), d = donde(u, "tobillo"), i = donde(u, "tobillo", true), q = p.izqP!; return { hy: 0.862 - (p.baja ?? 0), hz: -0.02, dy: d[1], dz: d[2], dp: -p.cadera! + p.rodilla! + p.tobillo!, iy: i[1], iz: i[2], ip: -q.cadera + q.rodilla + q.tobillo, tr: 3, fd: p.flex!, cd: p.codo!, fi: p.izq!.flex!, ci: p.izq!.codo! }; };
const CHOQUE = normal(CHOCA), LLEGA = normal(CAE);
export const OBSTACULO = { alto: 0.09, fondo: 0.07 };
/** centro del obstáculo desde el cuerpo: está quieto en el suelo, que corre hacia atrás */
export const obstaculo = (f: number) => { const a = CHOQUE.dp / G; return CHOQUE.dz + Math.sin(a) * -0.078 + Math.cos(a) * 0.18 + OBSTACULO.fondo / 2 - (zancadaDe(f) - CHOCA) * ZANCADA; };
export const tropezar = (f: number): Pose => {
  const g = zancadaDe(f), c = normal(g), atras = (g - CHOCA) * ZANCADA, zl = LLEGA.dz + 0.07, parado: [number, number] = [CHOQUE.dy + 0.03, CHOQUE.dz - (LIBRA - CHOCA) * ZANCADA];
  if (g > CHOCA && g <= LIBRA) { const k = ola((g - CHOCA) / (LIBRA - CHOCA)); c.dz = CHOQUE.dz - atras; c.dy = CHOQUE.dy + 0.03 * k; c.dp = CHOQUE.dp + 8 * k; }
  else if (g > LIBRA && g <= CAE) { const k = (g - LIBRA) / (CAE - LIBRA), v = ola(k), s = Math.sin(Math.PI * Math.min(1, k * 1.05 + 0.02)); c.dz = parado[0 + 1] + (zl - parado[1]) * ola((k - 0.12) / 0.88); c.dy = parado[0] + (LLEGA.dy - parado[0]) * v + 0.25 * s ** 0.9 * (1 - 0.25 * k); c.dp = (CHOQUE.dp + 8) * (1 - ola(k / 0.7)) + LLEGA.dp * ola((k - 0.5) / 0.5); }
  else if (g > CAE) c.dz += 0.07 * (1 - ola((g - 1.62) / 0.3));
  const susto = ola((g - CHOCA) / 0.28) * (1 - ola((g - 1.15) / 0.55)); c.tr += 16 * susto; c.hz += 0.05 * susto; c.hy -= 0.025 * susto;
  c.fd += 14 * susto; c.fi += 20 * susto; c.cd += 28 * susto; c.ci += 28 * susto;
  for (const [y, z] of [[c.dy, c.dz], [c.iy, c.iz]]) { const d = Math.hypot(c.hy - y, z - c.hz), m = 0.774; if (d > m) c.hy -= (d - m) * 1.02; }
  return posar(c, 1, ola((g - LIBRA) / 0.05) * (1 - ola((g - 1.02) / 0.1)));
};
export const DIARIO: Record<string, (f: number) => Pose> = { "anda:subir": (f) => posar(guardado("subir", f), 0.7), "anda:bajar": (f) => posar(guardado("bajar", f), 0.6), "anda:sentarse": (f) => { const c = guardado("sentarse", f), k = ola((0.84 - c.hy) / 0.2), fl = 12 + 0.95 * (c.tr - 12), co = 40 - 0.35 * (c.tr - 12); /* las manos descansan en los muslos o van al frente, sin apoyarse */ for (const [a, b] of [["fd", "cd"], ["fi", "ci"]] as const) { c[a] += (fl - c[a]) * k; c[b] += (co - c[b]) * k; } return posar(c, 0.85); }, "anda:tropezar": tropezar };
