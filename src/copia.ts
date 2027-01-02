import { buscarEjercicio } from "./data/ejercicios";
/** Copia de seguridad en un archivo que guarda la persona. Nada sale a un servidor. */
const CLAVES = ["kinova-plan", "kinova-aprobados", "kinova-diario", "kinova-revision", "kinova-revisora", "kinova-ajustes", "kinova-tocar", "kinova-examen", "kinova-examen-peso", "mio-peso"] as const;
type Datos = Partial<Record<(typeof CLAVES)[number], unknown>>; export type Copia = { app: "kinova"; version: 1; fecha: string; datos: Datos };
const obj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
const leer = (k: string) => { try { const t = localStorage.getItem(k); return t === null ? undefined : k === "kinova-revisora" ? t : JSON.parse(t); } catch { return undefined; } };
export const hacerCopia = (): Copia => ({ app: "kinova", version: 1, fecha: new Date().toISOString(), datos: Object.fromEntries(CLAVES.map((k) => [k, leer(k)]).filter(([, v]) => v !== undefined)) });
/** cada dato se comprueba antes de aceptarlo: un archivo dañado no puede romper la app */
const LIMPIA: Record<(typeof CLAVES)[number], (x: unknown) => unknown> = {
  "kinova-plan": (x) => Array.isArray(x) ? x.filter((i) => obj(i) && typeof i.id === "string" && buscarEjercicio(i.id)).map((i) => ({ id: i.id, series: String(i.series ?? "").slice(0, 4), reps: String(i.reps ?? "").slice(0, 12), veces: String(i.veces ?? "").slice(0, 24) })) : undefined,
  "kinova-aprobados": (x) => Array.isArray(x) ? x.filter((i) => typeof i === "string" && buscarEjercicio(i)) : undefined,
  "kinova-diario": (x) => obj(x) ? Object.fromEntries(Object.entries(x).filter(([d, v]) => /^\d{4}-\d\d-\d\d$/.test(d) && obj(v)).map(([d, v]) => [d, Object.fromEntries(Object.entries(v as object).filter(([, r]) => obj(r)).map(([i, r]) => [i, { ...(r.hecho === undefined ? {} : { hecho: !!r.hecho }), ...(Number.isFinite(r.dolor) ? { dolor: Math.min(10, Math.max(0, r.dolor)) } : {}) }]))])) : undefined,
  "kinova-revision": (x) => obj(x) ? Object.fromEntries(Object.entries(x).filter(([, v]) => obj(v) && (v.e === "bien" || v.e === "corregir") && typeof v.h === "string" && /^\d{4}-\d\d-\d\d$/.test(String(v.f)))) : undefined,
  "kinova-revisora": (x) => typeof x === "string" ? x.slice(0, 80) : undefined,
  "kinova-ajustes": (x) => obj(x) && [0, 1, 1.3, 1.6, 2].includes(x.texto as number) ? { texto: x.texto, contraste: !!x.contraste, calma: !!x.calma, botones: !!x.botones } : undefined,
  "kinova-tocar": (x) => obj(x) ? Object.fromEntries(Object.entries(x).filter(([, v]) => Number.isFinite(v))) : undefined,
  "kinova-examen": (x) => Array.isArray(x) ? x.filter((i) => obj(i) && typeof i.f === "string" && typeof i.a === "string" && [i.ok, i.n, i.s].every(Number.isFinite) && Array.isArray(i.temas) && i.temas.every((q) => Array.isArray(q) && typeof q[0] === "string" && Number.isFinite(q[1]))).slice(-20) : undefined,
  "kinova-examen-peso": (x) => obj(x) ? Object.fromEntries(Object.entries(x).filter(([, v]) => Number.isFinite(v))) : undefined,
  "mio-peso": (x) => obj(x) ? Object.fromEntries(Object.entries(x).filter(([, v]) => Number.isFinite(v))) : undefined,
};
export const abrirCopia = (texto: string): Copia | null => { try { const c = JSON.parse(texto); if (!obj(c) || c.app !== "kinova" || c.version !== 1 || !obj(c.datos)) return null; const f = new Date(String(c.fecha)); const datos = Object.fromEntries(CLAVES.map((k) => [k, k in (c.datos as object) ? LIMPIA[k]((c.datos as Record<string, unknown>)[k]) : undefined]).filter(([, v]) => v !== undefined)); return { app: "kinova", version: 1, fecha: isNaN(+f) ? "" : f.toISOString(), datos }; } catch { return null; } };
const n = (k: number, uno: string, mas: string) => `${k} ${k === 1 ? uno : mas}`;
export const resumen = ({ datos: d }: Copia) => { const t = [(d["kinova-plan"] as unknown[] | undefined)?.length, Object.keys((d["kinova-diario"] as object) ?? {}).length, Object.keys((d["kinova-revision"] as object) ?? {}).length]; const l = [t[0] && n(t[0], "ejercicio en el plan", "ejercicios en el plan"), t[1] && n(t[1], "día anotado", "días anotados"), t[2] && n(t[2], "ficha revisada", "fichas revisadas")].filter(Boolean); return l.length ? l.join(", ") : "sin plan, anotaciones ni revisiones"; };
/** Reemplaza lo de este teléfono, salvo la revisión: de cada ficha se queda la marca más reciente. Devuelve falso, y deja todo como estaba, si no cabe. */
export const restaurar = ({ datos }: Copia) => { const antes = CLAVES.map((k) => [k, localStorage.getItem(k)] as const); try { for (const k of CLAVES) { let v = datos[k]; if (v === undefined) continue; if (k === "kinova-revision") { const a = (leer(k) ?? {}) as Record<string, { f: string }>, b = v as Record<string, { f: string }>; v = { ...b, ...Object.fromEntries(Object.entries(a).filter(([i, x]) => !b[i] || x.f >= b[i].f)) }; } localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v)); } return true; } catch { for (const [k, v] of antes) try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } return false; } };
export const guardarArchivo = async () => {
  const nombre = `Kinova copia ${new Date().toLocaleDateString("sv")}.json`, texto = JSON.stringify(hacerCopia()), a = new File([texto], nombre, { type: "application/json" });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [a] })) try { await navigator.share({ files: [a] }); return "Copia lista. Compruebe que quedó guardada donde la eligió."; } catch (e) { if (/abort|cancel/i.test(`${(e as Error).name} ${e}`)) return ""; }
  const u = URL.createObjectURL(a), l = document.createElement("a"); l.href = u; l.download = nombre; l.click(); setTimeout(() => URL.revokeObjectURL(u), 20000); return "Copia descargada.";
};
/** Al abrir: si algo guardado está dañado, se rescata lo que sirva. Sin esto, la pantalla fallaría otra vez cada vez que se abriera. */
export const sanear = () => { for (const k of CLAVES) try { const t = localStorage.getItem(k); if (t === null || k === "kinova-revisora") continue; let v: unknown; try { v = LIMPIA[k](JSON.parse(t)); } catch { v = undefined; } const s = v === undefined ? null : JSON.stringify(v); if (s === null) localStorage.removeItem(k); else if (s !== t) localStorage.setItem(k, s); } catch { /* sin almacenamiento */ } };
