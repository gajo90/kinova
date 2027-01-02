// Todo lo que una profesional debe revisar antes de usar la app con pacientes.
import { MUSCULOS } from "./estudio"; import { NERVIO, RAIZ } from "./clinica"; import { LESIONES } from "./lesiones"; import { MOVIMIENTOS } from "./movimientos"; import { EJERCICIOS } from "./ejercicios"; import { respaldoDe } from "./fuentes"; import { REVISADAS } from "./revisadas"; import { GESTO, PUNTOS } from "./raices"; import { PARECIDAS, PRUEBA } from "./pruebas"; import { REFERENCIA } from "./referencias"; import { ERROR } from "./errores";
export type Ficha = { id: string; grupo: string; titulo: string; datos: [string, string][]; musculos: string[] };
export type Marca = { e: "bien" | "corregir"; nota?: string; h: string; f: string; /** quién revisó */ por?: string };
const KEY = "kinova-revision", peso = (n: string) => Object.values(respaldoDe(`m:${n}`).notas).filter((x) => !x.startsWith("La tabla no da raíces")).length;
// orden de riesgo: primero lo que puede hacer daño o lee el paciente; entre los músculos, primero los que no cuadran con su fuente
export const FICHAS: Ficha[] = [
  ...EJERCICIOS.map((e) => ({ id: `e:${e.id}`, grupo: "Ejercicios", titulo: e.nombre, musculos: e.musculos, datos: [["Tipo", e.tipo], ["Músculos", e.musculos.join(", ")], ["Pasos", e.pasos.join(" ")], ...(ERROR[e.id] ? [["Error común", `${ERROR[e.id].falla}. ${ERROR[e.id].arregla}`]] : []), ...(REFERENCIA[e.id]?.cuidado ? [["Cuidado", REFERENCIA[e.id].cuidado!]] : []), ...(REFERENCIA[e.id]?.reps ? [["Cantidad de la fuente", `${REFERENCIA[e.id].series} de ${REFERENCIA[e.id].reps}`]] : [])] as [string, string][] })),
  ...Object.entries(LESIONES).flatMap(([n, ls]) => ls.map((l) => ({ id: `l:${l.id}`, grupo: "Lesiones", titulo: `${n}: ${l.nombre.toLowerCase()}`, musculos: l.pierde, datos: [["Lugar", l.lugar], ["Se afecta", l.perdida], ["Músculos", l.pierde.join(", ") || "Ninguno"], ["Pista", l.pista], ...(PRUEBA[l.id] ? [["Prueba", `${PRUEBA[l.id].texto}. Con lesión: ${PRUEBA[l.id].falla.toLowerCase()}.`]] : []), ...(PARECIDAS[l.id] ?? []).map((x) => [`No confundir con ${x.con}`, x.clave])] as [string, string][] }))),
  ...[...RAIZ, ...NERVIO].map((z) => ({ id: `z:${z.id}`, grupo: "Nervios y raíces", titulo: `${z.tipo} ${z.id}`, musculos: [], datos: [["Movimientos", z.movimientos], ["Sensibilidad", z.sensibilidad], ["Reflejo", z.reflejo], ["Causas", z.causas], ["Lo que se le dice al paciente", `Puede notar ${z.notar}.${z.sensPaciente ? ` Hormigueo en ${z.sensPaciente}.` : ""}`]] as [string, string][] })),
  ...PUNTOS.map((p) => ({ id: `p:${p.id}`, grupo: "Nervios y raíces", titulo: `Raíz ${p.id}`, musculos: [], datos: [["Se siente en", p.siente], ["Mueve", p.hace]] as [string, string][] })),
  ...Object.entries(GESTO).map(([r, g]) => ({ id: `g:${r}`, grupo: "Movimientos", titulo: `Gesto de la raíz ${r}`, musculos: [], datos: [["Lo que se enseña", g.texto]] as [string, string][] })),
  ...[...MUSCULOS].sort((a, b) => peso(b.nombre) - peso(a.nombre)).map((m) => ({ id: `m:${m.nombre}`, grupo: "Músculos", titulo: m.nombre, musculos: [m.nombre], datos: [["Nervio", m.nervio], ["Raíces", m.raices], ["Función", m.funcion], ["Origen", m.origen], ["Inserción", m.insercion]] as [string, string][] })),
  ...MOVIMIENTOS.map((m) => ({ id: `v:${m.id}`, grupo: "Movimientos", titulo: m.nombre, musculos: [...m.musculos] as string[], datos: [["Lo mueven", m.musculos.join(", ")]] as [string, string][] })),
];
const cifra = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return (h >>> 0).toString(36); };
// huella del contenido: si la ficha cambia después de revisarla, vuelve a quedar pendiente
export const huella = (f: Ficha) => cifra(JSON.stringify(f.datos) + f.titulo);
/** Marcas en una línea corta, para incorporarlas a la app: quién|ficha.estado.huella.fecha,… */
export const codificar = (m: Record<string, Marca>, quien: string) => `KINOVA-REV:${encodeURIComponent(quien.trim())}|${Object.entries(m).filter(([id]) => FICHAS.some((f) => f.id === id)).map(([id, x]) => [cifra(id), x.e === "bien" ? 1 : 0, x.h, x.f.replaceAll("-", "")].join(".")).join(",")}`;
export const decodificar = (s: string): Record<string, Marca> => { const [q, l = ""] = s.trim().replace(/^KINOVA-REV:/, "").split("|"), ids = new Map(FICHAS.map((f) => [cifra(f.id), f.id])), por = decodeURIComponent(q) || undefined; return Object.fromEntries(l.split(",").flatMap((x) => { const [k, e, h, f = ""] = x.split("."), id = ids.get(k); return id ? [[id, { e: e === "1" ? "bien" : "corregir", h, f: `${f.slice(0, 4)}-${f.slice(4, 6)}-${f.slice(6, 8)}`, por } as Marca]] : []; })); };
const DE_LA_APP: Record<string, Marca> = Object.assign({}, ...REVISADAS.map(decodificar));
/** Las incorporadas a la app y, encima, las de este teléfono. */
export const leerMarcas = (): Record<string, Marca> => { try { return { ...DE_LA_APP, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch { return { ...DE_LA_APP }; } };
export const guardarMarcas = (m: Record<string, Marca>) => { try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(Object.entries(m).filter(([k, v]) => DE_LA_APP[k] !== v)))); return true; } catch { return false; } };
export const estadoDe = (f: Ficha, m: Record<string, Marca>) => { const x = m[f.id]; return !x ? "pendiente" : x.h !== huella(f) ? "cambió" : x.e; };
/** si la ficha está revisada como correcta y no ha cambiado desde entonces */
export const aprobada = (id: string) => { const f = FICHAS.find((x) => x.id === id); return !!f && estadoDe(f, leerMarcas()) === "bien"; };
