// Movimientos de cada día, fase por fase, para la pierna derecha. PENDIENTE de revisión clínica.
// Cada texto sale de su fuente salvo lo que se marca en `notas`. Los porcentajes de las fases del aire son aproximados.
import type { Fuente } from "./fuentes";
import { CAIDO, FASES, FUENTE_CAIDO, FUENTE_MARCHA, SIN_SENAL, trabajo, type Fase } from "./marcha";
export type Caso = "sano" | "caido" | "subir" | "bajar" | "sentarse" | "tropezar";
export type Accion = { nombre: string; corto: string; fases: Fase[]; /** qué se lee junto a la fase según toque o no el suelo */ suelo?: [string, string]; /** las dos piernas hacen lo mismo */ juntas?: boolean; fuentes: Fuente[]; notas: Record<string, string> };
const GM = "Glúteo medio y menor", SEMI = "Semitendinoso y semimembranoso", CU = "Cuádriceps", SO = "Sóleo", GA = "Gastrocnemio", TA = "Tibial anterior", BF = "Bíceps femoral", MAY = "Glúteo mayor", LO = "Longísimo torácico", IL = "Iliocostal lumbar";
const f = (id: string, nombre: string, de: number, a: number, en: number, apoyo: boolean, que: string, trabajan: [string, string][]): Fase => ({ id, nombre, de, a, en, apoyo, que, trabajan });
const SUELO: [string, string] = ["pie derecho apoyado", "pie derecho en el aire"];
const PHYSIO: Fuente = { nombre: "Physiopedia, marcha en escaleras", url: "https://www.physio-pedia.com/Stair_Gait" }, HK: Fuente = { nombre: "Human Kinetics, subir escaleras", url: "https://us.humankinetics.com/blogs/excerpt/the-musculoskeletal-system-in-everyday-life-walking-up-stairs" };
const PFP: Fuente = { nombre: "Cinemática al bajar escaleras (según McFadyen y Winter)", url: "https://www.sciencedirect.com/science/article/abs/pii/S0268003308002738" }, RESPIRE: Fuente = { nombre: "RespirePT, músculos en la escalera", url: "https://respirept.com/which-muscles-are-used-when-negotiating-stairs/" };
const STS: Fuente = { nombre: "McDonald y col., 2025 (levantarse de una silla)", url: "https://www.frontiersin.org/articles/10.3389/fbioe.2025.1605524/full" }, SCHENK: Fuente = { nombre: "Schenkman y col., 1990 (fases)", url: "https://pubmed.ncbi.nlm.nih.gov/2217543/" };
const ENG: Fuente = { nombre: "Eng y col., 1994 (recuperarse de un tropiezo)", url: "https://link.springer.com/doi/10.1007/BF00227520" }, KING: Fuente = { nombre: "King y col., 2019 (ángulos al tropezar)", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6558741/" };
const MARCHA = { nombre: "Cómo caminamos", corto: "Caminar", fases: FASES, suelo: SUELO, fuentes: [FUENTE_MARCHA], notas: {} };
export const ACCIONES: Record<Caso, Accion> = {
  sano: MARCHA, caido: { ...MARCHA, fuentes: [FUENTE_CAIDO] },
  subir: { nombre: "Subir escaleras", corto: "Subir escaleras", suelo: SUELO, fuentes: [PHYSIO, HK], notas: { Fuente: "Physiopedia mezcla porcentajes del apoyo y del ciclo. Aquí se pasaron todos al ciclo." }, fases: [
    f("sub1", "Recibe el peso", 0, 9, 4, true, "El pie ya está en el escalón y la rodilla muy doblada.", [[CU, "Sostiene la rodilla"], [MAY, "Sostiene la cadera"], [GM, "Mantiene la pelvis nivelada"], [SEMI, "Ayuda a la cadera"]]),
    f("sub2", "Sube el cuerpo", 9, 20, 15, true, "La pierna se estira y levanta todo el peso. Es la parte más exigente.", [[CU, "El que más eleva el cuerpo"], [MAY, "Estira la cadera"], [SO, "Ayuda a subir"], [GM, "Evita que la pelvis caiga"], [SEMI, "Ayuda a la cadera"]]),
    f("sub3", "Sigue adelante", 20, 64, 46, true, "El cuerpo avanza y la pantorrilla empuja hacia el escalón siguiente.", [[GA, "Empuja hacia arriba"], [SO, "Empuja hacia arriba"], [CU, "Termina de estirar la rodilla"], [GM, "Controla el equilibrio de lado"]]),
    f("sub4", "Pasa el escalón", 64, 84, 75, false, "Cadera y rodilla se doblan mucho para que el pie no roce el borde.", [[TA, "Mantiene la punta arriba"], [SEMI, "Dobla la rodilla"], [GM, "Sigue activo"]]),
    f("sub5", "Coloca el pie", 84, 100, 92, false, "El pie baja sobre el escalón de arriba.", [[TA, "Coloca el pie"], [CU, "Empieza a estirar la rodilla"], [GM, "Sigue activo"]]),
  ] },
  bajar: { nombre: "Bajar escaleras", corto: "Bajar escaleras", suelo: SUELO, fuentes: [PFP, RESPIRE], notas: { "Pierna en el aire": "Las fuentes abiertas no detallan esos músculos. El tibial anterior y el gastrocnemio son referencia general, sin fuente asignada.", Fases: "Solo se encontró que la bajada controlada ocupa el 30 % final antes del despegue. Los otros cortes son aproximados." }, fases: [
    f("baj1", "Recibe el peso", 0, 14, 6, true, "El pie llega al escalón de abajo y amortigua.", [[CU, "Frena la rodilla"], [SO, "Frena el tobillo"], [GA, "Frena el tobillo"], [GM, "Evita que la pelvis caiga"]]),
    f("baj2", "Sigue adelante", 14, 34, 24, true, "Un momento de apoyo en una sola pierna, mientras el cuerpo avanza.", [[CU, "Por un instante estira la rodilla"], [GM, "Evita que la pelvis caiga"], [SO, "Sostiene el tobillo"]]),
    f("baj3", "Baja con control", 34, 64, 48, true, "La rodilla se dobla despacio y baja el cuerpo al escalón siguiente.", [[CU, "Se alarga mientras frena: aquí trabaja más"], [SO, "Se alarga mientras frena"], [GM, "Evita que la pelvis caiga"]]),
    f("baj4", "Pasa la pierna", 64, 84, 74, false, "La pierna sale del escalón y pasa al frente.", [[TA, "Levanta la punta del pie"]]),
    f("baj5", "Busca el escalón", 84, 100, 92, false, "La rodilla se estira y la punta baja para tocar primero.", [[GA, "Baja la punta y se prepara"], [CU, "Se prepara para recibir el peso"]]),
  ] },
  sentarse: { nombre: "Sentarse y levantarse", corto: "Sentarse", juntas: true, fuentes: [STS, SCHENK], notas: { "Al sentarse": "La fuente solo midió levantarse. Lo que trabaja al bajar es referencia general, sin fuente asignada.", Manos: "Aquí no se apoyan las manos. Con apoyo cambia el esfuerzo." }, fases: [
    f("sen1", "Lleva el tronco adelante", 0, 17, 13, true, "El tronco se inclina para tomar impulso. Todavía está sentado.", [[TA, "El primero en activarse"], [CU, "Entra enseguida"], [BF, "Entra enseguida"]]),
    f("sen2", "Despega", 17, 24, 20, true, "La cadera deja la silla y el peso pasa a los pies.", [[CU, "En su punto más alto"], [BF, "En su punto más alto"], [TA, "En su punto más alto"]]),
    f("sen3", "Se estira", 24, 42, 32, true, "Rodillas, cadera y tronco se estiran a la vez.", [[CU, "Estira la rodilla"], [MAY, "Estira la cadera"], [BF, "Estira la cadera"], [SEMI, "Estira la cadera"], [LO, "Endereza el tronco"], [IL, "Endereza el tronco"], [GA, "Cada vez más activo"]]),
    f("sen4", "Se estabiliza", 42, 53, 47, true, "De pie, el cuerpo busca el equilibrio.", [[SO, "Mantiene el equilibrio"], [GA, "Mantiene el equilibrio"]]),
    f("sen5", "Se sienta", 53, 88, 72, true, "Baja despacio, con el tronco adelante y los pies quietos.", [[CU, "Frena la bajada"], [MAY, "Frena la bajada"]]),
    f("sen6", "Sentado", 88, 100, 95, true, "El peso descansa en la silla.", []),
  ] },
  tropezar: { nombre: "Tropezar y recuperarse", corto: "Tropezar", fuentes: [ENG, KING], notas: { Estrategia: "Muestra la respuesta de elevar el pie, típica del choque al empezar el paso. Si el choque es tarde, lo habitual es bajarlo rápido.", Cabeza: "Los ángulos siguen los aumentos de King y col.: unos 34° de cadera, 42° de rodilla y 16° de tronco.", "Al caer el pie": "Qué músculo frena en ese momento es referencia general, sin fuente asignada." }, fases: [
    f("tro1", "Camina", 0, 20, 10, true, "Un paso normal. Hay un obstáculo delante.", [[GA, "Empuja, como en la marcha"], [SO, "Empuja, como en la marcha"], ["Psoas ilíaco", "Adelanta la pierna"]]),
    f("tro2", "El pie choca", 20, 25, 22, false, "El obstáculo detiene el pie mientras el cuerpo sigue adelante.", [[BF, "Responde primero: retira el pie"], [TA, "Levanta la punta"]]),
    f("tro3", "Sube y pasa", 25, 41, 31, false, "La pierna se dobla mucho más de lo normal y pasa por encima.", [[CU, "Responde después: el recto femoral adelanta la pierna"], [BF, "Mantiene la rodilla doblada"], [TA, "Mantiene la punta arriba"]]),
    f("tro4", "Frena la caída", 41, 62, 47, true, "El pie cae más adelante y detiene el cuerpo inclinado.", [[CU, "Evita que la rodilla ceda"], [MAY, "Endereza el cuerpo"], [GM, "Mantiene la pelvis nivelada"]]),
    f("tro5", "Recupera el paso", 62, 100, 80, true, "El tronco se endereza y la marcha vuelve a la normalidad.", [[GA, "Como en la marcha"], [TA, "Como en la marcha"]]),
  ] },
};
export const ORDEN: Caso[] = ["sano", "subir", "bajar", "sentarse", "tropezar"];
export const faseEn = (c: Caso, x: number) => { const l = ACCIONES[c].fases; return l.find((q) => x * 100 < q.a) ?? l[l.length - 1]; };
/** Cuánto se enciende un músculo de la pierna derecha o izquierda, de 0 a 1. */
const MEDIO = "recto femoral";
const tramos = new Map<string, [number, number, number][]>();
const suave = (x: number) => { const s = Math.min(1, Math.max(0, x)); return s * s * (3 - 2 * s); };
const enFases = (c: Caso, m: string, x: number) => { const k = c + m; let t = tramos.get(k); if (!t) { t = []; for (const q of ACCIONES[c].fases) { const h = q.trabajan.find(([n]) => n === m); if (h) { const v = h[1].includes(MEDIO) ? 0.45 : 1, u = t[t.length - 1]; if (u && u[1] === q.de && u[2] === v) u[1] = q.a; else t.push([q.de, q.a, v]); } } tramos.set(k, t); } const p = (((x % 1) + 1) % 1) * 100; let r = 0; for (const [a, b, v] of t) for (const y of [p - 100, p, p + 100]) r = Math.max(r, v * suave(Math.min(y - a, b - y) / 4 + 0.5)); return r; };
export const luz = (c: Caso, m: string, izq: boolean, x: number): number => {
  if (c === "sano" || c === "caido") return izq ? trabajo(m, x + 0.5) * 0.3 : trabajo(m, x);
  if (c === "sentarse") return enFases(c, m, x);
  if (c === "tropezar") { const g = 0.3 + x * 2, k = suave((g - 0.68) / 0.06) * (1 - suave((g - 1.5) / 0.15)); /* la pierna que sostiene empuja más */ if (izq) return Math.max(trabajo(m, g + 0.5) * 0.3, [SO, GA, CU, MAY].includes(m) ? 0.55 * suave((g - 0.72) / 0.06) * (1 - suave((g - 1.08) / 0.08)) : 0); return trabajo(m, g) * (1 - k) + enFases(c, m, x) * k; }
  return izq ? enFases(c, m, x + 0.5) * 0.3 : enFases(c, m, x);
};
export const fallaDe = (c: Caso) => (c === "caido" ? SIN_SENAL : []);
export const textoDe = (c: Caso, q: Fase) => (c === "caido" ? CAIDO[q.id] : q.que);
