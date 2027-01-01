/** Postura del cuerpo 3D. Ángulos en grados; `sube` y `atras` en metros. Todo lo que no se nombra queda en reposo. */
export type Pose = { abd?: number; flex?: number; rot?: number; codo?: number; muneca?: number; sube?: number; atras?: number; cadera?: number; separa?: number; rodilla?: number; tobillo?: number; /** dedos de la mano: cerrar, separar; dedo gordo del pie: levantar. De 0 a 1 */ dedos?: number; /** 1: índice y medio no se doblan */ bendicion?: number; /** pulgar: separarlo de la palma, de 0 a 1 */ pulgar?: number; abanico?: number; gordo?: number; tronco?: number; gira?: number; inclina?: number; baja?: number; fondo?: number; /** solo la pierna derecha */ uno?: boolean; /** las dos piernas dobladas y la derecha se abre con los pies juntos */ abre?: boolean; /** cuerpo entero: inclinación, giro de lado y posición */ raiz?: [number, number, number, number] };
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
  puente: (g) => bocaArriba(g), abdominal: (g) => ({ ...bocaArriba(0), tronco: g, flex: g * 1.2 }), cuadriceps: (g) => ({ rodilla: 14 - g, cadera: (14 - g) * 0.5, raiz: tumbar(-90, 1.4, -0.72) }),
  almeja: (g) => ({ cadera: 45, rodilla: 85, separa: g, abre: true, raiz: [0, -90, 0.3, 0] }),
  pared: (g) => ({ flex: 80, codo: g }), flexores: (g) => ({ flex: 75, muneca: g }), zancada: (g) => ({ cadera: -18, tobillo: -g, uno: true }),
  // sentarse: los pies quedan fijos y baja el cuerpo
  silla: (g) => { const c = g * 0.9, t = g * 0.1; return { cadera: c, rodilla: g, tobillo: -t, tronco: g * 0.32, flex: g * 0.45, baja: MUSLO * (1 - cos(c)) + PIERNA * (1 - cos(t)), fondo: MUSLO * sen(c) - PIERNA * sen(t) }; },
};
