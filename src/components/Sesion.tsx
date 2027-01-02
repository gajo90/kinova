import { useEffect, useRef, useState } from "react";
import type { Ejercicio } from "../data/ejercicios";
import { REFERENCIA } from "../data/referencias";
import type { Visor } from "../escena/visor";
import Comparar, { BotonComparar } from "./Comparar";
import { BOTON, BOTON2 } from "./ui";
export type Turno = { e: Ejercicio; series: number; /** cuántas por serie; 0 si la médica no lo indicó con un número */ reps: number; dosis: string };
/** Sesión guiada: el cuerpo marca el ritmo y cuenta; al terminar cada ejercicio se anota el dolor. */
export default function Sesion({ turnos, visor, onVer, onHecho, onSalir }: { turnos: Turno[]; visor: () => Visor | null; onVer: (m: string[], anim?: Ejercicio["anim"], mira?: [string, number]) => void; onHecho: (id: string, dolor: number) => void; onSalir: () => void }) {
  const [i, setI] = useState(0), [serie, setSerie] = useState(1), [n, setN] = useState(0), [fase, setFase] = useState<"ver" | "hacer" | "descanso" | "dolor" | "alto" | "fin">("ver"), [hechos, setHechos] = useState(0), [compara, setCompara] = useState(false), t = turnos[i], antes = useRef(0), titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (fase === "ver" || fase === "hacer") onVer(t.e.musculos, t.e.anim); else onVer(t.e.musculos); }, [i, fase === "ver" || fase === "hacer"]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => onVer([]), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { titulo.current?.focus({ preventScroll: true }); }, [i, fase]);
  // cada vuelta completa del cuerpo cuenta una repetición
  useEffect(() => { if (fase !== "hacer" || !t.e.anim) return; const v0 = visor(); if (v0 && !v0.parado) v0.fase = 0; antes.current = 0; const id = setInterval(() => { const v = visor(); if (!v || v.parado) return; if (v.fase < antes.current - 0.5) setN((x) => x + 1); antes.current = v.fase; }, 90); return () => clearInterval(id); }, [fase, i, serie, t, visor]);
  useEffect(() => { if (fase === "hacer" && t.reps > 0 && n >= t.reps) setFase(serie < t.series ? "descanso" : "dolor"); }, [n, fase, serie, t]);
  const sigue = () => { if (i + 1 < turnos.length) { setI(i + 1); setSerie(1); setN(0); setFase("ver"); } else setFase("fin"); };
  const acabar = () => (serie < t.series ? setFase("descanso") : setFase("dolor"));
  const anota = (d: number) => { onHecho(t.e.id, d); setHechos((h) => h + 1); if (d >= 7) setFase("alto"); else sigue(); };
  const cuidado = REFERENCIA[t.e.id]?.cuidado, h = "titulo outline-none";
  if (compara) return <Comparar e={t.e} onVer={onVer} onCerrar={() => { onVer(t.e.musculos, t.e.anim); setCompara(false); }} />;
  return <div data-bajo="">
    {fase !== "fin" && <div className="flex items-center justify-between gap-3 text-[calc(14px*var(--t))] text-tenue"><span>Ejercicio {i + 1} de {turnos.length}</span><button onClick={onSalir} className="toque min-h-10 px-1 font-semibold text-enlace">Salir</button></div>}
    {fase === "ver" && <><h2 ref={titulo} tabIndex={-1} className={h}>{t.e.nombre}</h2><p className="text-[calc(15px*var(--t))] text-tenue">{t.dosis}</p>{t.e.catalogo ? <p className="mt-2">{t.e.pasos[0]}</p> : <ol className="mt-2 list-decimal space-y-1 pl-5 leading-snug">{t.e.pasos.map((p) => <li key={p}>{p}</li>)}</ol>}{cuidado && <p className="mt-2 rounded-xl bg-aviso/15 px-3 py-2 text-[calc(15px*var(--t))] leading-snug"><b>Cuidado:</b> {cuidado}</p>}<BotonComparar paciente e={t.e} onClick={() => setCompara(true)} /><button className={`mt-3 ${BOTON}`} onClick={() => { setN(0); setFase("hacer"); }}>Empezar</button></>}
    {fase === "hacer" && <><h2 ref={titulo} tabIndex={-1} className={h}>{t.e.nombre}</h2><div className="mt-1 flex items-end justify-between gap-3"><p className="leading-none" aria-live="polite"><span className="font-display text-[calc(44px*min(var(--t),1.3))] font-bold tabular-nums">{n}</span><span className="text-[calc(17px*var(--t))] text-tenue">{t.reps ? ` de ${t.reps}` : " hechas"}</span></p><p className="pb-1 text-[calc(15px*var(--t))]">Serie {serie} de {t.series}</p></div><p className="mt-1 text-[calc(14.5px*var(--t))] leading-snug text-tenue">{t.e.anim ? "Siga el ritmo del cuerpo. Si va más lento, pause o toque Lento." : "Toque Una más cada vez que complete un movimiento."}</p><div className="mt-3 flex gap-2"><button className={BOTON2} onClick={() => setN(n + 1)}>Una más</button><button className={BOTON} onClick={acabar}>Terminé la serie</button></div></>}
    {fase === "descanso" && <><h2 ref={titulo} tabIndex={-1} className={h}>Descanse</h2><p className="mt-1">Va por la serie {serie} de {t.series}. Siga cuando se sienta listo.</p><div className="mt-3 flex gap-2"><button className={BOTON2} onClick={() => setFase("dolor")}>No hacer más series</button><button className={BOTON} onClick={() => { setSerie(serie + 1); setN(0); setFase("hacer"); }}>Siguiente serie</button></div></>}
    {fase === "dolor" && <><h2 ref={titulo} tabIndex={-1} className={h}>¿Cuánto le dolió?</h2><p className="text-[calc(14.5px*var(--t))] text-tenue">0 es nada. 10 es el peor dolor.</p><div role="group" aria-label="Dolor de 0 a 10" className="mt-2 grid grid-cols-6 gap-1.5">{Array.from({ length: 11 }, (_, d) => <button key={d} onClick={() => anota(d)} className="min-h-12 rounded-xl bg-tinta/[.055] font-display text-[calc(18px*min(var(--t),1.3))] font-bold active:bg-marca-clara">{d}</button>)}</div></>}
    {fase === "alto" && <><h2 ref={titulo} tabIndex={-1} className={h}>Pare aquí por hoy</h2><p role="alert" className="mt-2 rounded-xl bg-alerta-clara px-3 py-2.5 leading-snug">El dolor fue alto. No repita este ejercicio y avise a su médica antes de seguir con la rutina.</p><button className={`mt-3 ${BOTON}`} onClick={onSalir}>Terminar</button></>}
    {fase === "fin" && <><h2 ref={titulo} tabIndex={-1} className={h}>Rutina terminada</h2><p className="mt-1">Hizo {hechos} de {turnos.length} {turnos.length === 1 ? "ejercicio" : "ejercicios"}. Quedó anotado en su semana.</p><button className={`mt-3 ${BOTON}`} onClick={onSalir}>Listo</button></>}
  </div>;
}
