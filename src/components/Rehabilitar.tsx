import { useEffect, useMemo, useState, type ReactNode } from "react";
import { CATALOGO, EJERCICIOS, buscarEjercicio, type Ejercicio } from "../data/ejercicios";
import type { Region } from "../data/estudio";
import { BOTON, Chip, Opciones } from "./ui";
import Sello from "./Sello";
import { Pliegue } from "./movimiento";
import Comparar, { BotonComparar } from "./Comparar";
import Sesion, { type Turno } from "./Sesion";
import { REFERENCIA, posturaDe } from "../data/referencias";
import type { Visor } from "../escena/visor";

type Item = { id: string; series: string; reps: string; veces: string };
type Dia = Record<string, { hecho?: boolean; dolor?: number }>;
const leer = <T,>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(k) ?? "") ?? d; } catch { return d; } };
const usar = <T,>(k: string, d: T) => { const [v, set] = useState<T>(() => leer(k, d)); useEffect(() => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } }, [k, v]); return [v, set] as const; };
const fecha = (atras = 0) => { const d = new Date(); d.setDate(d.getDate() - atras); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const codificar = (p: Item[]) => btoa(unescape(encodeURIComponent(JSON.stringify(p.map((i) => [i.id, i.series, i.reps, i.veces])))));
const decodificar = (s: string): Item[] => (JSON.parse(decodeURIComponent(escape(atob(s.trim().split("KINOVA:").pop()!.split(/\s/)[0])))) as string[][]).filter((x) => !!buscarEjercicio(x[0])).filter((x, i, l) => l.findIndex((y) => y[0] === x[0]) === i).map(([id, series, reps, veces]) => ({ id, series: String(series ?? "").slice(0, 4), reps: String(reps ?? "").slice(0, 12), veces: String(veces ?? "").slice(0, 24) }));
const de = (id: string) => buscarEjercicio(id)!;
const dosis = (i: Item) => [i.series && `${i.series} series`, i.reps && `${i.reps} repeticiones`, i.veces].filter(Boolean).join(", ") || "Cantidad por definir con su médica";

export default function Rehabilitar({ selector, region, foco, para, onQuitarFoco, visor, onSesion, onVer, onCompartir }: { selector: ReactNode; region: Region; foco: string[]; /** lesión desde la que se llegó */ para: string; onQuitarFoco: () => void; visor: () => Visor | null; onSesion: (v: boolean) => void; onVer: (m: string[], anim?: Ejercicio["anim"], mira?: [string, number]) => void; onCompartir: (texto: string) => void }) {
  const [vista, setVista] = useState<"Médica" | "Paciente">("Médica"), [aprob, setAprob] = usar<string[]>("kinova-aprobados", []), [guardado, setPlan] = usar<Item[]>("kinova-plan", []), [diario, setDiario] = usar<Record<string, Dia>>("kinova-diario", {});
  const [abierto, setAbierto] = useState(""), [codigo, setCodigo] = useState(""), [msg, setMsg] = useState(""), [fuente, setFuente] = useState<"Propuestos" | "Catálogo">("Propuestos"), [busca, setBusca] = useState(""), [tipo, setTipo] = useState<"Todos" | Ejercicio["tipo"]>("Todos"), [sesion, setSesion] = useState<Turno[] | null>(null), [compara, setCompara] = useState<Ejercicio | null>(null), hoy = fecha(), plan = useMemo(() => guardado.filter((i) => buscarEjercicio(i.id)), [guardado]);
  const lista = useMemo(() => { const q = busca.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(), l = (fuente === "Catálogo" ? CATALOGO : EJERCICIOS).filter((e) => (foco.length ? e.musculos.some((m) => foco.includes(m)) : e.region === region) && (tipo === "Todos" || e.tipo === tipo) && (!q || `${e.nombre} ${e.musculos.join(" ")} ${e.equipo ?? ""} ${e.tipo}`.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().includes(q))); return l; }, [region, foco, fuente, busca, tipo]);
  const abrir = (e: Ejercicio, el?: HTMLElement) => { if (el && abierto !== e.id) setTimeout(() => { const c = el.closest<HTMLElement>(".overflow-y-auto"); c?.scrollTo({ top: c.scrollTop + el.getBoundingClientRect().top - c.getBoundingClientRect().top - 2, behavior: "smooth" }); }, abierto ? 220 : 30); const n = abierto === e.id ? "" : e.id; setAbierto(n); if (n) onVer(e.musculos, e.anim); else onVer([]); };
  // si el ejercicio abierto deja de estar en la lista, el cuerpo también para
  const visible = vista === "Paciente" ? plan.some((i) => i.id === abierto) : lista.some((e) => e.id === abierto);
  useEffect(() => { if (abierto && !visible && !compara && !sesion) { setAbierto(""); onVer([]); } }, [abierto, visible, compara, sesion, onVer]);
  const anotar = (id: string, c: { hecho?: boolean; dolor?: number }) => setDiario((d) => ({ ...d, [hoy]: { ...d[hoy], [id]: { ...d[hoy]?.[id], ...c } } }));
  const cambiar = (id: string, c: Partial<Item>) => setPlan((p) => p.map((i) => (i.id === id ? { ...i, ...c } : i)));
  const campo = "h-11 w-full rounded-full bg-tinta/[.055] px-4 text-base";
  const pasos = (e: Ejercicio) => e.catalogo ? <p className="mt-2">{e.pasos[0]}</p> : <ol className="mt-2 list-decimal space-y-1 pl-5">{e.pasos.map((p) => <li key={p}>{p}</li>)}</ol>;
  const compartir = () => onCompartir(`Plan de ejercicios en casa\n\n${plan.map((i) => `• ${de(i.id).nombre}: ${dosis(i)}\n${de(i.id).pasos.map((p, k) => `  ${k + 1}. ${p}`).join("\n")}${REFERENCIA[i.id]?.cuidado ? `\n  Cuidado: ${REFERENCIA[i.id].cuidado}` : ""}`).join("\n\n")}\n\nSi un ejercicio aumenta el dolor, deténgase y avise a su médica.\n\nCódigo para abrirlo en Kinova: KINOVA:${codificar(plan)}`);
  const empezar = () => { const ts = plan.map((i): Turno => ({ e: de(i.id), series: Math.min(20, Math.max(1, parseInt(i.series) || 1)), reps: Math.min(200, Math.max(0, Number((i.reps.match(/\d+/g) ?? [0]).slice(0, 2).pop()) || 0)), desde: Number(/^(\d+) ?(?:a|-|–) ?\d/.exec(i.reps.trim())?.[1]) || 0, dosis: dosis(i) })); setAbierto(""); setSesion(ts); onSesion(true); };
  if (compara) return <Comparar e={compara} onVer={onVer} onCerrar={() => { onVer(compara.musculos, compara.anim); setCompara(null); onSesion(false); setTimeout(() => document.querySelector(".hoja [aria-expanded=true]")?.scrollIntoView({ block: "start" }), 380); }} />;
  if (sesion) return <Sesion turnos={sesion} visor={visor} onVer={onVer} onHecho={(id, dolor) => anotar(id, { hecho: true, dolor })} onSalir={() => { setSesion(null); onSesion(false); }} />;
  return (<>
    <h2 className="sr-only">Ejercicios</h2><div className="flex items-center"><Opciones nombre="Vista" de={[["Médica", "Médica"], ["Paciente", "Paciente"]]} valor={vista} onElegir={(v) => { setVista(v); setAbierto(""); onVer([]); }} />{vista === "Médica" && !foco.length && selector}</div>
    {vista === "Médica" ? (<>
      {foco.length > 0 ? <div className="mt-2 rounded-2xl bg-marca-clara/60 px-4 py-2.5"><div className="flex items-center justify-between gap-3"><p className="leading-snug font-semibold">Para {para}</p><button onClick={onQuitarFoco} className="min-h-10 shrink-0 font-semibold text-enlace">Ver todos</button></div><p className="text-[calc(14px*var(--t))] leading-snug text-tinta-2">Trabajan los músculos afectados. Un músculo sin ninguna señal no puede fortalecerse con ejercicio activo: decida según la exploración.</p></div>
        : <p className="mt-1 text-[calc(14px*var(--t))] leading-snug text-tenue">Apruebe un ejercicio para agregarlo al plan. El paciente solo ve lo que usted agrega.</p>}
      <div role="group" aria-label="Fuente" className="mt-3 flex gap-2">{(["Propuestos", "Catálogo"] as const).map((f) => <Chip key={f} activo={f === fuente} onClick={() => { setFuente(f); setAbierto(""); onVer([]); }}>{f}</Chip>)}</div>
      <div role="group" aria-label="Tipo de ejercicio" className="mt-2 flex gap-4">{(["Todos", "Movilidad", "Fuerza", "Estiramiento"] as const).map((x) => <button key={x} aria-pressed={tipo === x} onClick={() => { setTipo(x); }} className={`pestana min-h-10 text-[calc(15px*var(--t))] ${tipo === x ? "font-semibold text-marca-honda underline decoration-2 underline-offset-6" : "text-tenue"}`}>{x}</button>)}</div>
      {fuente === "Catálogo" && <input type="search" value={busca} onChange={(x) => setBusca(x.target.value)} placeholder="Buscar: banda, silla, glúteo" aria-label="Buscar ejercicio" className={`mt-3 ${campo}`} />}
      {!lista.length && <p className="mt-3">{foco.length ? "No hay ejercicios de este grupo para esos músculos. Busque en el catálogo." : "No hay ejercicios con esa búsqueda."}</p>}
      <ul className="mt-2">{lista.map((e) => { const ok = aprob.includes(e.id), it = plan.find((i) => i.id === e.id); return (
        <li key={e.id} className="border-b border-tinta/10 py-1">
          <button aria-expanded={abierto === e.id} onClick={(x) => abrir(e, x.currentTarget)} className="flex min-h-12 w-full flex-wrap items-center justify-between gap-x-3 py-1 text-left"><span className="min-w-[60%] flex-1"><span className="block leading-snug font-semibold">{e.nombre}</span><span className="block text-[calc(13px*var(--t))] text-tenue">{e.tipo}{e.catalogo ? "" : ` · ${posturaDe(e.id)}`}</span></span><span className="shrink-0 text-sm text-tinta-4">{it ? "En el plan" : ok ? "Aprobado" : "Por aprobar"}</span></button>
          <Pliegue abierto={abierto === e.id}>{() => <div className="pb-3"><p className="text-sm text-tinta-4">{e.equipo ? `${e.equipo}. ` : ""}{e.musculos.join(", ")}</p>{pasos(e)}<BotonComparar e={e} onClick={() => { setCompara(e); onSesion(true); }} />{REFERENCIA[e.id]?.cuidado && <p className="mt-2 rounded-xl bg-aviso/15 px-3 py-2 text-[calc(15px*var(--t))] leading-snug"><b>Cuidado:</b> {REFERENCIA[e.id].cuidado}</p>}<Sello id={`e:${e.id}`} />
            <div className="mt-3 flex flex-wrap gap-2"><Chip activo={ok} onClick={() => { setAprob(ok ? aprob.filter((x) => x !== e.id) : [...aprob, e.id]); if (ok) setPlan((p) => p.filter((i) => i.id !== e.id)); }}>{ok ? "Quitar aprobación" : "Aprobar"}</Chip>
              {ok && <Chip activo={!!it} onClick={() => setPlan((p) => (it ? p.filter((i) => i.id !== e.id) : [...p, { id: e.id, series: "", reps: "", veces: "" }]))}>{it ? "Quitar del plan" : "Agregar al plan"}</Chip>}</div>
            {it && <div className="mt-3 grid grid-cols-3 gap-2 text-sm"><label>Series<input inputMode="numeric" maxLength={4} value={it.series} onChange={(x) => cambiar(e.id, { series: x.target.value })} className={campo} /></label><label>Repeticiones<input maxLength={12} value={it.reps} onChange={(x) => cambiar(e.id, { reps: x.target.value })} className={campo} /></label><label>Frecuencia<input maxLength={24} placeholder="2 al día" value={it.veces} onChange={(x) => cambiar(e.id, { veces: x.target.value })} className={campo} /></label></div>}{it && REFERENCIA[e.id]?.reps && <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[calc(14px*var(--t))] text-tenue"><span>La fuente usa {REFERENCIA[e.id].series} de {REFERENCIA[e.id].reps}</span><Chip onClick={() => cambiar(e.id, { series: REFERENCIA[e.id].series, reps: REFERENCIA[e.id].reps })}>Usar esa cantidad</Chip></div>}
          </div>}</Pliegue>
        </li>); })}</ul>
      {plan.length > 0 && <button onClick={compartir} className={`mt-4 ${BOTON}`}>Enviar plan ({plan.length})</button>}
    </>) : (<>
      {plan.length > 0 && <button onClick={empezar} className={`mt-3 ${BOTON}`}>Empezar la rutina</button>}
      {plan.length ? <ul className="mt-2">{plan.map((i) => { const e = de(i.id), d = diario[hoy]?.[i.id] ?? {}; return (
        <li key={i.id} className="border-b border-tinta/10 py-3">
          <div className="flex items-center gap-3"><input type="checkbox" id={`h-${i.id}`} checked={!!d.hecho} onChange={(x) => anotar(i.id, { hecho: x.target.checked })} className="size-7 shrink-0 accent-bien" /><label htmlFor={`h-${i.id}`} className="flex-1"><span className="block font-bold">{e.nombre}</span><span className="text-sm text-tinta-4">{dosis(i)}</span></label><button className="min-h-11 px-2 text-sm underline" aria-expanded={abierto === e.id} onClick={() => abrir(e)}>{abierto === e.id ? "Cerrar" : "Cómo se hace"}</button></div>
          <Pliegue abierto={abierto === e.id}>{() => <>{pasos(e)}<BotonComparar paciente e={e} onClick={() => { setCompara(e); onSesion(true); }} />{REFERENCIA[e.id]?.cuidado && <p className="mt-2 rounded-xl bg-aviso/15 px-3 py-2 text-[calc(15px*var(--t))] leading-snug"><b>Cuidado:</b> {REFERENCIA[e.id].cuidado}</p>}</>}</Pliegue>
          {d.hecho && <label className="mt-2 block text-sm">Dolor al hacerlo: <b>{d.dolor ?? "sin anotar"}</b>{d.dolor !== undefined && " de 10"}<input type="range" min={0} max={10} value={d.dolor ?? 0} onChange={(x) => anotar(i.id, { dolor: +x.target.value })} onPointerUp={(x) => anotar(i.id, { dolor: +x.currentTarget.value })} className="fino" /></label>}
          {(d.dolor ?? 0) >= 7 && <p role="alert" className="rounded-lg bg-alerta-clara p-3 text-sm">Dolor alto. Deje este ejercicio por hoy y avise a su médica.</p>}
        </li>); })}</ul> : <p className="mt-3">Todavía no hay un plan. Pegue el código que le envió su médica.</p>}
      {plan.length > 0 && <><h3 className="mt-5 font-display text-lg font-bold">Últimos 7 días</h3><div className="mt-2 grid grid-cols-7 gap-1 text-center text-xs">{[6, 5, 4, 3, 2, 1, 0].map((k) => { const f = fecha(k), v = plan.filter((i) => diario[f]?.[i.id]?.hecho), dl = v.map((i) => diario[f][i.id].dolor).filter((x): x is number => x !== undefined); return <div key={f} className="rounded-lg bg-tinta/[.055] py-2"><div className="text-tinta-4">{k ? f.slice(8) : "Hoy"}</div><div className="mt-1 text-base font-bold">{v.length}/{plan.length}</div><div>{dl.length ? `Dolor ${Math.max(...dl)}` : "–"}</div></div>; })}</div></>}
      <label className="mt-5 block text-sm">Código del plan<input value={codigo} onChange={(x) => setCodigo(x.target.value)} placeholder="KINOVA:…" className={campo} /></label>
      <Chip className="mt-2" onClick={() => { try { const p = decodificar(codigo); if (!p.length) throw 0; setPlan(p); setCodigo(""); setMsg("Plan cargado."); } catch { setMsg("Ese código no es válido. Cópielo completo, desde KINOVA:"); } }}>Cargar plan</Chip><p role="status" className="mt-2 text-sm">{msg}</p>
    </>)}
  </>);
}
