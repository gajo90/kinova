import { useEffect, useState } from "react";
import { faseDe, FASES, FUENTE_ANGULOS, FUENTE_MARCHA } from "../data/marcha";
import type { Visor } from "../escena/visor";
import Sello, { Enlace } from "./Sello";
import { Cabeza } from "./ui";
/** Un paso completo de la pierna derecha: la fase sigue al cuerpo y el cuerpo sigue a la fase que se toca. */
export default function Marcha({ visor, onMusculo, onVolver }: { visor: () => Visor | null; onMusculo: (nombre: string) => void; onVolver: () => void }) {
  const [id, setId] = useState(FASES[0].id), x = FASES.find((q) => q.id === id)!;
  useEffect(() => { const t = setInterval(() => { const v = visor(); if (v) setId(faseDe(v.fase).id); }, 90); return () => clearInterval(t); }, [visor]);
  return <>
    <Cabeza titulo="Cómo caminamos" nota="Pierna derecha, en color vivo" volver="Cuerpo entero" onVolver={onVolver} />
    <div data-bajo="" className="pt-3 pb-1">
      <div role="group" aria-label="Fases del paso" className="flex gap-1">{FASES.map((q, i) => <button key={q.id} aria-label={`Fase ${i + 1}: ${q.nombre}`} aria-pressed={q.id === id} style={{ flexGrow: q.a - q.de }} onClick={() => { const v = visor(); if (v) { v.parado = true; v.fase = q.en / 100; } setId(q.id); }} className="toque h-9 min-w-7 basis-0 content-center"><span className={`block h-[6px] rounded-full transition-colors duration-200 ${q.id === id ? "bg-marca" : q.apoyo ? "bg-tinta/25" : "bg-tinta/12"}`} /></button>)}</div>
      <div className="flex justify-between text-[calc(12.5px*var(--t))] text-tenue" aria-hidden="true"><span>Pie en el suelo, 62 %</span><span>En el aire</span></div>
      <p className="mt-2 font-display text-[calc(19px*var(--t))] leading-tight font-semibold">{x.nombre}</p><p className="mt-0.5 min-h-[2.75em] leading-snug">{x.que}</p>
    </div>
    <div data-corte="" />
    <h3 className="mt-3 font-display text-[calc(17px*var(--t))] font-semibold">Trabajan ahora</h3>
    <ul>{x.trabajan.map(([m, h]) => <li key={m}><button onClick={() => onMusculo(m)} className="flex min-h-12 w-full flex-col justify-center border-b border-tinta/10 py-1.5 text-left"><span className="font-semibold">{m}</span><span className="text-[calc(14px*var(--t))] text-tenue">{h}</span></button></li>)}</ul>
    <Sello id="w:marcha" />
    <p className="mt-2 text-[calc(13px*var(--t))] leading-snug text-tenue">Marcha de ejemplo, no de un paciente, y más lenta que la real. El color dice cuándo trabaja cada músculo, no con cuánta fuerza. Músculos según <Enlace {...FUENTE_MARCHA} />. Ángulos para comparar en <Enlace {...FUENTE_ANGULOS} />.</p>
  </>;
}
