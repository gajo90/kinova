// De dónde sale cada ficha. Contrastado el 1 de enero de 2027 con las tablas enlazadas.
// No se corrige nada en silencio: si la tabla calla o dice otra cosa, la ficha lo muestra para que lo decida quien revisa.
import { MUSCULOS } from "./estudio"; import { ASIA } from "./raices"; import { ACCIONES, type Caso } from "./diario"; import { FUENTE_CAIDO, FUENTE_MARCHA } from "./marcha"; import { FUENTE_LESION, REFERENCIA } from "./referencias";
export type Fuente = { nombre: string; url: string };
export type Respaldo = { fuente: Fuente | null; /** campo → lo que hay que mirar */ notas: Record<string, string>; /** la ficha no salió de ahí, pero ahí se puede contrastar */ contrastar?: boolean };
const TT = "https://anatomy.ttuhscep.edu/anatomytables/";
const F = {
  brazo: { nombre: "Texas Tech, miembro superior", url: `${TT}muscles_upperlimb.html` },
  pierna: { nombre: "Texas Tech, miembro inferior", url: `${TT}muscles_lowerlimb.html` },
  todos: { nombre: "Texas Tech, músculos", url: `${TT}muscles_alpha.html` },
  espalda: { nombre: "Loyola (Stritch), espalda", url: "https://www.stritch.luc.edu/lumen/meded/grossanatomy/homepage/muscletables/backmuscletable.pdf" },
  abdomen: { nombre: "UAMS, abdomen", url: "https://medicine.uams.edu/neuroscience/education/medical-school-courses/human-structure-module/anatomy-tables/muscle-tables/muscles-of-the-abdominal-region/" },
} satisfies Record<string, Fuente>;
const CALLA = "La tabla no da raíces. Dato sin fuente, por confirmar.", TRAPECIO = "La tabla describe el trapecio entero, sin separar sus tres partes.";
const SIN_RAICES = ["Infraespinoso", "Tríceps braquial", "Braquiorradial", "Extensor radial largo del carpo", "Extensor de los dedos", "Pronador redondo", "Flexor radial del carpo", "Flexor cubital del carpo", "Flexor profundo de los dedos", "Abductor corto del pulgar", "Interóseos dorsales"];
const ABDOMEN = ["Cuadrado lumbar", "Recto del abdomen", "Oblicuo externo del abdomen"], ESPALDA = ["Esplenio de la cabeza", "Esplenio del cuello", "Iliocostal lumbar", "Longísimo torácico"];
const NOTAS: Record<string, Record<string, string>> = {
  "Pectoral mayor": { Inserción: "La tabla dice cresta del tubérculo mayor." },
  "Redondo mayor": { Inserción: "La tabla dice cresta del tubérculo menor." },
  "Psoas ilíaco": { Raíces: "La tabla da L2-L4 para el psoas mayor y no da raíces para el ilíaco." },
  "Escaleno anterior": { Raíces: "La tabla dice C5-C7." },
  "Escaleno posterior": { Raíces: "La tabla dice C7-C8." },
  "Elevador de la escápula": { Función: "La tabla solo dice que eleva la escápula." },
  "Esplenio de la cabeza": { Raíces: "Loyola no da niveles. Texas Tech dice C2-C6." },
  "Esplenio del cuello": { Raíces: "Loyola no da niveles. Texas Tech dice C2-C6." },
  "Iliocostal lumbar": { Raíces: "Loyola no da niveles. Texas Tech dice C4-S5 para todo el iliocostal." },
  "Longísimo torácico": { Raíces: "Loyola no da niveles. Texas Tech dice C1-S1 para todo el longísimo." },
  "Trapecio superior": { Función: TRAPECIO }, "Trapecio medio": { Función: TRAPECIO }, "Trapecio inferior": { Función: TRAPECIO },
  "Oblicuo externo del abdomen": { Nervio: "La tabla añade los nervios iliohipogástrico e ilioinguinal.", Función: "La tabla no menciona el giro." },
};
/** `id` es el de la ficha de revisión; solo los músculos tienen fuente contrastada. */
export const respaldoDe = (id: string): Respaldo => {
  if (/^p:C[234]$|^p:[TL]|^p:S/.test(id)) return { fuente: ASIA, notas: { Mueve: "La fuente solo cubre el punto de la piel. La función es un resumen sin fuente, por confirmar." } };
  if (id.startsWith("l:")) return { fuente: FUENTE_LESION[id.slice(2)] ?? null, notas: {}, contrastar: true };
  if (id.startsWith("e:")) return { fuente: REFERENCIA[id.slice(2)]?.fuente ?? null, notas: {}, contrastar: true };
  const w = /^w:(subir|bajar|sentarse|tropezar)$/.exec(id)?.[1] as Caso | undefined; if (w) return { fuente: ACCIONES[w].fuentes[0], notas: ACCIONES[w].notas };
  if (id === "w:caido") return { fuente: FUENTE_CAIDO, contrastar: true, notas: { "Rodilla y cadera": "Se dibuja la descripción clásica, con la pierna más alta. Un estudio con 10 pacientes (Wiszomirska y col., 2017) midió menos flexión de rodilla al pasar el pie: 40° contra 56°.", Ángulos: "Son una ilustración, no una medida. El paso tampoco se ve más lento, aunque en ese estudio lo era." } };
  if (id === "w:marcha") return { fuente: FUENTE_MARCHA, notas: { Cadera: "La animación extiende la cadera unos 22°. La tabla de ángulos dice 10°.", Balanceo: "La fuente no da los porcentajes que dividen el balanceo (75 y 87 %)." } };
  if (id.startsWith("g:")) return { fuente: ASIA, notas: id === "g:C5" ? { "Lo que se enseña": "El examen prueba C5 doblando el codo, no separando el brazo." } : {} };
  const m = id.startsWith("m:") && MUSCULOS.find((x) => x.nombre === id.slice(2)); if (!m) return { fuente: null, notas: {} };
  const n = m.nombre, fuente = m.region !== "tronco" ? F[m.region] : ABDOMEN.includes(n) ? F.abdomen : ESPALDA.includes(n) ? F.espalda : F.todos;
  return { fuente, notas: { ...(m.region === "pierna" || SIN_RAICES.includes(n) ? { Raíces: CALLA } : {}), ...NOTAS[n] } };
};
