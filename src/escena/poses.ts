/** Postura del cuerpo 3D. Ángulos en grados; `sube` y `atras` en metros. Todo lo que no se nombra queda en reposo. */
export type Pose = { abd?: number; flex?: number; rot?: number; codo?: number; muneca?: number; sube?: number; atras?: number; cadera?: number; separa?: number; rodilla?: number; tobillo?: number; /** dedos de la mano: cerrar, separar; dedo gordo del pie: levantar. De 0 a 1 */ dedos?: number; /** 1: índice y medio no se doblan */ bendicion?: number; /** pulgar: separarlo de la palma, de 0 a 1 */ pulgar?: number; abanico?: number; gordo?: number; /** giro del antebrazo: palma hacia atrás */ prona?: number; /** tronco hacia su derecha */ lado?: number; /** planta del pie hacia afuera */ evierte?: number; /** cuerpo sobre su propio eje */ rueda?: number; /** rodillas hacia adentro, en metros */ valgo?: number; tronco?: number; gira?: number; inclina?: number; baja?: number; fondo?: number; /** solo la pierna derecha */ uno?: boolean; /** las dos piernas dobladas y la derecha se abre con los pies juntos */ abre?: boolean; /** cuerpo entero: inclinación, giro de lado y posición */ raiz?: [number, number, number, number] };
const sen = (g: number) => Math.sin((g * Math.PI) / 180), cos = (g: number) => Math.cos((g * Math.PI) / 180), MUSLO = 0.42, PIERNA = 0.36;
const GRADOS = 180 / Math.PI;
/** Boca arriba con los pies apoyados. `alza`: cuánto sube la pelvis, con los hombros y los pies quietos. */
function bocaArriba(alza: number): Pose {
  const T = 0.54, hx = T * cos(alza), hy = T * sen(alza), fx = 1.0 - hx, fy = -0.035 - hy, d = Math.hypot(fx, fy), muslo = Math.atan2(fy, fx) + Math.acos((MUSLO ** 2 + d * d - PIERNA ** 2) / (2 * MUSLO * d)), rodilla = 180 - Math.acos((MUSLO ** 2 + PIERNA ** 2 - d * d) / (2 * MUSLO * PIERNA)) * GRADOS, cadera = muslo * GRADOS - alza;
  return { flex: -alza, cadera, rodilla, tobillo: muslo * GRADOS - rodilla + 90, raiz: tumbar(-90 - alza, 1.4, -0.62) };
}
/** Lleva el punto de la espalda a la altura `y0` del cuerpo hasta el suelo, en `z`. */
const tumbar = (a: number, y0: number, z: number): [number, number, number, number] => [a, 0, 0.32 - (cos(a) * y0 + sen(a) * 0.08), z - (sen(a) * y0 - cos(a) * 0.08)];
export const POSES: Record<string, (g: number) => Pose> = {
  codo: (g) => ({ codo: g }), abduccion: (g) => ({ abd: g }), flexion: (g) => ({ flex: g }), muneca: (g) => ({ muneca: g }), rodilla: (g) => ({ rodilla: g }), tobillo: (g) => ({ tobillo: g }), dorsi: (g) => ({ tobillo: -g }),
  rotacion: (g) => ({ codo: 90, rot: g }), encoger: (g) => ({ sube: (g / 100) * 0.032 }), retraer: (g) => ({ atras: (g / 100) * 0.026 }),
  cadera: (g) => ({ cadera: g, rodilla: g, uno: true }), separar: (g) => ({ separa: g, uno: true }), extender: (g) => ({ cadera: -g, uno: true }), rodillaPie: (g) => ({ rodilla: g, uno: true }),
  sentado: (g) => ({ cadera: 85, rodilla: 85 - g, uno: true }), cuello: (g) => ({ gira: g }), inclinar: (g) => ({ inclina: g }), tronco: (g) => ({ tronco: g }),
  puno: (g) => ({ dedos: g / 100 }), bendicion: (g) => ({ dedos: g / 100, bendicion: 1 }), pulgar: (g) => ({ pulgar: g / 100 }), abanico: (g) => ({ abanico: g / 100 }), gordo: (g) => ({ gordo: g / 100 }),
  // de puntillas: la punta queda en el suelo y sube el cuerpo
  puntillas: (g) => ({ tobillo: g, baja: 0.07 - 0.07 * cos(g) - 0.12 * sen(g) }),
  codoExt: (g) => ({ codo: 125 - g }), rotInt: (g) => ({ codo: 90, rot: -g }), brazoAtras: (g) => ({ flex: -g }), flexMuneca: (g) => ({ muneca: -g }), pronar: (g) => ({ codo: 70, prona: -g }), bajar: (g) => ({ sube: 0.014 - (g / 100) * 0.04 }),
  enderezar: (g) => ({ tronco: 45 - g }), ladoTronco: (g) => ({ lado: g }), juntar: (g) => ({ separa: 30 - g, uno: true }), evertir: (g) => ({ evierte: -g }), dedosPie: (g) => ({ gordo: -g / 100 }), pendulo: (g) => ({ tronco: 42, flex: 42 + g, rodilla: 8, cadera: 4 }),
  puente: (g) => bocaArriba(g), abdominal: (g) => ({ ...bocaArriba(0), tronco: g, flex: g * 1.2 }), cuadriceps: (g) => ({ rodilla: 14 - g, cadera: (14 - g) * 0.5, raiz: tumbar(-90, 1.4, -0.72) }),
  almeja: (g) => ({ cadera: 45, rodilla: 85, separa: g, abre: true, raiz: [0, -90, 0.3, 0] }),
  pared: (g) => ({ flex: 80, codo: g }), flexores: (g) => ({ flex: 75, muneca: g }), zancada: (g) => ({ cadera: -18, tobillo: -g, uno: true }),
  // sentarse: los pies quedan fijos y baja el cuerpo
  silla: (g) => { const c = g * 0.9, t = g * 0.1; return { cadera: c, rodilla: g, tobillo: -t, tronco: g * 0.32, flex: g * 0.45, baja: MUSLO * (1 - cos(c)) + PIERNA * (1 - cos(t)), fondo: MUSLO * sen(c) - PIERNA * sen(t) }; },
};

/** El error típico de cada ejercicio: el gesto correcto más lo que se hace mal. `k` va de 0 a 1 en la repetición. */
const MAL: Record<string, [base: string, de: number, a: number, error: (k: number, g: number) => Pose]> = {
  pendulo: ["pendulo", -18, 18, (k) => ({ flex: 42 + k * 62, sube: 0.024 })], escapula: ["retraer", 0, 100, (k) => ({ atras: 0.006 * k, sube: 0.034 * k })], pared: ["pared", 5, 95, (k) => ({ tronco: 30, flex: 104, sube: 0.02 * k })],
  rotext: ["rotacion", -35, 30, (k) => ({ abd: 14 + 30 * k })], curl: ["codo", 5, 125, (k) => ({ flex: 42 * k, tronco: -13 * k })], codoext: ["codo", 90, 5, (k) => ({ sube: 0.034 * k })], munext: ["muneca", -25, 50, (k) => ({ codo: 38 * k, muneca: -25 + 30 * k })],
  estflex: ["flexores", 0, 60, () => ({ codo: 52 })], abrir: ["abanico", 0, 100, (k) => ({ abanico: 0.35 * k, dedos: 0.42 * k })], encoger: ["encoger", 0, 100, (k) => ({ sube: 0.006 * k, inclina: 26 * k })], girocuello: ["cuello", 0, 60, (k) => ({ gira: 38 * k, sube: 0.034 * k })], inclcuello: ["inclinar", 0, 35, (k) => ({ inclina: 24 * k, sube: 0.034 * k })],
  abdomen: ["abdominal", 0, 32, (k) => ({ tronco: 62 * k, flex: 74 * k })], silla: ["silla", 0, 90, (k) => ({ valgo: 0.042 * k })], rodext: ["sentado", 0, 80, (k) => ({ tronco: -24 * k })], marcha: ["cadera", 0, 75, (k) => ({ tronco: -20 * k })], lateral: ["separar", 0, 30, (k) => ({ lado: -24 * k })], atras: ["extender", 0, 15, (k, g) => ({ cadera: -g - 6 * k, tronco: 28 * k })],
  isquios: ["rodillaPie", 0, 90, (k) => ({ cadera: 48 * k })], cuadset: ["cuadriceps", 0, 14, (k) => ({ rodilla: 14 - 14 * k, cadera: 7 + 26 * k, uno: true })], puente: ["puente", 0, 22, (k) => bocaArriba(8 * k)], almeja: ["almeja", 0, 50, (k) => ({ rueda: -32 * k })], dorsi: ["dorsi", 0, 18, (k) => ({ tobillo: 4, cadera: 26 * k, rodilla: 34 * k, uno: true })],
  puntas: ["puntillas", 0, 40, (k) => ({ baja: 0, tobillo: 3 * k, rodilla: 34 * k, cadera: 17 * k })], pantor: ["zancada", 0, 15, (k) => ({ rodilla: 24 * k, tobillo: 0, cadera: -18 + 20 * k })],
};
for (const [id, [b, de, a, x]] of Object.entries(MAL)) POSES[`mal:${id}`] = (g) => { const k = Math.min(1, Math.max(0, (g - de) / (a - de))); return { ...POSES[b](g), ...x(k, g) }; };
