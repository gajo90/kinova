import { useEffect, useState } from "react";
import type { Visor } from "../escena/visor";
import { Icono } from "./ui";
/** Control de la repetición: pausar, ir lento, recorrerla con el dedo y cambiar el ángulo. */
export default function Reproductor({ visor, abajo, onVista }: { visor: () => Visor | null; abajo: number; onVista: (giro: number) => void }) {
  const [f, setF] = useState(0), [para, setPara] = useState(false), [lento, setLento] = useState(false);
  useEffect(() => { const t = setInterval(() => { const v = visor(); if (v) { setF(v.fase); setPara(v.parado); } }, 90); return () => clearInterval(t); }, [visor]);
  useEffect(() => { const v = visor(); if (v) v.ritmo = lento ? 0.35 : 1; return () => { const w = visor(); if (w) w.ritmo = 1; }; }, [lento, visor]);
  const boton = "min-h-10 rounded-full px-2.5 text-[calc(13px*var(--t))] transition-colors";
  return <div style={{ bottom: abajo }} className="vidrio absolute inset-x-2 flex h-12 items-center gap-1.5 rounded-full px-1 transition-[bottom] duration-[420ms] ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none md:inset-x-auto md:left-1/2 md:w-[28rem] md:-translate-x-1/2">
    <button aria-label={para ? "Reproducir" : "Pausar"} onClick={() => { const v = visor(); if (v) { v.parado = !para; setPara(!para); } }} className="grid size-10 shrink-0 place-items-center rounded-full bg-[#0072B2] text-white"><Icono n={para ? "play" : "pausa"} t={19} /></button>
    <input type="range" aria-label="Momento de la repetición" min={0} max={1} step={0.005} value={f} onChange={(e) => { const v = visor(); if (v) { v.parado = true; v.fase = +e.target.value; } setPara(true); setF(+e.target.value); }} className="fino min-w-0 flex-1 px-1" />
    <button aria-pressed={lento} onClick={() => setLento(!lento)} className={`${boton} ${lento ? "bg-[#CFE4F3] font-semibold text-[#00466F]" : "text-[#24405C]"}`}>Lento</button>
    {([["Frente", 0], ["Lado", 1.35], ["Atrás", Math.PI]] as const).map(([n, g]) => <button key={n} onClick={() => onVista(g)} className={`${boton} px-1.5! text-[#24405C]`}>{n}</button>)}
  </div>;
}
