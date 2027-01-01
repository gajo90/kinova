// Todo lo que una profesional debe revisar antes de usar la app con pacientes.
import { MUSCULOS } from "./estudio"; import { NERVIO, RAIZ } from "./clinica"; import { LESIONES } from "./lesiones"; import { MOVIMIENTOS } from "./movimientos"; import { EJERCICIOS } from "./ejercicios";
export type Ficha = { id: string; grupo: string; titulo: string; datos: [string, string][]; musculos: string[] };
export type Marca = { e: "bien" | "corregir"; nota?: string; h: string; f: string };
const KEY = "kinova-revision";
export const FICHAS: Ficha[] = [
  ...MUSCULOS.map((m) => ({ id: `m:${m.nombre}`, grupo: "Músculos", titulo: m.nombre, musculos: [m.nombre], datos: [["Nervio", m.nervio], ["Raíces", m.raices], ["Función", m.funcion], ["Origen", m.origen], ["Inserción", m.insercion]] as [string, string][] })),
  ...[...RAIZ, ...NERVIO].map((z) => ({ id: `z:${z.id}`, grupo: "Nervios y raíces", titulo: `${z.tipo} ${z.id}`, musculos: [], datos: [["Movimientos", z.movimientos], ["Sensibilidad", z.sensibilidad], ["Reflejo", z.reflejo], ["Causas", z.causas], ["Lo que se le dice al paciente", `Puede notar ${z.notar}.${z.sensPaciente ? ` Hormigueo en ${z.sensPaciente}.` : ""}`]] as [string, string][] })),
  ...Object.entries(LESIONES).flatMap(([n, ls]) => ls.map((l) => ({ id: `l:${l.id}`, grupo: "Lesiones", titulo: `${n}: ${l.nombre.toLowerCase()}`, musculos: l.pierde, datos: [["Lugar", l.lugar], ["Se afecta", l.perdida], ["Músculos", l.pierde.join(", ") || "Ninguno"], ["Pista", l.pista]] as [string, string][] }))),
  ...MOVIMIENTOS.map((m) => ({ id: `v:${m.id}`, grupo: "Movimientos", titulo: m.nombre, musculos: [...m.musculos] as string[], datos: [["Lo mueven", m.musculos.join(", ")]] as [string, string][] })),
  ...EJERCICIOS.map((e) => ({ id: `e:${e.id}`, grupo: "Ejercicios", titulo: e.nombre, musculos: e.musculos, datos: [["Tipo", e.tipo], ["Músculos", e.musculos.join(", ")], ["Pasos", e.pasos.join(" ")]] as [string, string][] })),
];
// huella del contenido: si la ficha cambia después de revisarla, vuelve a quedar pendiente
export const huella = (f: Ficha) => { let h = 7; for (const c of JSON.stringify(f.datos) + f.titulo) h = (h * 31 + c.charCodeAt(0)) | 0; return (h >>> 0).toString(36); };
export const leerMarcas = (): Record<string, Marca> => { try { return JSON.parse(localStorage.getItem(KEY) ?? "") || {}; } catch { return {}; } };
export const guardarMarcas = (m: Record<string, Marca>) => { try { localStorage.setItem(KEY, JSON.stringify(m)); return true; } catch { return false; } };
export const estadoDe = (f: Ficha, m: Record<string, Marca>) => { const x = m[f.id]; return !x ? "pendiente" : x.h !== huella(f) ? "cambió" : x.e; };
