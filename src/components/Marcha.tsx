import { useEffect, useState } from "react";
import { BASTON_TEXTO, CAIDO, faseDe, FASES, FUENTE_ANGULOS, FUENTE_BASTON, FUENTE_CAIDO2, FUENTE_MARCHA, SIN_SENAL } from "../data/marcha";
import type { Visor } from "../escena/visor";
import Sello, { Enlace } from "./Sello";
import { Segmentos } from "./movimiento";
import { Cabeza, Chip } from "./ui";
type Caso = "sano" | "caido";
/** Un paso completo de la pierna derecha: la fase sigue al cuerpo y el cuerpo sigue a la fase que se toca. */
export default function Marcha({ caso, baston, onCaso, volver, visor, onMusculo, onVolver }: { caso: Caso; baston: boolean; onCaso: (c: Caso, baston: boolean) => void; volver: string; visor: () => Visor | null; onMusculo: (nombre: string) => void; onVolver: () => void }) {
  const [id, setId] = useState(FASES[0].id), x = FASES.find((q) => q.id === id)!, mal = caso === "caido", sinSenal = mal ? x.trabajan.filter(([m]) => SIN_SENAL.includes(m)) : [];
  useEffect(() => { const t = setInterval(() => { const v = visor(); if (v) setId(faseDe(v.fase).id); }, 90); return () => clearInterval(t); }, [visor]);
  return <>
    <Cabeza titulo="Cómo caminamos" volver={volver} onVolver={onVolver} />
    <div data-bajo="" className="pt-3 pb-1">
      <div className="mb-1 flex flex-wrap items-center gap-2"><div className="flex min-w-[62%] flex-1"><Segmentos nombre="Estado del nervio" alto="h-10" de={[["sano", "Sano"], ["caido", "Pie caído"]]} valor={caso} onElegir={(c) => onCaso(c, baston)} /></div><Chip activo={baston} aria-label="Con bastón" onClick={() => onCaso(caso, !baston)}>Bastón</Chip></div>
      <div role="group" aria-label="Fases del paso" className="flex gap-1">{FASES.map((q, i) => <button key={q.id} aria-label={`Fase ${i + 1}: ${q.nombre}`} aria-pressed={q.id === id} style={{ flexGrow: q.a - q.de }} onClick={() => { const v = visor(); if (v) { v.parado = true; v.fase = q.en / 100; } setId(q.id); }} className="toque h-9 min-w-7 basis-0 content-center"><span className={`block h-[6px] rounded-full transition-colors duration-200 ${q.id === id ? "bg-marca" : q.apoyo ? "bg-tinta/25" : "bg-tinta/12"}`} /></button>)}</div>
      <div className="flex justify-between text-[calc(12.5px*var(--t))] text-tenue" aria-hidden="true"><span>Pie en el suelo, 62 %</span><span>En el aire</span></div>
      <p className="mt-2 font-display text-[calc(19px*var(--t))] leading-tight font-semibold">{x.nombre}</p><p className="mt-0.5 min-h-[2.75em] leading-snug">{mal ? CAIDO[x.id] : x.que}</p>
    </div>
    <div data-corte="" />{baston && <p className="mt-2 text-[calc(14.5px*var(--t))] leading-snug">{BASTON_TEXTO}</p>}
    <h3 className="mt-3 font-display text-[calc(17px*var(--t))] font-semibold">Trabajan ahora</h3><p className="text-[calc(13.5px*var(--t))] text-tenue">Pierna derecha, en color vivo</p>
    <ul>{x.trabajan.map(([m, h]) => <li key={m}><button onClick={() => onMusculo(m)} className="flex min-h-12 w-full flex-col justify-center border-b border-tinta/10 py-1.5 text-left"><span className="font-semibold">{m}</span>{sinSenal.some(([q]) => q === m) ? <span className="text-[calc(14px*var(--t))] font-medium text-lesion-honda">Sin señal. Debería: {h.charAt(0).toLowerCase() + h.slice(1)}</span> : <span className="text-[calc(14px*var(--t))] text-tenue">{h}</span>}</button></li>)}</ul>
    <Sello id={mal ? "w:caido" : "w:marcha"} />
    <p className="mt-2 text-[calc(13px*var(--t))] leading-snug text-tenue">Marcha de ejemplo, no de un paciente, y más lenta que la real. El color dice cuándo trabaja cada músculo, no con cuánta fuerza. Músculos según <Enlace {...FUENTE_MARCHA} />. Ángulos para comparar en <Enlace {...FUENTE_ANGULOS} />{mal && <> y, con pie caído, <Enlace {...FUENTE_CAIDO2} /></>}.{baston && <> Bastón según <Enlace {...FUENTE_BASTON} />.</>}</p>
  </>;
}
