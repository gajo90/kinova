// Copia en JavaScript de la postura que dibujan los materiales (POSTURA): sirve para saber dónde quedan manos y pies, y apoyarlos en una silla o una pared.
import art from "../data/articulaciones.json";
import type { Pose } from "./poses";
export type V = [number, number, number];
const R = Math.PI / 180, r = (g = 0) => g * R;
const gx = ([x, y, z]: V, a: number): V => { const c = Math.cos(a), s = Math.sin(a); return [x, c * y - s * z, s * y + c * z]; };
const gy = ([x, y, z]: V, a: number): V => { const c = Math.cos(a), s = Math.sin(a); return [c * x + s * z, y, -s * x + c * z]; };
const gz = ([x, y, z]: V, a: number): V => { const c = Math.cos(a), s = Math.sin(a); return [c * x - s * y, s * x + c * y, z]; };
const mas = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], punto = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], uni = (a: V): V => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
const ge = (p: V, e: V, a: number): V => { const c = Math.cos(a), s = Math.sin(a), q = punto(e, p) * (1 - c); return [p[0] * c + (e[1] * p[2] - e[2] * p[1]) * s + e[0] * q, p[1] * c + (e[2] * p[0] - e[0] * p[2]) * s + e[1] * q, p[2] * c + (e[0] * p[1] - e[1] * p[0]) * s + e[2] * q]; };
const en = (p: V, j: V, f: (v: V) => V): V => mas(f(mas(p, j, -1)), j);
const S = art.hombro as V, E = art.codo as V, W = art.muneca as V, C = art.escapula as V, K = art.rodilla as V, A = art.tobillo as V, H: V = [-0.09, 0.862, -0.02], T: V = [0, 1, -0.04], N: V = [0, 1.46, -0.035], CENTRO: Partial<Record<Sitio, V>> = { cabeza: [0, 1.63, 0.03], pecho: [0, 1.33, 0.06], espalda: [0, 1.3, -0.13], cadera: [-0.16, 0.9, -0.01] };
/** Los mismos números que reciben los materiales. */
export type Nums = { uA: number[]; uL: number[]; uBz: number[]; uCd: number[]; uTr: number[]; uRz: number[]; uDd: number[]; uEx: number[]; uLf: number[]; uLi: number[] };
export const numeros = (p: Pose): Nums => { const z = p.raiz ?? [0, 0, 0, 0], a = p.izq, l = p.izqP; return {
  uA: [r(p.abd), r(p.flex), r(p.codo), r(p.muneca)], uL: [r(p.rodilla), r(p.tobillo)], uBz: [r(p.rot), p.sube ?? 0, p.atras ?? 0, r(p.prona)], uCd: [r(p.cadera), r(p.separa), p.abre ? 2 : p.uno ? 1 : 0, p.baja ?? 0], uTr: [r(p.tronco), r(p.gira), r(p.inclina), p.fondo ?? 0], uRz: [r(z[0]), r(z[1]), z[2], z[3]],
  uDd: [p.dedos ?? 0, p.abanico ?? 0, p.gordo ?? 0, p.pulgar ? -p.pulgar : p.bendicion ?? 0], uEx: [r(p.lado), r(p.evierte), r(p.rueda), p.valgo ?? 0], uLf: a ? [r(a.abd), r(a.flex), r(a.codo), 1] : [0, 0, 0, 0], uLi: l ? [r(l.cadera), r(l.rodilla), r(l.tobillo), 1] : [0, 0, 0, 0] }; };
const tronco = (p: V, u: Nums, brazo: boolean): V => { if (brazo) p = en(en(p, T, (v) => gx(v, u.uTr[0])), T, (v) => gz(v, u.uEx[0])); p = mas(p, [0, u.uCd[3], u.uTr[3]], -1); return mas(gz(gx(gy(p, u.uEx[2]), u.uRz[0]), u.uRz[1]), [0, u.uRz[2], u.uRz[3]]); };
const DEDOS: V = [0, -0.876, 0.482], PALMA: V = [0, 0.482, 0.876];
export type Sitio = "codo" | "muneca" | "palma" | "punta" | "rodilla" | "tobillo" | "hombro" | "cabeza" | "pecho" | "espalda" | "cadera";
/** Dónde está una parte del cuerpo con esa postura. Derecha es x negativa. */
export const donde = (u: Nums, sitio: Sitio, izq = false): V => {
  const m = izq ? 1 : 0, mz = (a: number, b: number, w: number) => a + (b - a) * w * m, centro = CENTRO[sitio];
  if (centro) { const p: V = izq ? [-centro[0], centro[1], centro[2]] : centro; return sitio === "cabeza" ? tronco(en(p, N, (v) => gz(gy(v, u.uTr[1]), -u.uTr[2])), u, true) : tronco(p, u, sitio !== "cadera"); }
  if (sitio === "rodilla" || sitio === "tobillo") { const L = izq && u.uCd[2] > 0.5 && u.uCd[2] < 1.5 ? 0 : 1, w = u.uLi[3], cad = mz(u.uCd[0] * L, u.uLi[0], w), rod = mz(u.uL[0] * L, u.uLi[1], w); let p: V = sitio === "rodilla" ? [K[0] + u.uEx[3], K[1], K[2]] : en(A, K, (v) => gx(v, rod)); p = en(p, H, (v) => gx(v, -cad)); if (u.uCd[2] < 1.5) p = en(p, H, (v) => gz(v, -u.uCd[1] * L * (1 - w * m))); return tronco(izq ? [-p[0], p[1], p[2]] : p, u, false); }
  const w = u.uLf[3], abd = mz(u.uA[0], u.uLf[0], w), flex = mz(u.uA[1], u.uLf[1], w), codo = mz(u.uA[2], u.uLf[2], w), mun = mz(u.uA[3], 0.35 * Math.min(1, u.uLf[2] * 1.5), w), pro = mz(u.uBz[3], -Math.min(2.5, 0.9 + u.uLf[2] * 2.6), w);
  let p: V = sitio === "hombro" ? S : sitio === "codo" ? E : sitio === "muneca" ? W : mas(mas(W, DEDOS, sitio === "palma" ? 0.075 : 0.17), PALMA, sitio === "palma" ? 0.018 : 0);
  if (sitio === "palma" || sitio === "punta") p = en(p, W, (v) => gx(v, mun)); if (sitio !== "hombro" && sitio !== "codo") p = en(en(p, E, (v) => ge(v, uni(mas(W, E, -1)), pro)), E, (v) => gx(v, -codo));
  p = en(p, S, (v) => ge(v, uni(mas(E, S, -1)), u.uBz[0])); p = en(p, S, (v) => gz(gx(v, -flex * 0.667), -abd * 0.667)); p = en(p, C, (v) => gz(gx(v, -flex * 0.333), -(abd + flex * 0.35) * 0.333)); p = mas(p, [u.uBz[2] * 0.7, u.uBz[1], -u.uBz[2]]);
  return tronco(izq ? [-p[0], p[1], p[2]] : p, u, true);
};
const LARGO = (a: V, b: V) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), MUSLO = LARGO(H, K), PIERNA = LARGO(K, A);
/** Dobla cadera, rodilla y tobillo para que el pie quede plano en (y, z), medido desde el cuerpo sin desplazar. */
export const pierna = (y: number, z: number) => { const dy = H[1] - y, dz = z - H[2], d = Math.min(Math.hypot(dy, dz), MUSLO + PIERNA - 1e-4), a = Math.atan2(dz, dy), c = a + Math.acos((MUSLO ** 2 + d * d - PIERNA ** 2) / (2 * MUSLO * d)), k = Math.PI - Math.acos((MUSLO ** 2 + PIERNA ** 2 - d * d) / (2 * MUSLO * PIERNA)); return { cadera: c / R, rodilla: k / R, tobillo: (c - k) / R }; };
/** Ajusta dos ángulos hasta que `error` sea cero en los dos ejes. */
export const ajustar = (x: [number, number], error: (a: number, b: number) => [number, number], lim: [number, number, number, number]) => { let [a, b] = x; for (let i = 0; i < 14; i++) { const e = error(a, b); if (Math.abs(e[0]) + Math.abs(e[1]) < 1e-4) break; const h = 0.5, ea = error(a + h, b), eb = error(a, b + h), p = (ea[0] - e[0]) / h, q = (eb[0] - e[0]) / h, s = (ea[1] - e[1]) / h, t = (eb[1] - e[1]) / h, D = p * t - q * s; if (Math.abs(D) < 1e-9) { b += 4; continue; } const m = (v: number) => Math.max(-25, Math.min(25, v)); a = Math.min(lim[1], Math.max(lim[0], a - m((e[0] * t - e[1] * q) / D))); b = Math.min(lim[3], Math.max(lim[2], b - m((e[1] * p - e[0] * s) / D))); } return [a, b] as [number, number]; };
/** Lleva las dos manos, o solo la izquierda, a una altura y un fondo fijos. */
export const apoyar = (p: Pose, y: number, z: number, izq = false, abd = 8): Pose => { const con = (f: number, c: number): Pose => (izq ? { ...p, izq: { abd, flex: f, codo: c } } : { ...p, flex: f, codo: c }), [f, c] = ajustar([45, 45], (a, b) => { const q = donde(numeros(con(a, b)), "palma", izq); return [q[1] - y, q[2] - z]; }, [-45, 150, 2, 140]); return con(f, c); };
