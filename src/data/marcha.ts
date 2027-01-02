// Qué músculos trabajan en cada fase de la marcha, para la pierna derecha. PENDIENTE de revisión clínica.
// Resumen de la tabla de la Universidad de Oklahoma. Da porcentajes hasta el 62 %; los cortes del balanceo (75 y 87) son referencia general, sin fuente asignada.
import type { Fuente } from "./fuentes";
export const FUENTE_MARCHA: Fuente = { nombre: "Universidad de Oklahoma, músculos en la marcha", url: "https://ouhsc.edu/bserdac/dthompso/web/gait/kinetics/mmactsum.htm" };
export const FUENTE_ANGULOS: Fuente = { nombre: "Brunnekreef y col., 2005 (tabla 3)", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC555760/" };
export type Fase = { id: string; nombre: string; de: number; a: number; /** momento que se muestra al elegirla */ en: number; apoyo: boolean; que: string; trabajan: [musculo: string, hace: string][] };
const GLUTEO = "Glúteo medio y menor", SEMI = "Semitendinoso y semimembranoso";
export const FASES: Fase[] = [
  { id: "carga", nombre: "Recibe el peso", de: 0, a: 12, en: 6, apoyo: true, que: "El talón toca el suelo y la rodilla cede un poco para amortiguar.", trabajan: [["Tibial anterior", "Baja el pie sin que golpee"], ["Cuádriceps", "Frena la rodilla para que no se doble de más"], ["Glúteo mayor", "Sostiene la cadera"], ["Bíceps femoral", "Sostiene la cadera"], [GLUTEO, "Evita que caiga la pelvis del otro lado"], ["Aductores", "Ayudan a extender la cadera"], ["Longísimo torácico", "Estabiliza el tronco"], ["Iliocostal lumbar", "Estabiliza el tronco"]] },
  { id: "medio", nombre: "Apoyo medio", de: 12, a: 31, en: 21, apoyo: true, que: "Todo el peso va sobre una pierna y el cuerpo pasa por encima del pie.", trabajan: [["Sóleo", "Frena el avance de la tibia"], ["Gastrocnemio", "Frena el avance de la tibia"], ["Cuádriceps", "Empieza a estirar la rodilla y luego descansa"], [GLUTEO, "Mantiene la pelvis nivelada"]] },
  { id: "final", nombre: "Apoyo final", de: 31, a: 50, en: 42, apoyo: true, que: "El talón se levanta y el cuerpo queda delante del pie.", trabajan: [["Sóleo", "Sostiene el tobillo"], ["Gastrocnemio", "Sostiene el tobillo"], [GLUTEO, "Mantiene y eleva la pelvis"], ["Psoas ilíaco", "Frena la cadera que va hacia atrás"]] },
  { id: "pre", nombre: "Empuje", de: 50, a: 62, en: 57, apoyo: true, que: "El otro pie ya tocó el suelo. Esta pierna empuja y se prepara para salir.", trabajan: [["Gastrocnemio", "Empuja el cuerpo hacia delante"], ["Sóleo", "Empuja el cuerpo hacia delante"], ["Psoas ilíaco", "Empieza a adelantar la pierna"], ["Cuádriceps", "Solo el recto femoral: limita la flexión de la rodilla"], ["Longísimo torácico", "Activo de este lado; su papel se discute"], ["Iliocostal lumbar", "Activo de este lado; su papel se discute"]] },
  { id: "sale", nombre: "Sale el pie", de: 62, a: 75, en: 68, apoyo: false, que: "El pie deja el suelo y la rodilla se dobla para pasar.", trabajan: [["Psoas ilíaco", "Adelanta el muslo"], ["Tibial anterior", "Levanta la punta del pie"], ["Cuádriceps", "Solo el recto femoral: sigue desde el empuje"]] },
  { id: "pasa", nombre: "Pasa el pie", de: 75, a: 87, en: 77, apoyo: false, que: "La pierna cruza por delante de la otra casi por impulso.", trabajan: [["Tibial anterior", "Mantiene la punta arriba para no tropezar"]] },
  { id: "llega", nombre: "Se prepara", de: 87, a: 100, en: 95, apoyo: false, que: "La rodilla se estira y el talón busca el suelo.", trabajan: [[SEMI, "Frenan la pierna"], ["Bíceps femoral", "Frena la pierna"], ["Tibial anterior", "Coloca el pie para el talón"], ["Cuádriceps", "Se adelanta al contacto"], [GLUTEO, "Se adelanta al contacto"]] },
];
/** Pie caído: lo que cambia en cada fase y los músculos sin señal. Ver FUENTE_CAIDO. */
export const FUENTE_CAIDO: Fuente = { nombre: "StatPearls: pie caído", url: "https://www.ncbi.nlm.nih.gov/books/NBK554393/" };
export const FUENTE_CAIDO2: Fuente = { nombre: "Wiszomirska y col., 2017", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5405572/" };
export const FUENTE_BASTON: Fuente = { nombre: "AAFP, cómo usar bastones y andadores", url: "https://www.aafp.org/pubs/afp/issues/2021/0615/p737-s1.html" };
export const SIN_SENAL = ["Tibial anterior", "Extensor largo del dedo gordo", "Extensor largo de los dedos del pie", "Peroneos largo y corto"];
export const CAIDO: Record<string, string> = {
  carga: "Nada frena el pie: golpea el suelo en vez de bajar suave.", medio: "Se parece al paso sano: la pantorrilla conserva su nervio.", final: "Se parece al paso sano: la pantorrilla todavía sostiene el tobillo.", pre: "Todavía empuja: el nervio tibial está sano.",
  sale: "La punta del pie queda colgando.", pasa: "Cadera y rodilla suben de más para que la punta no tropiece.", llega: "El pie llega caído y no entra con el talón.",
};
export const BASTON_TEXTO = "El bastón va en la mano contraria y avanza junto con la pierna débil.";
export const faseDe = (f: number) => FASES.find((x) => f * 100 < x.a) ?? FASES[FASES.length - 1];
/** [desde, hasta, cuánto] en % del ciclo. La tabla dice si trabajan, no cuánto: 1 es «trabaja» y 0,45 «solo una parte». */
const TRABAJO: Record<string, [number, number, number][]> = {
  "Tibial anterior": [[0, 12, 1], [62, 100, 1]], "Cuádriceps": [[0, 21, 1], [50, 72, 0.45], [94, 100, 1]], "Glúteo mayor": [[0, 12, 1]], "Bíceps femoral": [[0, 12, 1], [87, 100, 1]], [SEMI]: [[87, 100, 1]], [GLUTEO]: [[0, 50, 1], [94, 100, 1]],
  "Aductores": [[0, 12, 1]], "Longísimo torácico": [[0, 12, 1], [50, 62, 1]], "Iliocostal lumbar": [[0, 12, 1], [50, 62, 1]], "Sóleo": [[12, 62, 1]], "Gastrocnemio": [[12, 62, 1]], "Psoas ilíaco": [[31, 75, 1]],
};
export const DE_MARCHA = Object.keys(TRABAJO);
/** De 0 a 1, con entrada y salida suaves. `f` va de 0 a 1 en el ciclo de esa pierna. */
export const trabajo = (musculo: string, f: number) => { const x = (((f % 1) + 1) % 1) * 100, B = 2.5; let v = 0; for (const [a, b, k] of TRABAJO[musculo] ?? []) for (const c of [x - 100, x, x + 100]) { const s = Math.min(1, Math.max(0, Math.min(c - a, b - c) / (2 * B) + 0.5)); v = Math.max(v, k * s * s * (3 - 2 * s)); } return v; };
