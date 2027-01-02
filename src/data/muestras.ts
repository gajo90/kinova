import { EJERCICIOS } from "./ejercicios"; import { ERROR, animMal } from "./errores"; import { MOVIMIENTOS } from "./movimientos"; import { PRUEBA } from "./pruebas"; import { GESTO } from "./raices";
type Anim = [string, number, number];
/** Lo que el cuerpo enseña de una ficha, para que quien revisa apruebe lo que ve y no solo el texto. */
export type Muestra = { opciones: readonly (readonly [string, string])[]; anim: Record<string, Anim>; mira?: [string, number] };
export const muestraDe = (id: string): Muestra | null => {
  const k = id.slice(2);
  if (id.startsWith("e:")) { const e = EJERCICIOS.find((x) => x.id === k), m = e && animMal(e), x = ERROR[k]; return !e?.anim ? null : m ? { opciones: [["a", "Correcto"], ["b", "Error común"]], anim: { a: e.anim, b: m }, mira: [x.vista, x.giro] } : { opciones: [], anim: { a: e.anim } }; }
  if (id.startsWith("l:")) { const p = PRUEBA[k]; return p ? { opciones: [["a", "Sano"], ["b", "Con lesión"]], anim: { a: p.sano, b: p.lesion }, mira: [p.vista, p.giro] } : null; }
  if (id.startsWith("v:")) { const m = MOVIMIENTOS.find((x) => x.id === k); return m ? { opciones: [], anim: { a: [m.id, 0, m.max] } } : null; }
  if (id === "w:marcha") return { opciones: [], anim: { a: ["anda:sano", 0, 100] }, mira: ["marcha", 1.05] };
  if (/^w:(subir|bajar|sentarse|tropezar)$/.test(id)) return { opciones: [], anim: { a: [`anda:${k}`, 0, 100] }, mira: [k === "subir" || k === "bajar" ? "escalera" : "marcha", k === "sentarse" || k === "tropezar" ? 1.1 : 1.25] };
  if (id === "w:caido") return { opciones: [["a", "Con lesión"], ["b", "Con bastón"], ["c", "Sano"]], anim: { a: ["anda:caido", 0, 100], b: ["anda:caido:b", 0, 100], c: ["anda:sano", 0, 100] }, mira: ["marcha", 1.05] };
  if (id.startsWith("g:")) { const g = GESTO[k]; return g ? { opciones: [], anim: { a: [g.pose, g.de, g.a] }, mira: [g.vista, g.giro] } : null; }
  return null;
};
