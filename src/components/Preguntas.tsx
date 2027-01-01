import { useEffect, useState } from "react";
import { CASOS, MUSCULOS as TODOS, type Region } from "../data/estudio";

type P = { texto: string; bien: string; opciones: string[]; nota: string; clave: string; musculo?: string };
const mix = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
const leer = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem("mio-peso") ?? "") || {}; } catch { return {}; } };

function nueva(casos: boolean, ultima: string, region: Region): P {
  const MUSCULOS = TODOS.filter((m) => m.region === region);
  if (casos) {
    const c = mix(CASOS.filter((c) => c[0] !== ultima))[0];
    return { texto: c[0], bien: c[1], opciones: mix([c[1], ...c[2]]), nota: c[3], clave: c[0] };
  }
  const peso = leer();
  const cola = MUSCULOS.flatMap((m) => (["raices", "nervio"] as const).map((k) => ({ m, k, id: m.nombre + (k === "raices" ? 2 : 1) }))).filter((x) => x.id !== ultima);
  let r = Math.random() * cola.reduce((s, x) => s + (peso[x.id] || 1), 0);
  const it = cola.find((x) => (r -= peso[x.id] || 1) <= 0) ?? cola[0];
  const bien = it.m[it.k];
  const malas = mix([...new Set(MUSCULOS.map((m) => m[it.k]))].filter((v) => v !== bien)).slice(0, 3);
  return { texto: it.k === "raices" ? `¿Qué raíces inervan: ${it.m.nombre}?` : `¿Qué nervio inerva: ${it.m.nombre}?`, bien, opciones: mix([bien, ...malas]), nota: `${it.m.nombre}: ${it.m.nervio}, ${it.m.raices}.`, clave: it.id, musculo: it.m.nombre };
}

export default function Preguntas({ casos, region, onMusculo }: { casos: boolean; region: Region; onMusculo: (nombre: string, respondida: boolean) => void }) {
  const [p, setP] = useState(() => nueva(casos, "", region));
  const [r, setR] = useState<string | null>(null);
  const [n, setN] = useState({ ok: 0, total: 0 });
  useEffect(() => { onMusculo(p.musculo ?? "", r !== null); }, [p, r, onMusculo]);
  const responder = (o: string) => {
    setR(o); const g = o === p.bien; setN({ ok: n.ok + +g, total: n.total + 1 });
    if (!casos) try { const w = leer(); w[p.clave] = g ? Math.max(0.25, (w[p.clave] || 1) / 2) : Math.min(8, (w[p.clave] || 1) * 3); localStorage.setItem("mio-peso", JSON.stringify(w)); } catch { /* sin almacenamiento */ }
  };
  return (
    <div>
      <p className="text-xs text-[#41586F]">Aciertos: {n.ok} de {n.total}</p>
      <p className="my-2 font-display text-xl leading-tight font-bold">{p.texto}</p>
      {p.opciones.map((o) => (
        <button key={o} disabled={r !== null} onClick={() => responder(o)}
          className={`my-1.5 block w-full rounded-2xl border-[1.5px] min-h-11 px-4 py-2 text-left ${r && o === p.bien ? "border-[#007A59] bg-[#DDF1EA]" : r === o ? "border-[#B3261E] bg-[#FADDD6]" : "border-transparent bg-[#0B2A4A]/[.055]"}`}>
          {r && o === p.bien ? "✓ " : r === o ? "✗ " : ""}{o}
        </button>
      ))}
      {r && (<><p className="my-2 text-sm">{p.nota}</p>
        <button className="mt-1 min-h-12 w-full rounded-full bg-[#0072B2] font-semibold text-white" onClick={() => { setP(nueva(casos, p.clave, region)); setR(null); }}>Siguiente</button></>)}<div data-corte="alto" />
    </div>
  );
}
