import { useEffect, useRef, useState } from "react";
import { MUSCULOS, type Musculo, type Region } from "../data/estudio";
import { BOTON, BOTON2 } from "./ui";
import { NERVIO, RAIZ, musculosDe, nervioDe } from "../data/clinica";

type P = { texto: string; clave: string; valen: Musculo[]; fuerte: string };
const KEY = "kinova-tocar", leer = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(KEY) ?? "") || {}; } catch { return {}; } };
function nueva(region: Region, ultima: string): P {
  const ms = MUSCULOS.filter((m) => m.region === region), cola: P[] = ms.map((m) => ({ texto: "Toca el músculo", fuerte: m.nombre, clave: `n:${m.nombre}`, valen: [m] }));
  for (const z of [...NERVIO.filter((n) => n.id !== "Ciático"), ...RAIZ]) { const v = musculosDe(z); if (z.region === region && v.length) for (let i = 0; i < 2; i++) cola.push({ texto: z.tipo === "Nervio" ? "Toca un músculo que inerva el nervio" : "Toca un músculo que recibe la raíz", fuerte: z.id, clave: `z:${z.id}`, valen: v }); }
  // lo que se falla vuelve más seguido
  const peso = leer(), q = cola.filter((x) => x.clave !== ultima); let r = Math.random() * q.reduce((s, x) => s + (peso[x.clave] || 1), 0); return q.find((x) => (r -= peso[x.clave] || 1) <= 0) ?? q[0];
}
const minus = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
/** Estudio sobre el cuerpo: la respuesta es el músculo que se toca. */
export default function Tocar({ region, toque, onMostrar, onPista }: { region: Region; toque: { nombre: string; n: number }; onMostrar: (m: string) => void; onPista: (m: string) => string }) {
  const [p, setP] = useState(() => nueva(region, "")), [fin, setFin] = useState<{ bien: boolean; m: Musculo; tocado?: Musculo } | null>(null), [aviso, setAviso] = useState(""), [n, setN] = useState({ ok: 0, total: 0 }), visto = useRef(toque.n);
  const cerrar = (bien: boolean, m: Musculo, tocado?: Musculo) => { setFin({ bien, m, tocado }); setAviso(""); setN((x) => ({ ok: x.ok + +bien, total: x.total + 1 })); onMostrar(m.nombre); try { const w = leer(); w[p.clave] = bien ? Math.max(0.25, (w[p.clave] || 1) / 2) : Math.min(8, (w[p.clave] || 1) * 3); localStorage.setItem(KEY, JSON.stringify(w)); } catch { /* sin almacenamiento */ } };
  useEffect(() => {
    if (toque.n === visto.current) return; visto.current = toque.n; if (fin) return;
    const t = MUSCULOS.find((m) => m.nombre === toque.nombre); if (!t) return setAviso(toque.nombre ? `${toque.nombre} todavía no tiene ficha, no cuenta. Prueba con otro.` : "Ahí no hay un músculo. Acércate y prueba otra vez.");
    const bien = p.valen.includes(t); cerrar(bien, bien ? t : p.valen[0], t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toque]);
  const caja = useRef<HTMLDivElement>(null); useEffect(() => { if (p && (fin || n.total)) caja.current?.closest(".overflow-y-auto")?.scrollTo({ top: fin ? caja.current.offsetTop - caja.current.closest<HTMLElement>(".overflow-y-auto")!.offsetTop : 0 }); }, [p, fin, n.total]);
  const dato = (m: Musculo) => `${m.nombre}: ${minus(m.nervio)}${/XI par/.test(m.raices) ? "" : `, ${m.raices}`}.`;
  return (<div ref={caja}>
    <div className="flex items-baseline justify-between gap-3"><p className="leading-snug">{p.texto}</p><p className="shrink-0 text-sm text-[#4D637A]">{n.ok} de {n.total}</p></div><p className="titulo">{p.fuerte}</p>
    {!fin ? (<><p role="status" className="mt-2 min-h-6 leading-snug text-[#34495F]">{aviso || "Gira, pela con la barra y toca la respuesta."}</p>
      <div className="mt-3 flex gap-2"><button className={BOTON2} onClick={() => setAviso(onPista(p.valen[0].nombre))}>Pista</button><button className={BOTON2} onClick={() => cerrar(false, p.valen[0])}>No sé</button></div></>)
    : (<><div role="status" className={`mt-3 rounded-2xl px-4 py-2.5 text-[calc(15px*var(--t))] leading-snug ${fin.bien ? "bg-[#009E73]/15" : "bg-[#FF7A66]/15"}`}><p className="font-semibold">{fin.bien ? "Correcto" : fin.tocado ? `Tocaste ${minus(fin.tocado.nombre)}` : "Este es"}</p>{!fin.bien && fin.tocado && <p>{dato(fin.tocado)}</p>}<p className={fin.bien ? "" : "mt-1"}>{!fin.bien && fin.tocado ? "La respuesta: " : ""}{dato(fin.m)}</p>{p.valen.length > 1 && <p className="mt-1 text-[calc(15px*var(--t))]">También: {p.valen.filter((m) => m !== fin.m).slice(0, 4).map((m) => minus(m.nombre)).join(", ")}{p.valen.length > 5 ? " y más" : ""}.</p>}{fin.bien && !nervioDe(fin.m) && <p className="mt-1 text-[calc(15px*var(--t))]">{fin.m.funcion}.</p>}</div>
      <button className={`mt-3 ${BOTON}`} onClick={() => { setP(nueva(region, p.clave)); setFin(null); onMostrar(""); }}>Siguiente</button></>)}
  </div>);
}
