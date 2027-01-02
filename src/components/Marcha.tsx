import { useEffect, useState } from "react";
import { ACCIONES, faseEn, fallaDe, ORDEN, textoDe, type Caso } from "../data/diario";
import { BASTON_TEXTO, FUENTE_ANGULOS, FUENTE_BASTON, FUENTE_CAIDO2 } from "../data/marcha";
import type { Visor } from "../escena/visor";
import { Segmentos } from "./movimiento";
import Sello, { Enlace } from "./Sello";
import { Cabeza, Chip } from "./ui";
/** Un movimiento de cada día: la fase sigue al cuerpo y el cuerpo sigue a la fase que se toca. */
export default function Marcha({ caso, baston, onCaso, volver, todos, visor, onMusculo, onVolver }: { caso: Caso; baston: boolean; onCaso: (c: Caso, baston: boolean) => void; volver: string; /** deja pasar a los otros movimientos */ todos: boolean; visor: () => Visor | null; onMusculo: (nombre: string) => void; onVolver: () => void }) {
  const A = ACCIONES[caso], marcha = caso === "sano" || caso === "caido", [id, setId] = useState(A.fases[0].id), x = A.fases.find((q) => q.id === id) ?? A.fases[0], falla = fallaDe(caso);
  useEffect(() => { const t = setInterval(() => { const v = visor(); if (v) setId(faseEn(caso, v.fase).id); }, 90); return () => clearInterval(t); }, [visor, caso]);
  return <>
    <Cabeza titulo={A.nombre} volver={volver} onVolver={onVolver} />
    <div data-bajo="" className="pt-3 pb-1">
      {todos && <div role="group" aria-label="Movimiento" className="-mx-4 mb-2 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none]">{ORDEN.map((c) => <Chip key={c} className="shrink-0" activo={c === caso || (marcha && c === "sano")} onClick={(e) => { e.currentTarget.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); onCaso(c, false); }}>{ACCIONES[c].corto}</Chip>)}</div>}
      {marcha && <div className="mb-1 flex flex-wrap items-center gap-2"><div className="flex min-w-[62%] flex-1"><Segmentos nombre="Estado del nervio" alto="h-10" de={[["sano", "Sano"], ["caido", "Pie caído"]]} valor={caso as "sano" | "caido"} onElegir={(c) => onCaso(c, baston)} /></div><Chip activo={baston} aria-label="Con bastón" onClick={() => onCaso(caso, !baston)}>Bastón</Chip></div>}
      <div role="group" aria-label="Fases del movimiento" className="flex gap-1">{A.fases.map((q, i) => <button key={q.id} aria-label={`Fase ${i + 1}: ${q.nombre}`} aria-pressed={q.id === x.id} style={{ flexGrow: q.a - q.de }} onClick={() => { const v = visor(); if (v) { v.parado = true; v.fase = q.en / 100; } setId(q.id); }} className="toque h-9 min-w-7 basis-0 content-center"><span className={`block h-[6px] rounded-full transition-colors duration-200 ${q.id === x.id ? "bg-marca" : q.apoyo ? "bg-tinta/25" : "bg-tinta/12"}`} /></button>)}</div>
      <p className="font-display text-[calc(19px*var(--t))] leading-tight font-semibold">{x.nombre}{A.suelo && <span className="font-sans text-[calc(13.5px*var(--t))] font-normal text-tenue">{" "}{A.suelo[x.apoyo ? 0 : 1]}</span>}</p><p className="mt-0.5 min-h-[2.75em] leading-snug">{textoDe(caso, x)}</p>
    </div>
    <div data-corte="" />{baston && <p className="mt-2 text-[calc(14.5px*var(--t))] leading-snug">{BASTON_TEXTO}</p>}
    <h3 className="mt-3 font-display text-[calc(17px*var(--t))] font-semibold">Trabajan ahora</h3><p className="text-[calc(13.5px*var(--t))] text-tenue">{A.juntas ? "Las dos piernas" : "Pierna derecha, en color vivo"}</p>
    {x.trabajan.length ? <ul>{x.trabajan.map(([m, h]) => <li key={m}><button onClick={() => onMusculo(m)} className="flex min-h-12 w-full flex-col justify-center border-b border-tinta/10 py-1.5 text-left"><span className="font-semibold">{m}</span>{falla.includes(m) ? <span className="text-[calc(14px*var(--t))] font-medium text-lesion-honda">Sin señal. Debería: {h.charAt(0).toLowerCase() + h.slice(1)}</span> : <span className="text-[calc(14px*var(--t))] text-tenue">{h}</span>}</button></li>)}</ul> : <p className="mt-1">Nada que destacar: el cuerpo descansa.</p>}
    <Sello id={`w:${caso === "sano" ? "marcha" : caso}`} />
    <p className="mt-2 text-[calc(13px*var(--t))] leading-snug text-tenue">Movimiento de ejemplo, no de un paciente, y más lento que el real. El color dice cuándo trabaja cada músculo, no con cuánta fuerza. Fuentes: {A.fuentes.map((f, i) => <span key={f.url}>{i > 0 && ", "}<Enlace {...f} /></span>)}.{marcha && <> Ángulos para comparar en <Enlace {...FUENTE_ANGULOS} />{caso === "caido" && <> y, con pie caído, <Enlace {...FUENTE_CAIDO2} /></>}.</>}{baston && <> Bastón según <Enlace {...FUENTE_BASTON} />.</>}</p>
  </>;
}
