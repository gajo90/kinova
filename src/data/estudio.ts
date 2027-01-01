// Raíces según las tablas de Texas Tech donde las dan; el resto, referencia general. PENDIENTE: verificar con Netter.
import { PIERNA } from "./pierna";
import { TRONCO } from "./tronco";
const BRAZO = [
 {
  "nombre": "Romboides mayor y menor",
  "nervio": "Dorsal de la escápula",
  "raices": "C5",
  "funcion": "Retrae y rota hacia abajo la escápula",
  "origen": "Apófisis espinosas C7-T5",
  "insercion": "Borde medial de la escápula",
  "ids": [
   "rhomboids"
  ]
 },
 {
  "nombre": "Serrato anterior",
  "nervio": "Torácico largo",
  "raices": "C5-C7",
  "funcion": "Protrae y rota hacia arriba la escápula",
  "origen": "Costillas superiores",
  "insercion": "Borde medial de la escápula (cara anterior)",
  "ids": [
   "serratus_anterior"
  ]
 },
 {
  "nombre": "Supraespinoso",
  "nervio": "Supraescapular",
  "raices": "C5-C6",
  "funcion": "Inicia la abducción del hombro",
  "origen": "Fosa supraespinosa",
  "insercion": "Tubérculo mayor del húmero",
  "ids": [
   "supraspinatus"
  ]
 },
 {
  "nombre": "Infraespinoso",
  "nervio": "Supraescapular",
  "raices": "C5-C6",
  "funcion": "Rotación externa",
  "origen": "Fosa infraespinosa",
  "insercion": "Tubérculo mayor del húmero",
  "ids": [
   "infraspinatus"
  ]
 },
 {
  "nombre": "Redondo menor",
  "nervio": "Axilar",
  "raices": "C5-C6",
  "funcion": "Rotación externa",
  "origen": "Borde lateral de la escápula",
  "insercion": "Tubérculo mayor del húmero",
  "ids": [
   "teres_minor"
  ]
 },
 {
  "nombre": "Subescapular",
  "nervio": "Subescapulares superior e inferior",
  "raices": "C5-C6",
  "funcion": "Rotación interna",
  "origen": "Fosa subescapular",
  "insercion": "Tubérculo menor del húmero",
  "ids": [
   "subscapularis"
  ]
 },
 {
  "nombre": "Redondo mayor",
  "nervio": "Subescapular inferior",
  "raices": "C5-C6",
  "funcion": "Aducción y rotación interna",
  "origen": "Ángulo inferior de la escápula",
  "insercion": "Surco intertubercular",
  "ids": [
   "teres_major"
  ]
 },
 {
  "nombre": "Deltoides",
  "nervio": "Axilar",
  "raices": "C5-C6",
  "funcion": "Abducción del hombro",
  "origen": "Clavícula, acromion y espina de la escápula",
  "insercion": "Tuberosidad deltoidea",
  "ids": [
   "deltoid_anterior",
   "deltoid_lateral",
   "deltoid_posterior"
  ]
 },
 {
  "nombre": "Pectoral mayor",
  "nervio": "Pectorales lateral y medial",
  "raices": "C5-T1",
  "funcion": "Aducción y rotación interna",
  "origen": "Clavícula, esternón y cartílagos costales",
  "insercion": "Surco intertubercular",
  "ids": [
   "pectoralis_major_clavicular",
   "pectoralis_major_sternocostal",
   "pectoralis_major_abdominal"
  ]
 },
 {
  "nombre": "Dorsal ancho",
  "nervio": "Toracodorsal",
  "raices": "C7-C8",
  "funcion": "Extensión, aducción y rotación interna",
  "origen": "Espinosas T7-L5, sacro y cresta ilíaca",
  "insercion": "Surco intertubercular",
  "ids": [
   "latissimus_dorsi"
  ]
 },
 {
  "nombre": "Bíceps braquial",
  "nervio": "Musculocutáneo",
  "raices": "C5-C6",
  "funcion": "Supinación y flexión del codo",
  "origen": "Tubérculo supraglenoideo y coracoides",
  "insercion": "Tuberosidad del radio",
  "ids": [
   "biceps_brachii_long",
   "biceps_brachii_short"
  ]
 },
 {
  "nombre": "Braquial",
  "nervio": "Musculocutáneo",
  "raices": "C5-C6",
  "funcion": "Flexión del codo",
  "origen": "Mitad distal del húmero",
  "insercion": "Coronoides y tuberosidad del cúbito",
  "ids": [
   "brachialis"
  ]
 },
 {
  "nombre": "Coracobraquial",
  "nervio": "Musculocutáneo",
  "raices": "C5-C6",
  "funcion": "Flexión y aducción del hombro",
  "origen": "Coracoides",
  "insercion": "Cara medial del húmero",
  "ids": [
   "coracobrachialis"
  ]
 },
 {
  "nombre": "Tríceps braquial",
  "nervio": "Radial",
  "raices": "C6-C8",
  "funcion": "Extensión del codo",
  "origen": "Tubérculo infraglenoideo y húmero posterior",
  "insercion": "Olécranon",
  "ids": [
   "triceps_long",
   "triceps_lateral",
   "triceps_medial"
  ]
 },
 {
  "nombre": "Braquiorradial",
  "nervio": "Radial",
  "raices": "C5-C6",
  "funcion": "Flexión del codo en posición neutra",
  "origen": "Cresta supracondílea lateral",
  "insercion": "Estiloides del radio",
  "ids": [
   "brachioradialis"
  ]
 },
 {
  "nombre": "Extensor radial largo del carpo",
  "nervio": "Radial",
  "raices": "C6-C7",
  "funcion": "Extensión y desviación radial de la muñeca",
  "origen": "Cresta supracondílea lateral",
  "insercion": "Base del 2.º metacarpiano",
  "ids": [
   "extensor_carpi_radialis_longus"
  ]
 },
 {
  "nombre": "Extensor de los dedos",
  "nervio": "Interóseo posterior",
  "raices": "C7-C8",
  "funcion": "Extensión de los dedos",
  "origen": "Epicóndilo lateral",
  "insercion": "Expansiones extensoras de los dedos 2 a 5",
  "ids": [
   "extensor_digitorum"
  ]
 },
 {
  "nombre": "Pronador redondo",
  "nervio": "Mediano",
  "raices": "C6-C7",
  "funcion": "Pronación del antebrazo",
  "origen": "Epicóndilo medial y coronoides",
  "insercion": "Cara lateral del radio",
  "ids": [
   "pronator_teres"
  ]
 },
 {
  "nombre": "Flexor radial del carpo",
  "nervio": "Mediano",
  "raices": "C6-C7",
  "funcion": "Flexión y desviación radial de la muñeca",
  "origen": "Epicóndilo medial",
  "insercion": "Bases del 2.º y 3.er metacarpianos",
  "ids": [
   "flexor_carpi_radialis"
  ]
 },
 {
  "nombre": "Flexor cubital del carpo",
  "nervio": "Cubital",
  "raices": "C7-T1",
  "funcion": "Flexión y desviación cubital de la muñeca",
  "origen": "Epicóndilo medial y olécranon",
  "insercion": "Pisiforme, ganchoso y 5.º metacarpiano",
  "ids": [
   "flexor_carpi_ulnaris"
  ]
 },
 {
  "nombre": "Flexor profundo de los dedos",
  "nervio": "Mediano (interóseo anterior) y cubital",
  "raices": "C8-T1",
  "funcion": "Flexión de las falanges distales",
  "origen": "Cúbito y membrana interósea",
  "insercion": "Falanges distales 2 a 5",
  "ids": [
   "flexor_digitorum_profundus"
  ]
 },
 {
  "nombre": "Abductor corto del pulgar",
  "nervio": "Mediano",
  "raices": "C8-T1",
  "funcion": "Abducción del pulgar",
  "origen": "Retináculo flexor, escafoides y trapecio",
  "insercion": "Falange proximal del pulgar",
  "ids": [
   "thenar_muscles"
  ]
 },
 {
  "nombre": "Interóseos dorsales",
  "nervio": "Cubital",
  "raices": "C8-T1",
  "funcion": "Abducción de los dedos",
  "origen": "Metacarpianos adyacentes",
  "insercion": "Falanges proximales y expansiones extensoras",
  "ids": [
   "interossei_hand"
  ]
 }
];
export type Region = "brazo" | "tronco" | "pierna";
export type Musculo = { nombre: string; nervio: string; raices: string; funcion: string; origen: string; insercion: string; region: Region };
export const MUSCULOS: Musculo[] = [...BRAZO.map(({ ids: _, ...m }) => ({ ...m, region: "brazo" as const })), ...TRONCO, ...PIERNA];
export const CASOS: [string, string, string[], string][] = [
["Debilidad para extender el codo y reflejo tricipital disminuido. Dolor que llega al dedo medio. ¿Qué raíz sospechas?","C7",["C5","C6","C8"],"C7 se asocia a extensión del codo, reflejo tricipital y sensibilidad del dedo medio."],
["Debilidad de abducción del hombro y parestesias en la cara lateral del brazo. ¿Qué raíz sospechas?","C5",["C7","C8","T1"],"C5: abducción del hombro y cara lateral del brazo."],
["Debilidad de extensión de muñeca, reflejo braquiorradial disminuido y parestesias en el pulgar. ¿Raíz?","C6",["C5","C7","C8"],"C6: extensores de muñeca, reflejo braquiorradial y pulgar."],
["Dificultad para flexionar las falanges distales y parestesias en el meñique. ¿Raíz?","C8",["C6","C7","C5"],"C8: flexores de los dedos y borde cubital de la mano."],
["Escápula alada al empujar contra la pared. ¿Qué nervio sospechas?","Torácico largo",["Axilar","Supraescapular","Toracodorsal"],"Inerva el serrato anterior. La parálisis del trapecio o los romboides también puede causar escápula alada."],
["Tras una luxación anterior de hombro hay debilidad de abducción y anestesia sobre el deltoides. ¿Nervio?","Axilar",["Radial","Musculocutáneo","Supraescapular"],"El nervio axilar rodea el cuello quirúrgico del húmero."],
["Muñeca caída con extensión del codo conservada tras fractura de la diáfisis humeral. ¿Nervio?","Radial",["Mediano","Cubital","Axilar"],"En el surco radial, las ramas al tríceps suelen salir antes de la lesión."],
["Pie caído y debilidad para levantar el dedo gordo. La inversión del pie también está débil. ¿Qué sospechas?","Raíz L5",["Nervio peroneo común","Raíz S1","Nervio femoral"],"La inversión depende del tibial posterior (nervio tibial, L5). Si también falla, orienta a la raíz y no al peroneo común."],
["Pie caído tras pasar horas con las piernas cruzadas. La inversión está conservada. ¿Qué sospechas?","Nervio peroneo común",["Raíz L5","Nervio tibial","Nervio obturador"],"Se comprime en la cabeza del peroné. La inversión conservada orienta al nervio."],
["Debilidad para ponerse de puntillas y reflejo aquíleo disminuido. ¿Qué raíz sospechas?","S1",["L3","L4","L5"],"S1: flexión plantar y reflejo aquíleo."],
["Al apoyar una sola pierna, la pelvis cae hacia el lado contrario. ¿Nervio?","Glúteo superior",["Femoral","Obturador","Tibial"],"Inerva el glúteo medio y el menor: signo de Trendelenburg."]];
const n = (s: string) => +s.slice(1) + ({ C: 0, T: 8, L: 20, S: 25 } as Record<string, number>)[s[0]];
export const tiene = (r: string, x: string) => { const [a, b = a] = r.split("-"); return n(x) >= n(a) && n(x) <= n(b); };
