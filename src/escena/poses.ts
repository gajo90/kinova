import { ajustar, apoyar, donde, numeros, pierna } from "./esqueleto";
import { APOYO, BRAZOS, PARED } from "./apoyos";
import { DIARIO } from "./diario";
import { caminar } from "./marcha";
/** Postura del cuerpo 3D. Ángulos en grados; `sube` y `atras` en metros. Todo lo que no se nombra queda en reposo. */
export type Pose = { abd?: number; flex?: number; rot?: number; codo?: number; muneca?: number; sube?: number; atras?: number; cadera?: number; separa?: number; rodilla?: number; tobillo?: number; /** dedos de la mano: cerrar, separar; dedo gordo del pie: levantar. De 0 a 1 */ dedos?: number; /** 1: índice y medio no se doblan */ bendicion?: number; /** pulgar: separarlo de la palma, de 0 a 1 */ pulgar?: number; abanico?: number; gordo?: number; /** giro del antebrazo: palma hacia atrás */ prona?: number; /** tronco hacia su derecha */ lado?: number; /** planta del pie hacia afuera */ evierte?: number; /** cuerpo sobre su propio eje */ rueda?: number; /** brazo y pierna izquierdos, si hacen otra cosa */ izq?: { abd?: number; flex?: number; codo?: number }; izqP?: { cadera: number; rodilla: number; tobillo: number }; /** rodillas hacia adentro, en metros */ valgo?: number; tronco?: number; gira?: number; inclina?: number; baja?: number; fondo?: number; /** solo la pierna derecha */ uno?: boolean; /** las dos piernas dobladas y la derecha se abre con los pies juntos */ abre?: boolean; /** cuerpo entero: inclinación, giro de lado y posición */ raiz?: [number, number, number, number] };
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
  "anda:sano": (g) => caminar(g / 100), "anda:caido": (g) => caminar(g / 100, true), "anda:sano:b": (g) => caminar(g / 100, false, true), "anda:caido:b": (g) => caminar(g / 100, true, true), codo: (g) => ({ codo: g }), abduccion: (g) => ({ abd: g }), flexion: (g) => ({ flex: g }), muneca: (g) => ({ muneca: g }), rodilla: (g) => ({ rodilla: g }), tobillo: (g) => ({ tobillo: g }), dorsi: (g) => ({ tobillo: -g }),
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

// ---- ejercicios: el cuerpo se sienta, se acuesta o se apoya en los objetos de objetos.ts ----
/** Sentado, con el cuerpo a la altura de siempre: el suelo sube. */
const SENTADO: Pose = { cadera: 85, rodilla: 85 }, PIE_SENTADO = donde(numeros(SENTADO), "tobillo");
/** de pie, con la mano izquierda en el respaldo de una silla */
const conSilla = (p: Pose): Pose => apoyar(p, APOYO[1], APOYO[2], true);
/** las dos manos planas en la pared, con los dedos hacia arriba */
const aLaPared = (p: Pose, giro = p.tronco ?? 0): Pose => { const con = (f: number, c: number): Pose => ({ ...p, flex: f, codo: c, prona: -165, muneca: Math.min(85, 151 - c - f + giro), dedos: 0 }), [f, c] = ajustar([40, 70], (a, b) => { const q = donde(numeros(con(a, b)), "palma"); return [q[1] - PARED[1], q[2] - PARED[2]]; }, [-45, 130, 2, 140]); return con(f, c); };
/** puente: los hombros, la cabeza y los pies no se mueven; la espalda se dobla y sube la cadera */
const puente = (g: number): Pose => { const b = g * 0.5, c = cos(b), s = sen(b), y = 1 + 0.5 * c + 0.04 * s, z = -0.04 + 0.5 * s - 0.04 * c, A = -(90 + g), ca = cos(A), sa = sen(A), ry = 0.32 - (ca * y - sa * z), rz = -0.72 - (sa * y + ca * z), dy = TALON[1] - ry, dz = TALON[2] - rz, l = pierna(ca * dy + sa * dz, -sa * dy + ca * dz); return { ...l, tobillo: l.cadera + g - l.rodilla + 90, tronco: b, flex: -(g - b), raiz: [A, 0, ry, rz] }; };
const TALON = donde(numeros(bocaArriba(0)), "tobillo");
/** manos en la pared: el cuerpo entero se inclina desde los tobillos mientras se doblan los codos */
const enPared = (codo: number, mas: Pose = {}): Pose => { const con = (a: number, f: number): Pose => { const A = [0.0856, -0.0394], c = cos(a), s = sen(a), F = codo + f - a; return { ...mas, codo, flex: f, prona: -165, muneca: 90 - (F - 61), dedos: 0, tobillo: -a, raiz: [a, 0, A[0] - (c * A[0] - s * A[1]), A[1] - (s * A[0] + c * A[1])] }; }; const [a, f] = ajustar([12, 70], (x, y) => { const q = donde(numeros(con(x, y)), "palma"); return [q[1] - PARED[1], q[2] - PARED[2]]; }, [-5, 40, 10, 130]); return con(a, f); };
/** una pierna atrás y las manos en la pared. `k`: cuánto se adelanta el cuerpo; `talon`: el error, despegar el talón y doblar la rodilla */
const estirarPantorrilla = (k: number, talon = 0): Pose => { const dz = 0.26 + 0.14 * k, hy = Math.sqrt(0.772 ** 2 - dz ** 2) + 0.0856 - 0.05 * talon, baja = 0.862 - hy, atras = pierna(0.0856 + baja + 0.05 * talon, 0.01 * talon - 0.02 - dz), del = pierna(0.0856 + baja, -0.02 - dz + 0.52), x = -(0.14 * k); return aLaPared({ cadera: atras.cadera, rodilla: atras.rodilla, tobillo: atras.tobillo + 27 * talon, izqP: del, baja, fondo: x, tronco: 8 }); };
/** manos fijas en los reposabrazos: al estirar los codos sube el cuerpo */
const empujar = (codo: number): Pose => { const con = (f: number, h: number): Pose => ({ ...pierna(PIE_SENTADO[1] - h, PIE_SENTADO[2]), codo, flex: f, prona: -165, muneca: 55, dedos: 0.25, baja: -h }); const [f, h] = ajustar([0, 0], (x, y) => { const q = donde(numeros(con(x, y / 100)), "palma"); return [q[1] - BRAZOS[1], q[2] - BRAZOS[2]]; }, [-60, 60, -6, 30]); return con(f, h / 100); };
Object.assign(POSES, {
  "ej:pendulo": (g) => apoyar(POSES.pendulo(g), 0.8, 0.5, true, 4),
  "ej:escapula": (g) => ({ ...SENTADO, ...POSES.retraer(g) }), "ej:encoger": (g) => ({ ...SENTADO, ...POSES.encoger(g) }), "ej:girocuello": (g) => ({ ...SENTADO, gira: g }), "ej:inclcuello": (g) => ({ ...SENTADO, inclina: g }), "ej:curl": (g) => ({ ...SENTADO, codo: g, izq: {} }),
  "ej:pared": (g) => enPared(g), "ej:rotext": (g) => ({ codo: 90, rot: g, prona: -80, dedos: 0.8 }), "ej:codoext": (g) => empujar(g), "ej:munext": (g) => ({ ...SENTADO, codo: 79, prona: -165, muneca: g, izq: {} }), "ej:estflex": (g) => POSES.flexores(g), "ej:abrir": (g) => ({ ...SENTADO, codo: 79, prona: -165, muneca: 17, abanico: g / 100, izq: {} }),
  "ej:abdomen": (g) => POSES.abdominal(g), "ej:silla": (g) => POSES.silla(g), "ej:rodext": (g) => ({ cadera: 85, rodilla: 85 - g, izqP: { cadera: 85, rodilla: 85, tobillo: 0 } }), "ej:marcha": (g) => conSilla(POSES.cadera(g)), "ej:lateral": (g) => conSilla(POSES.separar(g)), "ej:atras": (g) => conSilla(POSES.extender(g)), "ej:isquios": (g) => conSilla(POSES.rodillaPie(g)),
  "ej:cuadset": (g) => POSES.cuadriceps(g), "ej:puente": puente, "ej:almeja": (g) => ({ ...POSES.almeja(g), izq: { abd: 158, flex: 0, codo: 12 } }), "ej:dorsi": (g) => ({ ...SENTADO, tobillo: -g, izqP: { cadera: 85, rodilla: 85, tobillo: 0 } }), "ej:puntas": (g) => conSilla(POSES.puntillas(g)), "ej:pantor": (g) => estirarPantorrilla(g / 15),
} satisfies Record<string, (g: number) => Pose>);

for (const [k, p] of Object.entries(DIARIO)) POSES[k] = (g) => p(g / 100);
/** El error típico de cada ejercicio: el gesto correcto más lo que se hace mal. `k` va de 0 a 1 en la repetición. */
const MAL: Record<string, [base: string, de: number, a: number, error: (k: number, g: number, p: Pose) => Pose]> = {
  pendulo: ["ej:pendulo", -18, 18, (k) => ({ flex: 42 + k * 62 })], escapula: ["ej:escapula", 0, 100, (k) => ({ atras: 0.006 * k, sube: 0.034 * k })], pared: ["ej:pared", 5, 95, (k, _g, p) => aLaPared({ ...p, tronco: 24, sube: 0.022 * k }, 24 + (p.raiz?.[0] ?? 0))],
  rotext: ["ej:rotext", -12, 38, (k) => ({ abd: 6 + 20 * k })], curl: ["ej:curl", 5, 125, (k) => ({ flex: 42 * k, tronco: -13 * k })], codoext: ["ej:codoext", 80, 48, (k) => ({ sube: 0.034 * k })], munext: ["ej:munext", -25, 50, (k) => ({ codo: 79 + 30 * k, muneca: -25 + 30 * k })],
  estflex: ["ej:estflex", 0, 60, () => ({ codo: 52 })], abrir: ["ej:abrir", 0, 100, (k) => ({ abanico: 0.35 * k, dedos: 0.42 * k })], encoger: ["ej:encoger", 0, 100, (k) => ({ sube: 0.006 * k, inclina: 26 * k })], girocuello: ["ej:girocuello", 0, 60, (k) => ({ gira: 38 * k, sube: 0.034 * k })], inclcuello: ["ej:inclcuello", 0, 35, (k) => ({ inclina: 24 * k, sube: 0.034 * k })],
  abdomen: ["ej:abdomen", 0, 32, (k) => ({ tronco: 62 * k, flex: 74 * k })], silla: ["ej:silla", 0, 90, (k) => ({ valgo: 0.042 * k })], rodext: ["ej:rodext", 0, 80, (k) => ({ cadera: 85 + 16 * k })], marcha: ["ej:marcha", 0, 75, (k, _g, p) => conSilla({ ...p, tronco: -20 * k })], lateral: ["ej:lateral", 0, 30, (k, _g, p) => conSilla({ ...p, lado: -20 * k })], atras: ["ej:atras", 0, 15, (k, g, p) => conSilla({ ...p, cadera: -g - 6 * k, tronco: 28 * k })],
  isquios: ["ej:isquios", 0, 90, (k) => ({ cadera: 48 * k })], cuadset: ["ej:cuadset", 0, 14, (k) => ({ rodilla: 14 - 14 * k, cadera: 7 + 26 * k, uno: true })], puente: ["ej:puente", 0, 30, (k) => puente(9 * k)], almeja: ["ej:almeja", 0, 50, (k) => ({ rueda: -32 * k })], dorsi: ["ej:dorsi", 0, 18, (k) => ({ tobillo: 2, cadera: 85 + 14 * k })],
  puntas: ["ej:puntas", 0, 40, (k) => apoyar({ baja: 0, tobillo: 3 * k, rodilla: 34 * k, cadera: 17 * k }, APOYO[1], APOYO[2], true)], pantor: ["ej:pantor", 0, 15, (k) => estirarPantorrilla(k, k)],
};
for (const [id, [b, de, a, x]] of Object.entries(MAL)) POSES[`mal:${id}`] = (g) => { const k = Math.min(1, Math.max(0, (g - de) / (a - de))); return (() => { const p = POSES[b](g); return { ...p, ...x(k, g, p) }; })(); };
