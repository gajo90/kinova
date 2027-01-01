import { RAIZ, type Zona } from "../data/clinica";
import type { Region } from "../data/estudio";
/** Selector de raíces: una fila de vértebras, cada una con su raíz de color. */
export default function Columna({ actual, region, onElegir }: { actual: string; region: Region; onElegir: (z: Zona | null) => void }) {
  return (
    <div role="group" aria-label="Raíces nerviosas" className="mt-3 grid grid-cols-5">
      {RAIZ.filter((z) => z.region === region).map((z) => { const si = actual === z.id; return (
        <button key={z.id} aria-pressed={si} aria-label={`Raíz ${z.id}`} onClick={() => onElegir(si ? null : z)} className="relative h-[72px]">
          <svg viewBox="0 0 70 72" className="absolute inset-0 m-auto h-full" aria-hidden="true">
            <path d="M35 34C35 50 42 54 42 70" fill="none" stroke={z.color} strokeWidth={si ? 7 : 4.5} strokeLinecap="round" />
            <path d="M10 13C14 8 19 11 24 9C31 7 39 7 46 9C51 11 56 8 60 13C62 18 57 21 56 25C55 31 59 34 55 38C49 41 41 39 35 39C29 39 21 41 15 38C11 34 15 31 14 25C13 21 8 18 10 13Z" fill={si ? "#0B2A4A" : "#FBF7EE"} stroke="#0B2A4A" strokeWidth="1.6" />
          </svg>
          <span className={`absolute inset-x-0 top-3 text-center font-display text-base font-extrabold ${si ? "text-white" : "text-[#0B2A4A]"}`}>{z.id}</span>
        </button>); })}
    </div>
  );
}
