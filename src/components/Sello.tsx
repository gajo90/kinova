import { FICHAS, estadoDe, leerMarcas } from "../data/revision";
import { respaldoDe } from "../data/fuentes";
const fecha = (f: string) => new Date(`${f}T12:00`).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" });
export const Enlace = ({ nombre, url }: { nombre: string; url: string }) => <a href={url} target="_blank" rel="noreferrer" className="inline-block min-h-6 font-semibold text-[#00629B] underline underline-offset-2">{nombre}</a>;
/** Estado de revisión y fuente de una ficha, al pie de su contenido. */
export default function Sello({ id }: { id: string }) {
  const f = FICHAS.find((x) => x.id === id); if (!f) return null;
  const marcas = leerMarcas(), e = estadoDe(f, marcas), m = marcas[id], { fuente, notas, contrastar } = respaldoDe(id), n = Object.entries(notas), bien = e === "bien";
  return <div className="mt-4 text-[calc(13.5px*var(--t))] leading-snug text-[#4D637A]">
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1"><span className={`flex items-center gap-2 font-semibold ${bien ? "text-[#006B4E]" : e === "corregir" ? "text-[#A3341F]" : "text-[#34495F]"}`}><span aria-hidden="true" className={`grid size-5 place-items-center rounded-full text-[calc(12px*var(--t))] ${bien ? "bg-[#006B4E] text-white" : "border-[1.5px] border-current"}`}>{bien ? "✓" : e === "corregir" ? "!" : ""}</span>{bien ? `Revisada${m.por ? ` por ${m.por}` : ""}, ${fecha(m.f)}` : e === "corregir" ? "En corrección" : "Por confirmar"}</span><span aria-hidden="true">·</span><span>{fuente ? <>{contrastar ? "Contrastar en" : "Según"} <Enlace {...fuente} /></> : "Todavía sin fuente"}</span></p>
    {n.length > 0 && <ul className="mt-1">{n.map(([c, t]) => <li key={c}><b className="font-semibold">{c}:</b> {t}</li>)}</ul>}
  </div>;
}
