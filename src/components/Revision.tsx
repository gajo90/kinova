import { useEffect, useRef, useState } from "react";
import { FICHAS, codificar, estadoDe, guardarMarcas, huella, leerMarcas, type Ficha, type Marca } from "../data/revision";
import { respaldoDe } from "../data/fuentes"; import { Enlace } from "./Sello";
import { muestraDe } from "../data/muestras"; import { Segmentos } from "./movimiento";
import { BOTON, BOTON2, Cabeza, Chip, Dato } from "./ui";

const GRUPOS = [...new Set(FICHAS.map((f) => f.grupo))], TXT: Record<string, string> = { pendiente: "Pendiente", "cambió": "Cambió", bien: "Correcta", corregir: "Por corregir" };
const PORQUE: Record<string, string> = { Ejercicios: "Empiece por aquí: es lo que ve el paciente.", Lesiones: "Es lo que la médica usa para explicar.", "Nervios y raíces": "Incluye lo que se le dice al paciente.", Movimientos: "Qué músculos hacen cada movimiento.", "Músculos": "Primero los que no coinciden con las tablas." };
/** Lista para que una profesional marque cada ficha como correcta o por corregir. */
export default function Revision({ onVer, onCerrar, onCompartir }: { onVer: (m: string[], anim?: [string, number, number], mira?: [string, number]) => void; onCerrar: () => void; onCompartir: (t: string) => void }) {
  const [marcas, setMarcas] = useState(leerMarcas), [grupo, setGrupo] = useState(() => { const m = leerMarcas(); return GRUPOS.find((g) => FICHAS.some((x) => x.grupo === g && !/bien|corregir/.test(estadoDe(x, m)))) ?? GRUPOS[0]; }), [solo, setSolo] = useState(false), [f, setF] = useState<Ficha | null>(null), [nota, setNota] = useState(""), [corrige, setCorrige] = useState(false), [mal, setMal] = useState(false), [cual, setCual] = useState("a"), [quien, setQuien] = useState(() => { try { return localStorage.getItem("kinova-revisora") ?? ""; } catch { return ""; } });
  const listo = (x: Ficha) => /bien|corregir/.test(estadoDe(x, marcas)), hechas = FICHAS.filter(listo).length, porCorregir = FICHAS.filter((x) => estadoDe(x, marcas) === "corregir");
  const mostrar = (x: Ficha | null, k = "a") => { setCual(k); const m = x && muestraDe(x.id); onVer(x?.musculos ?? [], m?.anim[k], m?.mira); };
  const abrir = (x: Ficha | null) => { setF(x); setNota(x ? marcas[x.id]?.nota ?? "" : ""); setCorrige(!!x && estadoDe(x, marcas) === "corregir"); mostrar(x); };
  const marcar = (e: Marca["e"] | null) => { const m = { ...marcas }; if (e) m[f!.id] = { e, h: huella(f!), f: new Date().toLocaleDateString("sv"), ...(quien.trim() ? { por: quien.trim() } : {}), ...(e === "corregir" ? { nota: nota.trim() } : {}) }; else delete m[f!.id]; setMarcas(m); setMal(!guardarMarcas(m)); if (!e) return; const g = FICHAS.filter((x) => x.grupo === f!.grupo), i = g.indexOf(f!), sig = [...g.slice(i + 1), ...g.slice(0, i)].find((x) => !/bien|corregir/.test(estadoDe(x, m))); if (sig) { setF(sig); setNota(""); setCorrige(false); mostrar(sig); } else { const s = GRUPOS.find((y) => FICHAS.some((x) => x.grupo === y && !/bien|corregir/.test(estadoDe(x, m)))); if (s) setGrupo(s); abrir(null); } };
  const informe = () => onCompartir([`Revisión clínica de Kinova${quien ? `, por ${quien}` : ""}`, `${hechas} de ${FICHAS.length} fichas revisadas. ${porCorregir.length} por corregir.`, ...porCorregir.map((x) => `\n${x.grupo}: ${x.titulo}\n${marcas[x.id].nota || "Sin comentario"}`), `\nCódigo para incorporar la revisión a la app:\n${codificar(marcas, quien)}`].join("\n"));
  const siguiente = FICHAS.find((x) => x.grupo === grupo && !listo(x));
  const caja = useRef<HTMLDivElement>(null); useEffect(() => { caja.current?.closest(".overflow-y-auto")?.scrollTo({ top: 0 }); }, [f]);
  if (f) { const e = estadoDe(f, marcas), { fuente, notas, contrastar } = respaldoDe(f.id), m = muestraDe(f.id); return (<>
    <div ref={caja} />
    <Cabeza titulo={f.titulo} nota={`${f.grupo}. ${TXT[e]}${e === "cambió" ? " desde su revisión" : ""}`} volver="Volver a la lista" onVolver={() => abrir(null)} />
    {m && m.opciones.length > 0 && <div className="mt-3 flex"><Segmentos nombre="Qué muestra el cuerpo" de={m.opciones} valor={cual} onElegir={(k) => mostrar(f, k)} /></div>}{m && cual === "b" && <p aria-live="polite" className="mt-2 rounded-xl bg-lesion/15 px-3 py-2 text-[calc(15px*var(--t))] leading-snug">{f.datos.find(([t]) => t === "Error común" || t === "Prueba")?.[1]}</p>}
    <div className="mt-2">{f.datos.map(([t, v]) => <Dato key={t} t={t}>{v}{notas[t] && <span className="mt-1 block text-[calc(14px*var(--t))] text-aviso-hondo">{notas[t]}</span>}</Dato>)}</div>
    <p className="mt-3 text-[calc(14.5px*var(--t))] text-tenue">{fuente ? <>{contrastar ? "Contrastar en" : "Según"} <Enlace {...fuente} /></> : "Todavía sin fuente"}</p>
    {corrige && <label className="mt-4 block text-sm">Qué hay que corregir<textarea autoFocus value={nota} onChange={(x) => setNota(x.target.value)} rows={3} className="mt-1 w-full rounded-2xl bg-tinta/[.055] p-3 text-base select-text" /></label>}
    <div className="mt-4 flex gap-2">{corrige ? <><button onClick={() => setCorrige(false)} className={BOTON2}>Cancelar</button><button onClick={() => marcar("corregir")} disabled={!nota.trim()} className={BOTON}>Guardar</button></> : <><button onClick={() => setCorrige(true)} className={`${BOTON2} bg-lesion/20!`}>Por corregir</button><button onClick={() => marcar("bien")} className={`${BOTON} bg-bien-medio!`}>Correcta</button></>}</div>
    {/bien|corregir/.test(e) && !corrige && <button onClick={() => marcar(null)} className="min-h-11 w-full text-sm underline">Quitar la marca</button>}
  </>); }
  return (<>
    <Cabeza titulo="Revisión clínica" nota={`${hechas} de ${FICHAS.length} fichas revisadas`} volver="Volver" onVolver={onCerrar} />
    <progress aria-label="Avance de la revisión" max={FICHAS.length} value={hechas} className="avance mt-3 block h-2 w-full" />
    <div role="group" aria-label="Grupo" className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none]">{GRUPOS.map((g) => <Chip key={g} className="shrink-0" activo={g === grupo} onClick={() => setGrupo(g)}>{g} {FICHAS.filter((x) => x.grupo === g && listo(x)).length}/{FICHAS.filter((x) => x.grupo === g).length}</Chip>)}</div>
    <p className="mt-3 text-[calc(14.5px*var(--t))] leading-snug text-tinta-3">{PORQUE[grupo]}</p>
    {siguiente && <button onClick={() => abrir(siguiente)} className={`mt-2 ${BOTON}`}>Revisar: {siguiente.titulo}</button>}
    <label className="mt-2 flex min-h-11 items-center gap-3"><input type="checkbox" checked={solo} onChange={(x) => setSolo(x.target.checked)} className="size-6 accent-marca" />Solo las que faltan</label>
    <ul>{FICHAS.filter((x) => x.grupo === grupo && (!solo || !listo(x))).map((x) => { const e = estadoDe(x, marcas); return <li key={x.id}><button onClick={() => abrir(x)} className="flex min-h-12 w-full items-center justify-between gap-3 border-b border-tinta/10 text-left"><span>{x.titulo}</span><span className={`shrink-0 text-sm ${e === "bien" ? "font-semibold text-bien-hondo" : e === "corregir" ? "font-semibold text-alerta" : "text-tenue"}`}>{TXT[e]}</span></button></li>; })}</ul>
    <label className="mt-5 block text-sm">Nombre de quien revisa<input value={quien} onChange={(x) => { setQuien(x.target.value); try { localStorage.setItem("kinova-revisora", x.target.value); } catch { /* sin almacenamiento */ } }} className="mt-1 h-12 w-full rounded-2xl bg-tinta/[.055] px-4 text-base select-text" /></label>
    <button onClick={informe} disabled={!hechas} className={`mt-3 ${BOTON2}`}>Compartir resultado</button>
    <p className="mt-2 text-[calc(13.5px*var(--t))] leading-snug text-tenue">Sus marcas viven solo en este teléfono. Guarde una copia en Ajustes de vez en cuando.</p>
    {mal && <p role="alert" className="mt-2 text-sm">Este dispositivo no permite guardar. Comparta el resultado antes de cerrar.</p>}
  </>);
}
