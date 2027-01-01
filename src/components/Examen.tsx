import { useEffect, useRef, useState } from "react";
import { MUSCULOS } from "../data/estudio";
import type { Zona } from "../data/clinica";
import { FICHAS, estadoDe, leerMarcas } from "../data/revision";
import { armar, cerrar, historial, nombreTema, zonaDe, type Ambito, type Pregunta, type Registro, type Resultado } from "../data/examen";
import { BOTON, BOTON2, Lista, Redondo } from "./ui";

const LIMITE = 45, tiempo = (s: number) => (s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60} s`), fecha = (f: string) => { const [, m, d] = f.split("-"); return `${+d}/${+m}`; };
/** Examen de 10 preguntas sin corrección hasta el final. */
export default function Examen({ toque, onPregunta, onActivo, onRepasar }: { toque: { nombre: string; n: number }; /** músculo que se muestra y si hay que tocar */ onPregunta: (m: string, toca: boolean) => void; onActivo: (v: boolean) => void; onRepasar: (z: Zona) => void }) {
  const [ambito, setAmbito] = useState<Ambito>("todo"), [reloj, setReloj] = useState(true), [ps, setPs] = useState<Pregunta[]>([]), [i, setI] = useState(0), [res, setRes] = useState<Resultado[]>([]), [reg, setReg] = useState<Registro | null>(null), [elegido, setElegido] = useState(""), [aviso, setAviso] = useState(""), [queda, setQueda] = useState(LIMITE), [salir, setSalir] = useState(false), [hist, setHist] = useState(historial);
  const visto = useRef(toque.n), usado = useRef(0), caja = useRef<HTMLDivElement>(null), p = ps[i], dentro = !!p && !reg;
  useEffect(() => { onActivo(dentro); return () => onActivo(false); }, [dentro, onActivo]);
  useEffect(() => { caja.current?.closest(".overflow-y-auto")?.scrollTo({ top: 0 }); if (!dentro) { onPregunta("", false); return; } setElegido(""); setAviso(""); setQueda(LIMITE); usado.current = 0; visto.current = toque.n; onPregunta(p.musculo ?? "", !!p.valen);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, dentro, ps]);
  const empezar = (l = armar(ambito)) => { setPs(l); setI(0); setRes([]); setReg(null); setSalir(false); };
  const responder = (dada: string) => { const ok = p.valen ? p.valen.includes(dada) : dada === p.bien, r = [...res, { p, dada, ok, s: Math.min(usado.current, LIMITE * 4) }]; setRes(r); if (i + 1 < ps.length) setI(i + 1); else { setReg(cerrar(r, ambito)); setHist(historial()); } };
  const resp = useRef(responder); resp.current = responder;
  // el tiempo solo corre con la app a la vista
  useEffect(() => { if (!dentro || salir) return; let a = performance.now(); const t = setInterval(() => { const n = performance.now(), d = (n - a) / 1000; a = n; if (document.hidden || d > 2) return; usado.current += d; if (!reloj) return; const q = Math.max(0, LIMITE - usado.current); setQueda(q); if (q <= 0) resp.current(""); }, 200); return () => clearInterval(t); }, [dentro, i, reloj, salir]);
  useEffect(() => { if (toque.n === visto.current) return; visto.current = toque.n; if (!dentro || !p.valen || elegido) return; if (!MUSCULOS.some((m) => m.nombre === toque.nombre)) return setAviso(toque.nombre ? "Ese músculo no entra en el examen. Elige otro." : "Ahí no hay un músculo. Prueba otra vez."); setAviso(""); setElegido(toque.nombre); onPregunta(toque.nombre, true); }, [toque, dentro, p, elegido, onPregunta]);

  if (!p && !reg) { const u = hist.slice(-6), mk = leerMarcas(), faltan = FICHAS.filter((x) => estadoDe(x, mk) !== "bien").length; return (<div ref={caja}>
    <p className="titulo mt-1">Examen</p><p className="mt-1 text-[calc(16px*var(--t))] leading-snug text-tinta-3">10 preguntas: tocar el cuerpo, elegir la respuesta y casos. La corrección sale al final.</p>
    <div className="mt-3 flex min-h-11 items-center"><span>Zona</span><Lista<Ambito> nombre="Zona del examen" de={[["todo", "Todo"], ["brazo", "Brazo"], ["tronco", "Tronco"], ["pierna", "Pierna"]]} valor={ambito} onElegir={setAmbito} /></div>
    <label className="flex min-h-11 items-center justify-between">{LIMITE} segundos por pregunta<input type="checkbox" checked={reloj} onChange={(e) => setReloj(e.target.checked)} className="size-6 accent-marca" /></label>
    <button className={`mt-3 ${BOTON}`} onClick={() => empezar()}>Empezar</button>
    {u.length > 0 && <div className="mt-5"><h3 className="font-display text-[calc(17px*var(--t))] font-semibold">Últimos exámenes</h3><ol className="mt-2 flex gap-2">{u.map((r, k) => <li key={k} className="flex flex-1 flex-col items-center text-[calc(13px*var(--t))]" style={{ maxWidth: 64 }}><span className="font-semibold">{r.ok}/{r.n}</span><span className="mt-1 flex h-16 w-full items-end overflow-hidden rounded-lg bg-tinta/[.055]"><span className="w-full rounded-lg bg-marca" style={{ height: `${(100 * r.ok) / r.n}%` }} /></span><span className="mt-1 text-tenue">{fecha(r.f)}</span></li>)}</ol></div>}
    <p data-corte="" className="mt-4 text-[calc(13px*var(--t))] text-tenue">{faltan ? `Las preguntas salen de las fichas de la app. Faltan ${faltan} de ${FICHAS.length} por revisar.` : "Las preguntas salen de fichas ya revisadas."}</p>
  </div>); }

  if (reg) { const mal = res.filter((r) => !r.ok); return (<div ref={caja}>
    <div className="flex items-end justify-between gap-3 pt-1"><div><p className="text-[calc(15px*var(--t))] text-tenue">Resultado</p><p className="font-display text-[calc(44px*var(--t))] leading-none font-bold tabular-nums">{reg.ok}<span className="text-[calc(24px*var(--t))] text-tenue"> de {reg.n}</span></p></div><p className="pb-1 text-right text-[calc(15px*var(--t))] text-tenue">{tiempo(reg.s)}<br />{Math.round(reg.s / reg.n)} s por pregunta</p></div>
    {reg.temas.length > 0 ? <><h3 className="mt-4 font-display text-[calc(17px*var(--t))] font-semibold">Para repasar</h3><ul>{reg.temas.slice(0, 6).map(([t, n]) => { const z = zonaDe(t); return <li key={t} className="flex min-h-12 items-center justify-between gap-3 border-b border-tinta/10"><span><span className="block leading-tight font-medium">{nombreTema(t)}</span><span className="text-[calc(13px*var(--t))] text-tenue">{n === 1 ? "1 fallo" : `${n} fallos`}</span></span>{z && <button onClick={() => onRepasar(z)} className="min-h-10 shrink-0 text-[calc(15px*var(--t))] font-semibold text-enlace">Ver en el cuerpo</button>}</li>; })}</ul></> : <p className="mt-4 text-[calc(17px*var(--t))]">Todas bien. Prueba con otra zona.</p>}
    <div data-corte="" className="mt-4 flex gap-2">{mal.length > 0 && <button className={BOTON2} onClick={() => empezar(mal.map((r) => r.p))}>Repetir {mal.length === 1 ? "la fallada" : `las ${mal.length} falladas`}</button>}<button className={BOTON} onClick={() => { setPs([]); setReg(null); }}>Nuevo examen</button></div>
    <h3 className="mt-5 font-display text-[calc(17px*var(--t))] font-semibold">Tus respuestas</h3><ol>{res.map((r, k) => <li key={k} className="border-b border-tinta/10 py-2.5 text-[calc(15px*var(--t))] leading-snug"><p className="text-tenue">{r.p.texto}{r.p.fuerte ? <> <b className="text-tinta">{r.p.fuerte}</b></> : null}</p><p className={`mt-0.5 font-semibold ${r.ok ? "text-bien-hondo" : "text-alerta"}`}>{r.ok ? "✓ " : "✗ "}{r.dada || "Sin respuesta"}</p>{!r.ok && <p>Correcta: {r.p.bien}. {r.p.nota}</p>}</li>)}</ol>
  </div>); }

  return (<div ref={caja}>
    <div className="flex items-center gap-3"><div className="flex-1"><div className="flex justify-between text-[calc(14px*var(--t))] text-tenue tabular-nums"><span>Pregunta {i + 1} de {ps.length}</span>{reloj && <span className={queda < 10 ? "font-semibold text-alerta" : ""}>{Math.ceil(queda)} s</span>}</div><div className="mt-1.5 h-[3px] overflow-hidden rounded-full bg-tinta/12"><div className={`h-full origin-left ${queda < 10 && reloj ? "bg-lesion-viva" : "bg-marca"}`} style={{ transform: `scaleX(${reloj ? queda / LIMITE : (i + 1) / ps.length})` }} /></div></div><Redondo n="cerrar" nombre="Salir del examen" onClick={() => setSalir(true)} /></div>
    {salir ? <div className="mt-4"><p className="text-[calc(17px*var(--t))]">Si sales ahora, este examen no se guarda.</p><div className="mt-3 flex gap-2"><button className={BOTON2} onClick={() => { setPs([]); setSalir(false); }}>Salir</button><button className={BOTON} onClick={() => setSalir(false)}>Seguir</button></div></div>
    : (<div key={i} className="aparece"><p className={`mt-3 leading-snug ${p.fuerte ? "" : "text-[calc(17px*var(--t))] font-medium"}`}>{p.texto}</p>{p.fuerte && <p className="titulo">{p.fuerte}</p>}
      {p.valen ? (elegido ? <><p role="status" className="mt-2">¿Es este músculo?</p><div className="mt-3 flex gap-2"><button className={BOTON2} onClick={() => { setElegido(""); onPregunta("", true); }}>Cambiar</button><button className={BOTON} onClick={() => responder(elegido)}>Confirmar</button></div></> : <><p role="status" className="mt-2 leading-snug text-tinta-3">{aviso || "Gira, pela con la barra y toca la respuesta."}</p><button className={`mt-3 ${BOTON2}`} onClick={() => responder("")}>No sé</button></>)
      : <div className="mt-2">{p.opciones!.map((o) => <button key={o} onClick={() => responder(o)} className="my-1.5 block min-h-11 w-full rounded-2xl bg-tinta/[.055] px-4 py-2 text-left leading-snug transition active:scale-[.98]">{o}</button>)}<button onClick={() => responder("")} className="min-h-10 w-full text-[calc(15px*var(--t))] text-tenue">No sé</button></div>}<div data-corte={p.valen ? "" : "alto"} /></div>)}
  </div>);
}
