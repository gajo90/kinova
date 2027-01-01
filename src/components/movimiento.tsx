import { useEffect, useRef, useState, type ReactNode } from "react";
/** Mantiene algo en pantalla mientras se despide. */
export function useSalida(visible: boolean, ms = 180) { const [queda, setQueda] = useState(visible); useEffect(() => { if (visible) { setQueda(true); return; } const t = setTimeout(() => setQueda(false), ms); return () => clearTimeout(t); }, [visible, ms]); return { montado: visible || queda, saliendo: !visible && queda }; }
/** Abre y cierra un bloque empujando la lista con suavidad. */
export function Pliegue({ abierto, children }: { abierto: boolean; children: () => ReactNode }) {
  const { montado, saliendo } = useSalida(abierto, 200), ultimo = useRef<ReactNode>(null); if (abierto) ultimo.current = children(); if (!montado) return null;
  return <div inert={saliendo} className={`pliegue ${saliendo ? "cierra" : ""}`}><div className="min-h-0 overflow-hidden">{ultimo.current}</div></div>;
}
/** Selector con el fondo que se desliza hasta lo elegido. */
export function Segmentos<T extends string>({ nombre, de, valor, onElegir, alto = "min-h-11" }: { nombre: string; de: readonly (readonly [T, string])[]; valor: T; onElegir: (v: T) => void; alto?: string }) {
  const i = Math.max(0, de.findIndex(([v]) => v === valor));
  return <div role="group" aria-label={nombre} className="relative isolate flex flex-1 rounded-full bg-tinta/[.055] p-1"><Fondo i={i} n={de.length} className="bg-tinta" />{de.map(([v, n]) => <button key={v} aria-pressed={v === valor} onClick={() => onElegir(v)} className={`${alto} min-w-0 flex-1 rounded-full text-[calc(15px*min(var(--t),1.25))] font-semibold transition-colors duration-200 ${v === valor ? "text-white" : "text-tinta-2"}`}>{n}</button>)}</div>;
}
/** el fondo que se mueve; va dentro de un contenedor con 4 px de borde */
export const Fondo = ({ i, n, className }: { i: number; n: number; className: string }) => <span aria-hidden="true" style={{ width: `calc((100% - 8px) / ${n})`, transform: `translateX(${i * 100}%)` }} className={`absolute inset-y-1 left-1 -z-1 rounded-full transition-[transform,opacity] duration-[260ms] ease-(--sale) motion-reduce:transition-none ${i < 0 ? "opacity-0" : ""} ${className}`} />;
