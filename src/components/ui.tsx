import type { ButtonHTMLAttributes, ReactNode } from "react";
export function Chip({ activo, color, className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { activo?: boolean; color?: string }) {
  return <button {...p} aria-pressed={activo} style={color ? { boxShadow: `inset 0 0 0 2px ${color}` } : undefined}
    className={`relative min-h-9 rounded-full px-3.5 py-1 text-[calc(14.5px*var(--t))] transition-colors before:absolute before:-inset-1 ${activo ? "elegido bg-[#CFE4F3] font-semibold text-[#00466F]" : color ? "bg-white/80 font-semibold" : "bg-[#0B2A4A]/[.055] text-[#24405C]"} ${className}`} />;
}
export function Dato({ t, children }: { t: string; children: ReactNode }) {
  return <div className="border-b border-[#0B2A4A]/10 py-2.5"><div className="text-[calc(13px*var(--t))] text-[#4D637A]">{t}</div><div className="mt-0.5 leading-snug">{children}</div></div>;
}
/** Dato en una sola línea: nombre a la izquierda, valor a la derecha. */
export function Fila({ t, children }: { t: string; children: ReactNode }) {
  return <div className="fila flex gap-3 border-b border-[#0B2A4A]/10 py-2 text-[calc(15.5px*var(--t))] leading-snug last:border-0"><div className="w-[88px] shrink-0 pt-px text-[calc(13.5px*var(--t))] text-[#4D637A]">{t}</div><div className="min-w-0 flex-1">{children}</div></div>;
}
/** Selector de una opción entre pocas: una sola línea de texto, la elegida subrayada. */
export function Opciones<T extends string>({ nombre, de, valor, onElegir, className = "" }: { nombre: string; de: readonly (readonly [T, string])[]; valor: T; onElegir: (v: T) => void; className?: string }) {
  return <div role="group" aria-label={nombre} className={`flex gap-5 ${className}`}>{de.map(([v, n]) => <button key={v} aria-pressed={v === valor} onClick={() => onElegir(v)} className={`pestana relative min-h-10 text-[calc(16px*var(--t))] transition-colors after:absolute after:inset-x-0 after:bottom-1 after:h-[2.5px] after:origin-left after:rounded-full after:bg-[#0072B2] after:transition-transform after:duration-300 ${v === valor ? "font-semibold after:scale-x-100" : "text-[#4D637A] after:scale-x-0"}`}>{n}</button>)}</div>;
}
/** Selector compacto que abre la lista del teléfono. */
export function Lista<T extends string>({ nombre, de, valor, onElegir }: { nombre: string; de: readonly (readonly [T, string])[]; valor: T; onElegir: (v: T) => void }) {
  return <label className="relative ml-auto flex h-9 shrink-0 items-center rounded-full bg-[#0B2A4A]/[.055] pr-7 pl-3.5 text-[calc(14.5px*var(--t))] font-medium">{de.find(([v]) => v === valor)?.[1]}<svg width="12" height="12" viewBox="0 0 12 12" className="absolute right-2.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m2.5 4.5 3.5 3.5 3.5-3.5" /></svg><select aria-label={nombre} value={valor} onChange={(e) => onElegir(e.target.value as T)} className="absolute -inset-1 cursor-pointer text-base opacity-0">{de.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label>;
}
const TRAZO = {
  Explorar: "M12 3.2a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6ZM5 10.2c2.4.9 4.6 1.2 7 1.2s4.6-.3 7-1.2M9.3 11.2V21M14.7 11.2V21M9.3 15.6h5.4",
  Lesión: "M13.2 2.8 5.5 13.4h5.3l-1 7.8 8.7-11.6h-5.8l.5-6.8Z",
  Rehabilitar: "M3 9.5v5M6.2 7v10M17.8 7v10M21 9.5v5M6.2 12h11.6",
  Estudiar: "M12 6.5C10 5 7 4.5 3.5 4.8v13.4c3.5-.3 6.5.2 8.5 1.7 2-1.5 5-2 8.5-1.7V4.8C17 4.5 14 5 12 6.5Zm0 0v13.4",
  girar: "M4 12a8 8 0 0 1 13.7-5.6L20 8.7M20 4v4.7h-4.7M20 12a8 8 0 0 1-13.7 5.6L4 15.3M4 20v-4.7h4.7",
  nervio: "M12 2.8v6.7M12 9.5c0 3-5.5 3-5.5 7M12 9.5c0 3 5.5 3 5.5 7M12 9.5V21M6.5 16.5 4.5 20M6.5 16.5l1.7 3.7M17.5 16.5l2 3.5M17.5 16.5l-1.7 3.7",
  nombres: "M4 4.5h8.2L20 12.3 12.3 20 4 11.7V4.5ZM8 8.5h.01",
  acceso: "M12 3a1.6 1.6 0 1 0 0 3.2A1.6 1.6 0 0 0 12 3ZM4.5 8.6c2.6.9 5 1.300 7.500 1.300s4.900-.4 7.500-1.300M12 9.900v4.300M8.300 20.500 12 14.200l3.700 6.300", izq: "M5 12a7 7 0 1 0 2.300-5.200L5 9M5 4.500V9h4.500", der: "M19 12a7 7 0 1 1-2.300-5.200L19 9M19 4.500V9h-4.500", mas: "M12 5v14M5 12h14", menos: "M5 12h14",
  listo: "m5.5 12.5 4.3 4.3L18.8 7.7",
  pausa: "M8.5 5.5v13M15.5 5.5v13",
  play: "M8 5.2v13.6L19 12 8 5.2Z",
  atras: "M14.5 5 7.5 12l7 7", siguiente: "m9.5 5 7 7-7 7", buscar: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM15.5 15.5 20.5 20.5", cerrar: "M6 6l12 12M18 6 6 18",
  dentro: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM9 9.3h.01M14.7 8.7h.01M9.7 14.7h.01M15 14.3h.01M12 11.8h.01", cortar: "M4 20 20 4M7.5 4.5l4 4M12.5 15.5l4 4", mover: "M5 19c0-8 5-13 13-13M14 2.5 18.5 6 14.5 10", cerca: "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5",
} as const;
export type NombreIcono = keyof typeof TRAZO;
export function Icono({ n, t = 24, grueso = 1.9 }: { n: NombreIcono; t?: number; grueso?: number }) { return <svg width={t} height={t} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={n === "dentro" ? 2.2 : grueso} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={TRAZO[n]} /></svg>; }
export function Redondo({ n, nombre, className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { n: NombreIcono; nombre: string }) { return <button {...p} aria-label={nombre} className={`grid size-10 shrink-0 place-items-center rounded-full bg-[#0B2A4A]/[.055] ${className}`}><Icono n={n} t={20} /></button>; }
/** Encabezado de una ficha: arriba, volver con el nombre del sitio al que lleva; debajo, el título a todo el ancho. */
export function Cabeza({ titulo, nota, volver, onVolver, children }: { titulo: string; nota?: ReactNode; volver: string; onVolver: () => void; children?: ReactNode }) {
  const d = volver.replace(/^Volver a (los |las |la |el )?/, ""), destino = d.charAt(0).toUpperCase() + d.slice(1);
  return <div><div className="flex min-h-9 items-center justify-between gap-3"><button aria-label={volver} onClick={onVolver} className="relative -ml-1.5 flex min-h-9 items-center gap-0.5 pr-3 text-[calc(16px*var(--t))] font-semibold text-[#00629B] before:absolute before:-inset-x-2 before:-inset-y-1.5"><Icono n="atras" t={21} grueso={2.3} />{destino}</button>{children}</div><h2 className="titulo mt-0.5">{titulo.replace("cleidomastoideo", "cleido\u00ADmastoideo")}</h2>{nota && <div className="mt-0.5 text-[calc(14.5px*var(--t))] leading-snug text-[#4D637A]">{nota}</div>}</div>;
}
/** Acción redonda con su nombre debajo. */
export function Accion({ n, children, activo, principal, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { n: NombreIcono; activo?: boolean; principal?: boolean }) { return <button {...p} aria-pressed={activo} className="group flex flex-1 flex-col items-center gap-1.5 text-[calc(12.5px*var(--t))] leading-tight text-[#24405C]"><span className={`grid size-13 place-items-center rounded-full transition group-active:scale-92 ${principal ? "bg-[#0072B2] text-white" : activo ? "bg-[#CFE4F3] text-[#00466F]" : "bg-[#0B2A4A]/[.055]"}`}><Icono n={n} t={23} grueso={1.7} /></span>{children}</button>; }
/** Paso anterior y siguiente, a los lados del texto. */
export const BOTON = "min-h-12 w-full rounded-full bg-[#0072B2] px-5 text-[calc(16px*var(--t))] font-semibold text-white transition active:scale-[.98] disabled:opacity-45";
export const BOTON2 = "min-h-12 w-full rounded-full bg-[#0B2A4A]/[.055] px-5 text-[calc(16px*var(--t))] font-semibold transition active:scale-[.98]";
