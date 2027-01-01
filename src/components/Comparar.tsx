import { useEffect, useRef, useState } from "react";
import type { Ejercicio } from "../data/ejercicios";
import { ERROR, animMal } from "../data/errores";
import { BOTON2 } from "./ui";
type Ver = (m: string[], anim?: Ejercicio["anim"], mira?: [string, number]) => void;
/** Abre la comparación; no aparece si el ejercicio no tiene un error descrito. */
export const BotonComparar = ({ e, onClick }: { e: Ejercicio; onClick: () => void }) => (ERROR[e.id] && e.anim ? <button onClick={onClick} className={`mt-3 ${BOTON2}`}>Comparar con el error común</button> : null);
/** Forma correcta o error típico, desde el mismo ángulo. Ocupa poco para que se vea el cuerpo entero. */
export default function Comparar({ e, onVer, onCerrar }: { e: Ejercicio; onVer: Ver; onCerrar: () => void }) {
  const [mal, setMal] = useState(true), x = ERROR[e.id], titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => { titulo.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { const t = setTimeout(() => onVer(e.musculos, mal ? animMal(e) : e.anim, [x.vista, x.giro]), 60); return () => clearTimeout(t); }, [mal, e]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div data-bajo=""><div className="flex items-center justify-between gap-3"><h2 ref={titulo} tabIndex={-1} className="font-display text-[calc(18px*var(--t))] leading-tight font-semibold outline-none">{e.nombre}</h2><button onClick={onCerrar} className="toque min-h-10 shrink-0 px-1 font-semibold text-enlace">Volver</button></div>
    <div role="group" aria-label="Cómo se ve" className="mt-1 grid grid-cols-2 gap-1 rounded-full bg-tinta/[.055] p-1">{([[false, "Correcto"], [true, "Error común"]] as const).map(([m, n]) => <button key={n} aria-pressed={mal === m} onClick={() => setMal(m)} className={`min-h-11 rounded-full text-[calc(15px*min(var(--t),1.25))] font-semibold transition-colors ${mal === m ? "bg-tinta text-white" : "text-tinta-2"}`}>{n}</button>)}</div>
    <p aria-live="polite" className={`mt-2 rounded-xl px-3 py-2 text-[calc(15px*var(--t))] leading-snug ${mal ? "bg-lesion/15" : "bg-bien/12"}`}>{mal ? <><b>{x.falla}.</b></> : <><b>Así se hace.</b> {x.arregla}</>}</p></div>;
}
