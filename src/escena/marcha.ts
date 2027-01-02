// Marcha: un ciclo completo, de un apoyo del talón derecho al siguiente. Derivado de «move/firstwalk» de Ajian Motion (MIT, ver public/licencias/ajian-motion.txt):
// promedio de 7 pasos y de los dos lados, guardado como curvas periódicas. Es una animación, no un registro de pacientes.
import { apoyar, donde, numeros } from "./esqueleto";
import type { Pose } from "./poses";
const CURVA = {
  cadera: [4.56, 21.86, 0.54, -3.34, -3.32, -0.87, 2.14, 0.28, 0.14, -0.17, 0.03, 0.1, 0.13],
  rodilla: [19.09, 2.69, -19.85, -16.88, -0.31, -2.59, 5.54, -0.04, -0.07, -0.88, 0.27, 0.27, 0.42],
  dorsi: [0.68, -5.62, 4.42, 4.9, -6.46, -3.49, -1.06, 2.39, 0.75, 0.38, -0.73, 0.76, 0.54],
  hombro: [-1.25, -14.01, -2.5, -0.15, -0.6, -0.32, 0.23, -0.04, 0.19, 0.0, -0.1, 0.02, 0.01],
  codo: [19.94, -6.3, -2.57, 2.76, 0.65, -0.6, -1.23, 0.02, -0.02, 0.07, -0.02, -0.08, 0.05],
};
/** La curva arranca cuando el pie está más adelantado; el talón toca un poco después. */
const TOCA = 0.025;
const lee = (c: number[], f: number) => { let v = c[0]; const w = 2 * Math.PI * (f + TOCA); for (let m = 1; m < c.length; m += 2) { const k = (m + 1) / 2; v += c[m] * Math.cos(k * w) + c[m + 1] * Math.sin(k * w); } return v; };
export const angulos = (f: number) => ({ cadera: lee(CURVA.cadera, f), rodilla: Math.max(0, lee(CURVA.rodilla, f)), dorsi: lee(CURVA.dorsi, f), hombro: lee(CURVA.hombro, f), /* el esqueleto en reposo ya tiene el codo doblado unos 11° */ codo: Math.max(0, lee(CURVA.codo, f) - 11) });
const uno = (f: number) => ((f % 1) + 1) % 1, ola = (x: number) => { const s = Math.min(1, Math.max(0, x)); return s * s * (3 - 2 * s); };
/** Pie caído por el nervio peroneo, pierna derecha. Ilustra la descripción clásica (estepaje), no es una medida: sin los músculos que levantan el pie, la punta cuelga, la cadera y la rodilla suben de más y el pie golpea al llegar. */
const caido = (f: number) => { const a = angulos(f), x = uno(f) * 100, cuelga = x > 50 ? ola((x - 60) / 8) : 1 - ola((x - 2) / 9), sube = ola((x - 62) / 16) * (1 - ola((x - 86) / 14)); return { ...a, dorsi: a.dorsi + (Math.min(a.dorsi, -21) - a.dorsi) * cuelga, cadera: a.cadera + 17 * sube, rodilla: a.rodilla + 27 * sube }; };
const G = 180 / Math.PI, cuerpo = (f: number, mal = false): Pose => { const d = mal ? caido(f) : angulos(f), i = angulos(f + 0.5), c = d.codo / G; return { cadera: d.cadera, rodilla: d.rodilla, tobillo: -d.dorsi, abd: 5, flex: d.hombro, codo: d.codo, prona: -Math.min(2.5, 0.9 + c * 2.6) * G, muneca: 0.35 * Math.min(1, c * 1.5) * G, izq: { abd: 5, flex: i.hombro, codo: i.codo }, izqP: { cadera: i.cadera, rodilla: i.rodilla, tobillo: -i.dorsi } }; };
/** Puntos de la planta respecto al tobillo: talón, bola y punta. */
const PLANTA = [[-0.0856, -0.03], [-0.0856, 0.125], [-0.078, 0.175]];
const planta = (p: Pose, izq: boolean) => { const l = izq ? p.izqP! : { cadera: p.cadera!, rodilla: p.rodilla!, tobillo: p.tobillo! }, a = (-l.cadera + l.rodilla + l.tobillo) / G, t = donde(numeros(p), "tobillo", izq), c = Math.cos(a), s = Math.sin(a); return PLANTA.map(([y, z]) => [t[1] + c * y - s * z, t[2] + s * y + c * z]).sort((x, y) => x[0] - y[0])[0]; };
/** El pie más bajo queda en el suelo. */
export const caminar = (f: number, mal = false, baston = false): Pose => { const p = cuerpo(f, mal), q = { ...p, baja: Math.min(planta(p, false)[0], planta(p, true)[0]) }; if (!baston) return q; const [y, z] = puno(f); return apoyar({ ...q, dedos: 0.5 }, y, z, true, 13); };
/** Cuánto ha corrido el suelo hacia atrás en cada centésima del ciclo. */
const SUELO = (() => { const r = [0]; for (let i = 0; i < 100; i++) { const a = cuerpo(i / 100), b = cuerpo((i + 1) / 100), A = [planta(a, false), planta(a, true)], B = [planta(b, false), planta(b, true)], k = A[0][0] + B[0][0] < A[1][0] + B[1][0] ? 0 : 1, d = A[k][1] - B[k][1]; r.push(r[i] + Math.max(0, Math.min(0.03, d))); } return r; })();
export const ZANCADA = SUELO[100];
/** El suelo corre a velocidad pareja, como una cinta. */
export const suelo = (f: number) => (((f % 1) + 1) % 1) * ZANCADA;
/** Bastón en la mano izquierda, del lado contrario: toca el suelo cuando lo toca la pierna derecha y avanza con ella. Devuelve la punta: [alto, fondo]. */
export const BASTON = 0.86;
export const punta = (f: number): [number, number] => { const x = uno(f), A = 0.32; if (x < 0.6) return [0, A - suelo(x)]; const k = (x - 0.6) / 0.4, z0 = A - suelo(0.6); return [0.035 * Math.sin(Math.PI * k), z0 + (A - z0) * ola(k)]; };
const puno = (f: number): [number, number] => { const [y, z] = punta(f), d = (z - 0.14) * 0.66; return [y + Math.sqrt(BASTON ** 2 - d * d - 0.0016), z - d]; };
export const revisar = (mal = false) => Array.from({ length: 21 }, (_, i) => { const p = cuerpo(i / 20, mal), d = planta(p, false), z = planta(p, true), b = Math.min(d[0], z[0]); return [i * 5, +(d[0] - b).toFixed(3), +(z[0] - b).toFixed(3), +b.toFixed(3), +SUELO[i * 5].toFixed(3)]; });
