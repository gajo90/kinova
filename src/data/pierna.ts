import type { Musculo } from "./estudio";
// Nervio, origen, inserción y acción según las tablas de Texas Tech. Esa tabla no da raíces para la pierna:
// las raíces son referencia general. PENDIENTE: verificar con Netter.
const m = (nombre: string, nervio: string, raices: string, funcion: string, origen: string, insercion: string): Musculo => ({ nombre, nervio, raices, funcion, origen, insercion, region: "pierna" });
export const PIERNA: Musculo[] = [
  m("Psoas ilíaco", "Femoral y ramos lumbares", "L1-L3", "Flexión de la cadera", "Vértebras lumbares y fosa ilíaca", "Trocánter menor del fémur"),
  m("Cuádriceps", "Femoral", "L2-L4", "Extensión de la rodilla", "Espina ilíaca anteroinferior y fémur", "Rótula y tuberosidad de la tibia"),
  m("Sartorio", "Femoral", "L2-L3", "Flexión, abducción y rotación externa de la cadera; flexión de la rodilla", "Espina ilíaca anterosuperior", "Cara medial de la tibia (pata de ganso)"),
  m("Aductores", "Obturador (aductor mayor, también tibial)", "L2-L4", "Aducción de la cadera", "Pubis e isquion", "Línea áspera del fémur"),
  m("Grácil", "Obturador", "L2-L3", "Aducción de la cadera y flexión de la rodilla", "Sínfisis y rama inferior del pubis", "Cara medial de la tibia (pata de ganso)"),
  m("Glúteo mayor", "Glúteo inferior", "L5-S2", "Extensión y rotación externa de la cadera", "Ilion, sacro, cóccix y ligamento sacrotuberoso", "Tracto iliotibial y tuberosidad glútea"),
  m("Glúteo medio y menor", "Glúteo superior", "L4-S1", "Abducción y rotación interna de la cadera", "Cara externa del ilion", "Trocánter mayor"),
  m("Bíceps femoral", "Tibial (cabeza larga) y peroneo común (corta)", "L5-S2", "Flexión de la rodilla y extensión de la cadera", "Tuberosidad isquiática y línea áspera", "Cabeza del peroné"),
  m("Semitendinoso y semimembranoso", "Tibial", "L5-S2", "Flexión de la rodilla y extensión de la cadera", "Tuberosidad isquiática", "Cara y cóndilo mediales de la tibia"),
  m("Tibial anterior", "Peroneo profundo", "L4-L5", "Dorsiflexión e inversión del pie", "Cóndilo lateral y cara lateral de la tibia", "Cuneiforme medial y primer metatarsiano"),
  m("Extensor largo del dedo gordo", "Peroneo profundo", "L5", "Extensión del dedo gordo", "Peroné y membrana interósea", "Falange distal del dedo gordo"),
  m("Extensor largo de los dedos del pie", "Peroneo profundo", "L5-S1", "Extensión de los dedos 2 a 5 del pie", "Cóndilo lateral de la tibia y peroné", "Dorso de los dedos 2 a 5"),
  m("Peroneos largo y corto", "Peroneo superficial", "L5-S1", "Eversión y flexión plantar del pie", "Cara lateral del peroné", "Primer metatarsiano y cuneiforme medial; quinto metatarsiano"),
  m("Gastrocnemio", "Tibial", "S1-S2", "Flexión plantar del pie y flexión de la rodilla", "Cóndilos del fémur", "Calcáneo por el tendón de Aquiles"),
  m("Sóleo", "Tibial", "S1-S2", "Flexión plantar del pie", "Peroné y línea del sóleo en la tibia", "Calcáneo por el tendón de Aquiles"),
  m("Tibial posterior", "Tibial", "L4-L5", "Inversión y flexión plantar del pie", "Membrana interósea, tibia y peroné", "Navicular, cuneiforme medial y metatarsianos 2 a 4"),
  m("Flexor largo de los dedos del pie", "Tibial", "S2-S3", "Flexión de los dedos 2 a 5 del pie", "Cara posterior de la tibia", "Falanges distales de los dedos 2 a 5"),
];
