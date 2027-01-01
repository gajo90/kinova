import { ajustar, useAjustes, type Ajustes } from "../ajustes";
import { Cabeza, Chip } from "./ui";
const Interruptor = ({ t, d, v, onCambio }: { t: string; d: string; v: boolean; onCambio: (v: boolean) => void }) => (
  <button role="switch" aria-checked={v} onClick={() => onCambio(!v)} className="flex min-h-14 w-full items-center justify-between gap-4 border-b border-[#0B2A4A]/10 py-2.5 text-left"><span><span className="block text-[calc(16px*var(--t))] font-semibold">{t}</span><span className="block text-[calc(14px*var(--t))] leading-snug text-[#4D637A]">{d}</span></span>
    <span aria-hidden="true" className={`palanca relative h-8 w-13 shrink-0 rounded-full transition-colors ${v ? "bg-[#0072B2]" : "bg-[#5F7387]"}`}><span className={`absolute top-1 left-1 size-6 rounded-full bg-white transition-transform ${v ? "translate-x-5" : ""}`} /></span></button>);
const TAM: [Ajustes["texto"], string][] = [[0, "Como el teléfono"], [1, "Normal"], [1.3, "Grande"], [1.6, "Muy grande"], [2, "Doble"]];
export default function Accesibilidad({ onCerrar }: { onCerrar: () => void }) {
  const a = useAjustes();
  return <><Cabeza titulo="Accesibilidad" volver="Volver al cuerpo" onVolver={onCerrar} />
    <h3 className="mt-5 text-[calc(16px*var(--t))] font-semibold">Tamaño del texto</h3><div role="group" aria-label="Tamaño del texto" className="mt-2 flex flex-wrap gap-2">{TAM.map(([v, n]) => <Chip key={v} activo={a.texto === v} onClick={() => ajustar({ texto: v })}>{n}</Chip>)}</div>
    <div className="mt-4"><Interruptor t="Botones para girar y acercar" d="Mueve el cuerpo sin arrastrar ni pellizcar." v={a.botones} onCambio={(v) => ajustar({ botones: v })} />
      <Interruptor t="Más contraste" d="Texto más oscuro y bordes en los botones." v={a.contraste} onCambio={(v) => ajustar({ contraste: v })} />
      <Interruptor t="Menos movimiento" d="Detiene pulsos, animaciones y giros de cámara. Los gestos se reproducen solo si tocas reproducir." v={a.calma} onCambio={(v) => ajustar({ calma: v })} /></div>
    <h3 className="mt-5 text-[calc(16px*var(--t))] font-semibold">Con teclado</h3><p className="mt-1 text-[calc(14.5px*var(--t))] leading-snug text-[#34495F]">Con el foco en el cuerpo: las flechas lo giran, + y − lo acercan o alejan, Inicio vuelve a la vista completa. Escape retrocede.</p></>;
}
