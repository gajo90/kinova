// Arma un examen de 10 preguntas: 4 de tocar el cuerpo, 4 de opciones y 2 casos. Lo que se falla sale más seguido.
import { CASOS, MUSCULOS, type Musculo, type Region } from "./estudio";
import { NERVIO, RAIZ, musculosDe, nervioDe, type Zona } from "./clinica";
export type Ambito = Region | "todo";
export type Pregunta = { clave: string; texto: string; fuerte?: string; /** músculos que valen al tocar */ valen?: string[]; opciones?: string[]; bien: string; nota: string; musculo?: string; /** qué repasar si se falla */ temas: string[] };
export type Resultado = { p: Pregunta; dada: string; ok: boolean; s: number };
export type Registro = { f: string; ok: number; n: number; s: number; a: Ambito; temas: [string, number][] };
const ZONAS = [...RAIZ, ...NERVIO];
export const zonaDe = (tema: string): Zona | undefined => ZONAS.find((z) => z.id === tema);
export const nombreTema = (t: string) => { const z = zonaDe(t); return z ? (z.tipo === "Raíz" ? `Raíz ${z.id}` : `Nervio ${z.id.charAt(0).toLowerCase()}${z.id.slice(1)}`) : t; };
const PESO = "kinova-examen-peso", HIST = "kinova-examen", mix = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
const leer = <T,>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(k) ?? "") ?? d; } catch { return d; } }, guardar = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };
const minus = (s: string) => s.charAt(0).toLowerCase() + s.slice(1), dato = (m: Musculo) => `${m.nombre}: ${minus(m.nervio)}${m.raices === "XI par" ? "" : `, ${m.raices}`}.`;
const temasDe = (m: Musculo) => { const n = nervioDe(m); return n ? [n.id] : [m.nombre]; };
const elegir = (ps: Pregunta[], n: number, peso: Record<string, number>, usados: Set<string>) => { const out: Pregunta[] = []; let q = ps; while (out.length < n && q.length) { let r = Math.random() * q.reduce((s, x) => s + (peso[x.clave] || 1), 0); const x = q.find((y) => (r -= peso[y.clave] || 1) <= 0) ?? q[0]; out.push(x); usados.add(x.fuerte ?? x.musculo ?? x.clave); q = q.filter((y) => y !== x && !usados.has(y.fuerte ?? y.musculo ?? y.clave)); } return out; };
export function armar(a: Ambito): Pregunta[] {
  const ms = MUSCULOS.filter((m) => a === "todo" || m.region === a), peso = leer<Record<string, number>>(PESO, {}), usados = new Set<string>();
  const toca: Pregunta[] = [...ms.map((m) => ({ clave: `t:${m.nombre}`, texto: "Toca el músculo", fuerte: m.nombre, valen: [m.nombre], bien: m.nombre, nota: `${m.nombre}. ${m.funcion}.`, temas: temasDe(m) })),
    ...ZONAS.filter((z) => z.id !== "Ciático" && (a === "todo" || z.region === a)).flatMap((z) => { const v = musculosDe(z); return v.length ? [1, 2].map((k) => ({ clave: `t:z:${z.id}:${k}`, texto: z.tipo === "Nervio" ? "Toca un músculo que inerva el nervio" : "Toca un músculo que recibe la raíz", fuerte: z.id, valen: v.map((m) => m.nombre), bien: v.slice(0, 4).map((m) => minus(m.nombre)).join(", ") + (v.length > 4 ? " y otros" : ""), nota: `${z.movimientos}.`, temas: [z.id] })) : []; })];
  const elige: Pregunta[] = ms.flatMap((m) => (["nervio", "raices"] as const).filter((k) => k === "nervio" || /^[CTLS]\d/.test(m.raices)).map((k) => { const vecinos = MUSCULOS.filter((x) => x.region === m.region), malas = mix([...new Set(vecinos.map((x) => x[k]))].filter((v) => v !== m[k] && (k === "nervio" || /^[CTLS]\d/.test(v)))).slice(0, 3); return { clave: `e:${k}:${m.nombre}`, texto: k === "nervio" ? "¿Qué nervio lo inerva?" : "¿Qué raíces recibe?", fuerte: m.nombre, musculo: m.nombre, opciones: mix([m[k], ...malas]), bien: m[k], nota: dato(m), temas: temasDe(m) }; })).filter((p) => p.opciones.length > 2);
  const casos: Pregunta[] = CASOS.map(([texto, bien, malas, nota]) => { const id = bien.replace(/^(Raíz|Nervio) /, ""), z = ZONAS.find((x) => x.id.toLowerCase() === id.toLowerCase()); return { c: z?.region, p: { clave: `c:${texto.slice(0, 40)}`, texto, opciones: mix([bien, ...malas]), bien, nota, temas: [z?.id ?? bien] } }; }).filter((x) => a === "todo" || x.c === a).map((x) => x.p);
  const c = elegir(casos, 2, peso, usados), t = elegir(toca, 4, peso, usados), e = elegir(elige.filter((x) => !usados.has(x.fuerte!)), 10 - c.length - t.length, peso, usados); return mix([...c, ...t, ...e]);
}
export const historial = () => leer<Registro[]>(HIST, []);
export function cerrar(r: Resultado[], a: Ambito): Registro {
  const peso = leer<Record<string, number>>(PESO, {}), t = new Map<string, number>(); for (const x of r) { const k = x.p.clave; peso[k] = x.ok ? Math.max(0.3, (peso[k] || 1) / 2) : Math.min(8, (peso[k] || 1) * 3); if (!x.ok) for (const y of x.p.temas) t.set(y, (t.get(y) ?? 0) + 1); } guardar(PESO, peso);
  const d = new Date(), reg: Registro = { f: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`, ok: r.filter((x) => x.ok).length, n: r.length, s: Math.round(r.reduce((s, x) => s + x.s, 0)), a, temas: [...t].sort((x, y) => y[1] - x[1]) }; guardar(HIST, [...historial(), reg].slice(-20)); return reg;
}
