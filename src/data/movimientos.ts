// Movimientos que el modelo puede reproducir. Agonistas: PENDIENTE de revisión clínica.
export const MOVIMIENTOS = [
  { id: "codo", nombre: "Flexión de codo", region: "brazo", max: 135, musculos: ["Bíceps braquial", "Braquial", "Braquiorradial"] },
  { id: "abduccion", nombre: "Abducción de hombro", region: "brazo", max: 120, musculos: ["Supraespinoso", "Deltoides", "Serrato anterior"] },
  { id: "flexion", nombre: "Flexión de hombro", region: "brazo", max: 120, musculos: ["Deltoides", "Pectoral mayor", "Coracobraquial"] },
  { id: "muneca", nombre: "Extensión de muñeca", region: "brazo", max: 60, musculos: ["Extensor radial largo del carpo", "Extensor de los dedos"] },
  { id: "rotacion", nombre: "Girar el brazo hacia afuera", region: "brazo", max: 40, musculos: ["Infraespinoso", "Redondo menor"] },
  { id: "retraer", nombre: "Juntar las paletas", region: "tronco", max: 100, musculos: ["Trapecio medio", "Romboides mayor y menor"] },
  { id: "encoger", nombre: "Encoger los hombros", region: "tronco", max: 100, musculos: ["Trapecio superior", "Elevador de la escápula"] },
  { id: "cuello", nombre: "Girar la cabeza", region: "tronco", max: 60, musculos: ["Esternocleidomastoideo", "Esplenio de la cabeza", "Esplenio del cuello"] },
  { id: "inclinar", nombre: "Inclinar la cabeza", region: "tronco", max: 35, musculos: ["Escaleno anterior", "Escaleno medio", "Escaleno posterior", "Esternocleidomastoideo"] },
  { id: "tronco", nombre: "Doblar el tronco", region: "tronco", max: 40, musculos: ["Recto del abdomen", "Oblicuo externo del abdomen"] },
  { id: "cadera", nombre: "Levantar el muslo", region: "pierna", max: 80, musculos: ["Psoas ilíaco", "Sartorio"] },
  { id: "separar", nombre: "Separar la pierna", region: "pierna", max: 35, musculos: ["Glúteo medio y menor"] },
  { id: "extender", nombre: "Llevar la pierna atrás", region: "pierna", max: 15, musculos: ["Glúteo mayor", "Semitendinoso y semimembranoso", "Bíceps femoral"] },
  { id: "sentado", nombre: "Estirar la rodilla", region: "pierna", max: 85, musculos: ["Cuádriceps"] },
  { id: "rodilla", nombre: "Flexión de rodilla", region: "pierna", max: 110, musculos: ["Bíceps femoral", "Semitendinoso y semimembranoso", "Gastrocnemio"] },
  { id: "dorsi", nombre: "Levantar el pie", region: "pierna", max: 20, musculos: ["Tibial anterior", "Extensor largo del dedo gordo", "Extensor largo de los dedos del pie"] },
  { id: "tobillo", nombre: "Ponerse de puntillas", region: "pierna", max: 45, musculos: ["Gastrocnemio", "Sóleo", "Tibial posterior"] },
] as const;
export type Movimiento = (typeof MOVIMIENTOS)[number];
