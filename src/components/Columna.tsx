import { RAIZ, type Zona } from "../data/clinica";
import type { Region } from "../data/estudio";
/** Qué mueve sobre todo cada raíz, en una palabra, y entre qué vértebras sale. */
export const SALIDA: Record<string, [mueve: string, sale: string]> = {
  C5: ["Hombro", "Sale entre C4 y C5"], C6: ["Muñeca", "Sale entre C5 y C6"], C7: ["Codo", "Sale entre C6 y C7"], C8: ["Agarre", "Sale entre C7 y T1"], T1: ["Dedos", "Sale entre T1 y T2"],
  L2: ["Cadera", "Sale entre L2 y L3"], L3: ["Rodilla", "Sale entre L3 y L4"], L4: ["Tobillo", "Sale entre L4 y L5"], L5: ["D. gordo", "Sale entre L5 y S1"], S1: ["Puntillas", "Sale por el primer agujero del sacro"],
};
/** Vértebra vista desde arriba con sus dos raíces de color. */
const Vertebra = ({ color, si }: { color: string; si: boolean }) => (
  <svg viewBox="0 0 48 34" className="mx-auto h-[30px]" aria-hidden="true">
    <path d="M19.5 15.5C14 17 10 21 2.5 22.5M28.5 15.5C34 17 38 21 45.5 22.5" fill="none" stroke={color} strokeWidth={si ? 4.6 : 3.6} strokeLinecap="round" />
    <path d="M24 1.5c1.6 0 2.3 1.2 2.4 3l.3 3.1c2.700.6 4.800 1.500 6.600 2.800l5.500-.8c1.700-.2 2.500 1.800 1.200 2.900l-5.500 4.300c.5 1.300.7 2.500.7 4 0 6.300-4.900 11.700-11.200 11.700S12.800 27.100 12.800 20.800c0-1.500.2-2.700.7-4L8 12.500c-1.300-1.100-.5-3.100 1.200-2.900l5.500.8c1.800-1.300 3.900-2.200 6.600-2.800l.3-3.100c.1-1.800.800-3 2.400-3Z" fill={si ? "#fff" : "#F6EEDD"} stroke="#0B2A4A" strokeWidth="1.5" strokeLinejoin="round" />
    <ellipse cx="24" cy="14" rx="5.600" ry="3.700" fill="#0B2A4A" fillOpacity=".14" stroke="#0B2A4A" strokeWidth="1.200" /><ellipse cx="24" cy="14" rx="2.800" ry="1.700" fill="#E9C870" />
  </svg>);
/** Fila de cinco raíces: código, dibujo y lo que mueve. */
export default function Columna({ actual, region, onElegir }: { actual: string; region: Region; onElegir: (z: Zona | null) => void }) {
  return (
    <div role="group" aria-label={region === "pierna" ? "Raíces de la pierna" : "Raíces del brazo"} className="-mx-1 grid grid-cols-5 gap-1">
      {RAIZ.filter((z) => z.region === region).map((z) => { const si = actual === z.id; return (
        <button key={z.id} aria-pressed={si} aria-label={`Raíz ${z.id}, ${SALIDA[z.id][0].replace("D.", "dedo")}`} onClick={() => onElegir(z)} className={`min-w-0 rounded-2xl pt-1.5 pb-2 text-center transition active:scale-95 ${si ? "bg-[#CFE4F3]" : "bg-[#0B2A4A]/[.04]"}`}>
          <Vertebra color={z.color} si={si} />
          <span className="mt-0.5 block font-display text-[17px] leading-tight font-bold">{z.id}</span>
          <span className={`block text-[12px] leading-tight ${si ? "font-semibold text-[#00466F]" : "text-[#4D637A]"}`}>{SALIDA[z.id][0]}</span>
        </button>); })}
    </div>
  );
}
