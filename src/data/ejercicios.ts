import catalogo from "./catalogo.json";
import type { Region } from "./estudio";
// Propuesta de ejercicios generales. NINGUNO se muestra al paciente hasta que la médica lo apruebe en la app.
// La dosis (series, repeticiones, frecuencia) la define la médica; aquí no hay valores por defecto.
export type Ejercicio = { id: string; nombre: string; tipo: "Movilidad" | "Fuerza" | "Estiramiento"; region: Region; musculos: string[]; pasos: string[]; equipo?: string; catalogo?: boolean; /** movimiento del cuerpo 3D: id, desde, hasta (grados) */ anim?: [string, number, number] };
const e = (id: string, nombre: string, tipo: Ejercicio["tipo"], region: Ejercicio["region"], musculos: string[], ...pasos: string[]): Ejercicio => ({ id, nombre, tipo, region, musculos, pasos });
export const EJERCICIOS: Ejercicio[] = [
  e("pendulo", "Péndulo de hombro", "Movilidad", "brazo", ["Supraespinoso", "Deltoides"], "Apoye la mano sana en una mesa e incline el tronco.", "Deje colgar el otro brazo, relajado.", "Balancee el cuerpo para que el brazo haga círculos pequeños."),
  e("escapula", "Juntar las paletas", "Fuerza", "tronco", ["Romboides mayor y menor", "Trapecio medio"], "Siéntese con la espalda recta y los brazos a los lados.", "Lleve los hombros hacia atrás, sin subirlos.", "Sostenga y relaje despacio."),
  e("pared", "Flexiones contra la pared", "Fuerza", "brazo", ["Serrato anterior", "Pectoral mayor", "Tríceps braquial"], "Apoye las manos en la pared a la altura del pecho.", "Doble los codos y acerque el pecho.", "Empuje hasta estirar los codos y separe un poco más la espalda."),
  e("rotext", "Rotación externa con banda", "Fuerza", "brazo", ["Infraespinoso", "Redondo menor"], "Pegue el codo al cuerpo, doblado en ángulo recto.", "Tome la banda y gire la mano hacia afuera.", "Vuelva despacio, sin despegar el codo."),
  e("curl", "Doblar el codo", "Fuerza", "brazo", ["Bíceps braquial", "Braquial"], "Siéntese con el brazo apoyado y la palma hacia arriba.", "Doble el codo hacia el hombro.", "Baje despacio."),
  e("codoext", "Estirar el codo", "Fuerza", "brazo", ["Tríceps braquial"], "Siéntese y apoye las manos en los reposabrazos.", "Empuje hacia abajo estirando los codos.", "Afloje despacio."),
  e("munext", "Levantar la muñeca", "Fuerza", "brazo", ["Extensor radial largo del carpo", "Extensor de los dedos"], "Apoye el antebrazo en la mesa con la mano por fuera del borde y la palma hacia abajo.", "Suba la mano.", "Baje despacio."),
  e("estflex", "Estirar los flexores del antebrazo", "Estiramiento", "brazo", ["Flexor radial del carpo", "Flexor profundo de los dedos"], "Estire el codo con la palma hacia arriba.", "Con la otra mano lleve los dedos hacia abajo, suave.", "Sostenga sin que duela."),
  e("abrir", "Separar los dedos", "Fuerza", "brazo", ["Interóseos dorsales"], "Apoye la mano abierta en la mesa.", "Separe los dedos todo lo que pueda.", "Vuelva a juntarlos."),
  e("oponer", "Pulgar a cada dedo", "Movilidad", "brazo", ["Abductor corto del pulgar"], "Abra la mano.", "Toque con el pulgar la punta de cada dedo.", "Abra la mano por completo entre un toque y otro."),
  e("encoger", "Encoger los hombros", "Fuerza", "tronco", ["Trapecio superior", "Elevador de la escápula"], "Siéntese con la espalda recta y los brazos sueltos.", "Suba los hombros hacia las orejas.", "Baje despacio."),
  e("girocuello", "Girar la cabeza", "Movilidad", "tronco", ["Esternocleidomastoideo", "Esplenio de la cabeza"], "Siéntese con la espalda recta.", "Gire la cabeza despacio hacia un lado, hasta donde llegue sin dolor.", "Vuelva al centro y repita hacia el otro lado. Pare si se marea."),
  e("inclcuello", "Estirar el lado del cuello", "Estiramiento", "tronco", ["Trapecio superior", "Escaleno medio"], "Siéntese y deje los hombros sueltos.", "Lleve la oreja hacia el hombro, sin subir el hombro.", "Sostenga suave y cambie de lado. Pare si se marea."),
  e("abdomen", "Abdominal corto", "Fuerza", "tronco", ["Recto del abdomen", "Oblicuo externo del abdomen"], "Acuéstese boca arriba con las rodillas dobladas.", "Suba la cabeza y los hombros apretando el abdomen, sin tirar del cuello.", "Baje despacio."),
  e("silla", "Sentarse y pararse", "Fuerza", "pierna", ["Cuádriceps", "Glúteo mayor"], "Siéntese al borde de una silla firme, con los pies apoyados.", "Incline el tronco hacia adelante y párese.", "Siéntese despacio, sin dejarse caer."),
  e("rodext", "Estirar la rodilla sentado", "Fuerza", "pierna", ["Cuádriceps"], "Siéntese con la espalda apoyada.", "Estire una rodilla hasta dejar la pierna recta.", "Baje despacio."),
  e("marcha", "Marcha en el sitio", "Movilidad", "pierna", ["Psoas ilíaco"], "Párese y sujétese de una silla firme.", "Levante una rodilla hacia adelante.", "Baje y cambie de pierna."),
  e("lateral", "Separar la pierna de pie", "Fuerza", "pierna", ["Glúteo medio y menor"], "Párese y sujétese de una silla firme.", "Lleve una pierna hacia el lado, sin inclinar el tronco.", "Vuelva despacio."),
  e("atras", "Llevar la pierna atrás", "Fuerza", "pierna", ["Glúteo mayor"], "Párese y sujétese de una silla firme.", "Lleve una pierna hacia atrás con la rodilla estirada.", "Vuelva despacio, sin arquear la espalda."),
  e("isquios", "Doblar la rodilla de pie", "Fuerza", "pierna", ["Bíceps femoral", "Semitendinoso y semimembranoso"], "Párese y sujétese de una silla firme.", "Doble una rodilla llevando el talón hacia el glúteo.", "Baje despacio."),
  e("cuadset", "Apretar el muslo", "Fuerza", "pierna", ["Cuádriceps"], "Acuéstese con la pierna estirada y una toalla enrollada bajo la rodilla.", "Empuje la rodilla hacia abajo apretando el muslo.", "Sostenga y relaje."),
  e("puente", "Puente", "Fuerza", "pierna", ["Glúteo mayor", "Semitendinoso y semimembranoso"], "Acuéstese boca arriba con las rodillas dobladas.", "Suba la cadera apretando los glúteos.", "Baje despacio."),
  e("almeja", "Almeja", "Fuerza", "pierna", ["Glúteo medio y menor"], "Acuéstese de lado con las rodillas dobladas.", "Separe la rodilla de arriba sin girar la cadera.", "Baje despacio."),
  e("dorsi", "Subir la punta del pie", "Fuerza", "pierna", ["Tibial anterior", "Extensor largo de los dedos del pie"], "Siéntese con los pies apoyados.", "Deje el talón en el suelo y suba la punta del pie.", "Baje despacio."),
  e("puntas", "Ponerse de puntillas", "Fuerza", "pierna", ["Gastrocnemio", "Sóleo"], "Párese y sujétese de una silla firme.", "Suba los talones.", "Baje despacio."),
  e("pantor", "Estirar la pantorrilla", "Estiramiento", "pierna", ["Gastrocnemio"], "Apoye las manos en la pared y lleve una pierna atrás.", "Deje el talón en el suelo y la rodilla estirada.", "Incline el cuerpo hacia la pared, sin dolor."),
];

const ANIM: Record<string, [string, number, number]> = { pendulo: ["pendulo", -18, 18], abrir: ["abanico", 0, 100], curl: ["codo", 5, 125], codoext: ["codo", 90, 5], munext: ["muneca", -25, 50], dorsi: ["dorsi", 0, 18], puntas: ["puntillas", 0, 40], escapula: ["retraer", 0, 100], pared: ["pared", 5, 95], rotext: ["rotacion", -35, 30], estflex: ["flexores", 0, 60], pantor: ["zancada", 0, 15], encoger: ["encoger", 0, 100], girocuello: ["cuello", 0, 60], inclcuello: ["inclinar", 0, 35], abdomen: ["abdominal", 0, 32], puente: ["puente", 0, 22], almeja: ["almeja", 0, 50], cuadset: ["cuadriceps", 0, 14], silla: ["silla", 0, 90], rodext: ["sentado", 0, 80], marcha: ["cadera", 0, 75], lateral: ["separar", 0, 30], atras: ["extender", 0, 15], isquios: ["rodillaPie", 0, 90] };
for (const x of EJERCICIOS) if (ANIM[x.id]) x.anim = ANIM[x.id];

// Catálogo abierto de MoveKit (CC BY 4.0), filtrado para casa y nivel inicial. También requiere aprobación.
const GRUPO: Record<string, [Ejercicio["region"], string[]]> = {
  Back: ["brazo", ["Dorsal ancho", "Romboides mayor y menor"]], Biceps: ["brazo", ["Bíceps braquial", "Braquial"]], Chest: ["brazo", ["Pectoral mayor"]], Forearms: ["brazo", ["Flexor radial del carpo", "Extensor de los dedos"]], Shoulders: ["brazo", ["Deltoides"]], Triceps: ["brazo", ["Tríceps braquial"]], Trapezius: ["tronco", ["Trapecio superior", "Trapecio medio"]], Neck: ["tronco", ["Esternocleidomastoideo"]],
  Adductors: ["pierna", ["Aductores", "Grácil"]], Calves: ["pierna", ["Gastrocnemio", "Sóleo"]], Glutes: ["pierna", ["Glúteo mayor", "Glúteo medio y menor"]], Hamstrings: ["pierna", ["Bíceps femoral", "Semitendinoso y semimembranoso"]], Quadriceps: ["pierna", ["Cuádriceps"]], Tibialis: ["pierna", ["Tibial anterior"]], Core: ["tronco", ["Recto del abdomen", "Oblicuo externo del abdomen"]], "Lower Back": ["tronco", ["Iliocostal lumbar", "Longísimo torácico"]],
};
export const CATALOGO: Ejercicio[] = catalogo.map((c) => ({ id: c.id, nombre: c.n, tipo: c.t as Ejercicio["tipo"], region: GRUPO[c.m[0]]?.[0] ?? "pierna", musculos: [...new Set(c.m.flatMap((m) => GRUPO[m]?.[1] ?? []))], pasos: c.r ? [c.r] : [], equipo: c.q.join(", "), catalogo: true }));
export const buscarEjercicio = (id: string) => EJERCICIOS.find((x) => x.id === id) ?? CATALOGO.find((x) => x.id === id);
