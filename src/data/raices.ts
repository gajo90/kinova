// Puntos sensitivos clave y grados de fuerza: examen ISNCSCI/ASIA. Las funciones son un resumen propio, PENDIENTE de revisión.
import type { Vista } from "../escena/visor";
export const ASIA = { nombre: "Examen ISNCSCI, Physiopedia", url: "https://www.physio-pedia.com/Assessment_Steps_of_the_American_Spinal_Injury_Association_(ASIA)_Examination" };
/** Gesto que enseña lo que mueve la raíz: postura, desde, hasta, cámara y giro. */
export const GESTO: Record<string, { texto: string; pose: string; de: number; a: number; vista: Vista; giro: number }> = {
  C5: { texto: "Separa los brazos del cuerpo", pose: "abduccion", de: 0, a: 80, vista: "torso", giro: 0.35 }, C6: { texto: "Levanta la muñeca", pose: "muneca", de: 0, a: 55, vista: "mano", giro: 0.9 },
  C7: { texto: "Estira el codo", pose: "codo", de: 110, a: 8, vista: "torso", giro: 0.95 }, C8: { texto: "Cierra la mano", pose: "puno", de: 0, a: 100, vista: "mano", giro: 0.55 }, T1: { texto: "Separa los dedos", pose: "abanico", de: 0, a: 100, vista: "mano", giro: 0.1 },
  L2: { texto: "Levanta el muslo", pose: "cadera", de: 0, a: 75, vista: "cadera", giro: 1 }, L3: { texto: "Estira la rodilla", pose: "sentado", de: 0, a: 85, vista: "pierna", giro: 1.2 }, L4: { texto: "Levanta el pie", pose: "dorsi", de: 0, a: 20, vista: "pie", giro: 1.2 },
  L5: { texto: "Levanta el dedo gordo", pose: "gordo", de: 0, a: 100, vista: "pie", giro: 0.8 }, S1: { texto: "Se pone de puntillas", pose: "tobillo", de: 0, a: 40, vista: "pie", giro: 1.3 },
};
/** Grados de fuerza, de normal a parálisis. `amplitud` y `ritmo` son solo para la animación. */
export const FUERZAS = [
  { g: 5, n: "Normal", t: "Movimiento completo contra gravedad y toda la resistencia.", amplitud: 1, ritmo: 1, vientre: 1 }, { g: 4, n: "Algo débil", t: "Completo contra gravedad, pero solo vence una resistencia moderada.", amplitud: 1, ritmo: 0.75, vientre: 0.8 },
  { g: 3, n: "Vence la gravedad", t: "Completo contra gravedad, sin resistencia añadida.", amplitud: 1, ritmo: 0.5, vientre: 0.6 }, { g: 2, n: "Solo sin gravedad", t: "Completo únicamente si se quita la gravedad. De pie apenas se mueve.", amplitud: 0.22, ritmo: 0.5, vientre: 0.4 },
  { g: 1, n: "Solo un temblor", t: "El músculo se contrae, pero no mueve la articulación.", amplitud: 0, ritmo: 0.9, vientre: 0.35 }, { g: 0, n: "Sin contracción", t: "Parálisis total: la orden no llega.", amplitud: 0, ritmo: 1, vientre: 0 },
] as const;
/** Raíces sin músculo clave en brazos o piernas. `p`: punto de la piel (x, y, de frente o por detrás); `banda`: altura de la franja del tronco. */
export type Punto = { id: string; siente: string; hace: string; p?: [number, number, "f" | "d"]; banda?: number };
const IC = "Músculos intercostales de su nivel, que ayudan a respirar", AB = "Intercostales bajos y pared del abdomen";
export const PUNTOS: Punto[] = [
  { id: "C1", siente: "No tiene punto de prueba en la piel", hace: "Músculos cortos bajo el cráneo" }, { id: "C2", siente: "Detrás de la cabeza, junto a la protuberancia occipital", hace: "Músculos profundos del cuello", p: [-0.03, 1.592, "d"] },
  { id: "C3", siente: "Fosa encima de la clavícula", hace: "Cuello y parte del diafragma (C3 a C5)", p: [-0.065, 1.437, "f"] }, { id: "C4", siente: "Sobre la articulación del hombro con la clavícula", hace: "Diafragma, junto con C3 y C5", p: [-0.15, 1.425, "f"] },
  { id: "T2", siente: "Vértice de la axila", hace: IC, p: [-0.155, 1.315, "f"], banda: 1.335 }, { id: "T3", siente: "Tercer espacio entre costillas", hace: IC, p: [-0.085, 1.312, "f"], banda: 1.311 }, { id: "T4", siente: "Cuarto espacio, a la altura del pezón", hace: IC, p: [-0.085, 1.285, "f"], banda: 1.285 },
  { id: "T5", siente: "Quinto espacio entre costillas", hace: IC, p: [-0.085, 1.26, "f"], banda: 1.26 }, { id: "T6", siente: "Sexto espacio, a la altura de la punta del esternón", hace: IC, p: [-0.085, 1.235, "f"], banda: 1.235 }, { id: "T7", siente: "Séptimo espacio entre costillas", hace: AB, p: [-0.085, 1.182, "f"], banda: 1.182 },
  { id: "T8", siente: "Octavo espacio entre costillas", hace: AB, p: [-0.085, 1.13, "f"], banda: 1.13 }, { id: "T9", siente: "Noveno espacio entre costillas", hace: AB, p: [-0.085, 1.077, "f"], banda: 1.077 }, { id: "T10", siente: "A la altura del ombligo", hace: AB, p: [-0.085, 1.024, "f"], banda: 1.024 },
  { id: "T11", siente: "Entre el ombligo y la ingle", hace: AB, p: [-0.085, 0.985, "f"], banda: 0.985 }, { id: "T12", siente: "Mitad del ligamento inguinal", hace: AB, p: [-0.08, 0.93, "f"], banda: 0.945 }, { id: "L1", siente: "Entre la ingle y la parte alta del muslo", hace: "Parte baja de la pared del abdomen", p: [-0.085, 0.82, "f"] },
  { id: "S2", siente: "Centro del hueco detrás de la rodilla", hace: "Esfínteres y suelo pélvico (S2 a S4)", p: [-0.085, 0.475, "d"] }, { id: "S3", siente: "Pliegue bajo el glúteo", hace: "Esfínteres y suelo pélvico (S2 a S4)", p: [-0.07, 0.8, "d"] }, { id: "S4", siente: "Alrededor del ano, junto con S5", hace: "Esfínteres y suelo pélvico (S2 a S4)", p: [0, 0.855, "d"] },
  { id: "S5", siente: "Alrededor del ano, junto con S4", hace: "Suelo pélvico, en pequeña parte", p: [0, 0.855, "d"] }, { id: "Co", siente: "Piel sobre el cóccix", hace: "Sin músculo que se examine", p: [0, 0.885, "d"] },
];
