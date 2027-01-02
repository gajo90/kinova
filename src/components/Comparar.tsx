import { useEffect, useRef, useState } from "react";
import type { Ejercicio } from "../data/ejercicios";
import { ERROR, animMal } from "../data/errores";
import { aprobada } from "../data/revision";
import { Segmentos } from "./movimiento";
import { BOTON2 } from "./ui";
type Ver = (m: string[], anim?: Ejercicio["anim"], mira?: [string, number]) => void;
/** Abre la comparación; no aparece si el ejercicio no tiene un error descrito. */
export const BotonComparar = ({ e, paciente, onClick }: { e: Ejercicio; /** al paciente solo le llega lo ya revisado */ paciente?: boolean; onClick: () => void }) => { if (!ERROR[e.id] || !e.anim) return null; const ok = aprobada(`e:${e.id}`); if (paciente && !ok) return null;
  return <><button onClick={onClick} className={`mt-3 ${BOTON2}`}>Comparar con el error común</button>{!ok && <p className="mt-1.5 text-[calc(13.5px*var(--t))] leading-snug text-tenue">El paciente no ve esta comparación hasta que la ficha esté revisada.</p>}</>; };
/** Forma correcta o error típico, desde el mismo ángulo. Ocupa poco para que se vea el cuerpo entero. */
export default function Comparar({ e, onVer, onCerrar }: { e: Ejercicio; onVer: Ver; onCerrar: () => void }) {
  const [mal, setMal] = useState(true), x = ERROR[e.id], titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => { titulo.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { const t = setTimeout(() => onVer(e.musculos, mal ? animMal(e) : e.anim, [x.vista, x.giro]), 60); return () => clearTimeout(t); }, [mal, e]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div data-bajo=""><div className="flex items-center justify-between gap-3"><h2 ref={titulo} tabIndex={-1} className="font-display text-[calc(18px*var(--t))] leading-tight font-semibold outline-none">{e.nombre}</h2><button onClick={onCerrar} className="toque min-h-10 shrink-0 px-1 font-semibold text-enlace">Volver</button></div>
    <div className="mt-1 flex"><Segmentos nombre="Cómo se ve" de={[["bien", "Correcto"], ["mal", "Error común"]]} valor={mal ? "mal" : "bien"} onElegir={(v) => setMal(v === "mal")} /></div>
    <p aria-live="polite" className={`mt-2 rounded-xl px-3 py-2 text-[calc(15px*var(--t))] leading-snug ${mal ? "bg-lesion/15" : "bg-bien/12"}`}>{mal ? <><b>{x.falla}.</b> {e.id === "abrir" ? "El aro marca dónde está el fallo." : "La flecha muestra hacia dónde corregir."}</> : <><b>Así se hace.</b> {x.arregla}</>}</p></div>;
}
