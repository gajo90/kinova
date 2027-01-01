import type { Musculo } from "./estudio";
// Espalda y cuello: tablas de Loyola (Stritch) y StatPearls. Abdomen: Loyola y UAMS. PENDIENTE de revisión clínica.
const m = (nombre: string, nervio: string, raices: string, funcion: string, origen: string, insercion: string): Musculo => ({ nombre, nervio, raices, funcion, origen, insercion, region: "tronco" });
export const TRONCO: Musculo[] = [
  m("Esternocleidomastoideo", "Accesorio (XI par)", "XI par", "Gira la cara al lado contrario e inclina la cabeza a su mismo lado", "Manubrio del esternón y parte medial de la clavícula", "Apófisis mastoides y línea nucal superior"),
  m("Escaleno anterior", "Ramos ventrales cervicales", "C3-C8", "Inclina el cuello y eleva la primera costilla", "Apófisis transversas C3-C6", "Primera costilla (tubérculo del escaleno)"),
  m("Escaleno medio", "Ramos ventrales cervicales", "C3-C8", "Inclina el cuello y eleva la primera costilla", "Apófisis transversas C2-C7", "Primera costilla, detrás de la arteria subclavia"),
  m("Escaleno posterior", "Ramos ventrales cervicales", "C3-C8", "Inclina el cuello y eleva la segunda costilla", "Apófisis transversas de las últimas cervicales", "Segunda costilla"),
  m("Elevador de la escápula", "Dorsal de la escápula y ramos C3-C4", "C3-C5", "Eleva la escápula y la rota hacia abajo", "Apófisis transversas C1-C4", "Borde medial de la escápula, del ángulo superior a la espina"),
  m("Esplenio de la cabeza", "Ramos dorsales cervicales medios", "Cervicales", "Extiende la cabeza; de un lado, la gira y la inclina a ese lado", "Ligamento nucal y apófisis espinosas C7-T3", "Apófisis mastoides y línea nucal superior"),
  m("Esplenio del cuello", "Ramos dorsales cervicales bajos", "Cervicales", "Extiende el cuello; de un lado, lo gira y lo inclina a ese lado", "Apófisis espinosas T3-T6", "Apófisis transversas C1-C3"),
  m("Trapecio superior", "Accesorio (XI par)", "XI par", "Eleva la escápula y la rota hacia arriba", "Línea nucal superior, protuberancia occipital externa y ligamento nucal", "Tercio lateral de la clavícula"),
  m("Trapecio medio", "Accesorio (XI par)", "XI par", "Retrae la escápula", "Apófisis espinosas de C7 y primeras torácicas", "Acromion y espina de la escápula"),
  m("Trapecio inferior", "Accesorio (XI par)", "XI par", "Desciende la escápula y la rota hacia arriba", "Apófisis espinosas torácicas, hasta T12", "Espina de la escápula"),
  m("Iliocostal lumbar", "Ramos dorsales de la región", "Dorsales", "Extiende la columna y la inclina a su lado", "Sacro y cresta ilíaca", "Ángulos de las costillas inferiores"),
  m("Longísimo torácico", "Ramos dorsales de la región", "Dorsales", "Extiende la columna y la inclina a su lado", "Sacro, cresta ilíaca y apófisis espinosas lumbares", "Costillas y apófisis transversas torácicas"),
  m("Cuadrado lumbar", "Ramos ventrales T12-L4", "T12-L4", "Inclina el tronco a su lado y fija la costilla 12", "Cresta ilíaca y ligamento iliolumbar", "Costilla 12 y apófisis transversas L1-L4"),
  m("Recto del abdomen", "Intercostales inferiores y subcostal", "T7-T12", "Flexiona el tronco", "Cresta y sínfisis del pubis", "Cartílagos de las costillas 5-7 y apófisis xifoides"),
  m("Oblicuo externo del abdomen", "Intercostales inferiores y subcostal", "T7-T12", "Flexiona e inclina el tronco; de un lado, lo gira al contrario", "Ocho costillas inferiores", "Línea alba, pubis y cresta ilíaca"),
];
