/** Postura del cuerpo 3D. Ángulos en grados; `sube` y `atras` en metros. Todo lo que no se nombra queda en reposo. */
export type Pose = { abd?: number; flex?: number; rot?: number; codo?: number; muneca?: number; sube?: number; atras?: number; cadera?: number; separa?: number; rodilla?: number; tobillo?: number; tronco?: number; gira?: number; inclina?: number; baja?: number; fondo?: number; /** solo la pierna derecha */ uno?: boolean };
const sen = (g: number) => Math.sin((g * Math.PI) / 180), cos = (g: number) => Math.cos((g * Math.PI) / 180), MUSLO = 0.42, PIERNA = 0.36;
export const POSES: Record<string, (g: number) => Pose> = {
  codo: (g) => ({ codo: g }), abduccion: (g) => ({ abd: g }), flexion: (g) => ({ flex: g }), muneca: (g) => ({ muneca: g }), rodilla: (g) => ({ rodilla: g }), tobillo: (g) => ({ tobillo: g }), dorsi: (g) => ({ tobillo: -g }),
  rotacion: (g) => ({ codo: 90, rot: g }), encoger: (g) => ({ sube: (g / 100) * 0.032 }), retraer: (g) => ({ atras: (g / 100) * 0.026 }),
  cadera: (g) => ({ cadera: g, rodilla: g, uno: true }), separar: (g) => ({ separa: g, uno: true }), extender: (g) => ({ cadera: -g, uno: true }), rodillaPie: (g) => ({ rodilla: g, uno: true }),
  sentado: (g) => ({ cadera: 85, rodilla: 85 - g, uno: true }), cuello: (g) => ({ gira: g }), inclinar: (g) => ({ inclina: g }), tronco: (g) => ({ tronco: g }),
  pared: (g) => ({ flex: 80, codo: g }), flexores: (g) => ({ flex: 75, muneca: g }), zancada: (g) => ({ cadera: -18, tobillo: -g, uno: true }),
  // sentarse: los pies quedan fijos y baja el cuerpo
  silla: (g) => { const c = g * 0.9, t = g * 0.1; return { cadera: c, rodilla: g, tobillo: -t, tronco: g * 0.32, flex: g * 0.45, baja: MUSLO * (1 - cos(c)) + PIERNA * (1 - cos(t)), fondo: MUSLO * sen(c) - PIERNA * sen(t) }; },
};
