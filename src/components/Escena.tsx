import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { Visor, medida, type Estado, type Toque } from "../escena/visor";
export type { Capa, Enfoque, Estado, Toque, Vista } from "../escena/visor";
const Escena = forwardRef<Visor | null, { estado: Estado; onTocar: (t: Toque) => void }>(function Escena({ estado, onTocar }, ref) {
  const caja = useRef<HTMLDivElement>(null), v = useRef<Visor | null>(null), cb = useRef(onTocar); cb.current = onTocar;
  const [av, setAv] = useState(0), [listo, setListo] = useState(false), [error, setError] = useState(""), [vez, setVez] = useState(0), caidas = useRef<number[]>([]);
  useLayoutEffect(() => {
    try { v.current = new Visor(caja.current!, (t) => cb.current(t), setAv, () => setListo(true), (m) => { if (m !== "memoria") return setError(m);
      // el teléfono liberó la memoria gráfica: se vuelve a montar solo, salvo que pase una y otra vez
      const t = Date.now(); caidas.current = [...caidas.current.filter((x) => t - x < 60000), t]; medida.reinicios++; if (caidas.current.length > 3) return setError("El teléfono se quedó sin memoria gráfica. Cierra otras apps y vuelve a cargar."); setListo(false); setAv(0); setTimeout(() => setVez((n) => n + 1), 400); }); } catch { setError("Este dispositivo no permite ver 3D."); return; }
    if (import.meta.env.DEV || location.hash === "#prueba") (window as unknown as { visor: Visor | null }).visor = v.current;
    return () => { v.current?.soltar(); v.current = null; };
  }, [vez]);
  useImperativeHandle(ref, () => v.current!, [vez]);
  useEffect(() => { v.current?.pintar(estado); }, [estado, listo, vez]);
  return (<>
    <div ref={caja} id="cuerpo" role="application" tabIndex={0} aria-roledescription="modelo 3D" aria-label="Cuerpo humano en 3D. Flechas para girar, más y menos para acercar, Inicio para ver todo. Los músculos, nervios y raíces están también en el panel." className="absolute inset-0 touch-none outline-offset-[-4px]!"
      onKeyDown={(e) => { const w = v.current, k = e.key; if (!w || e.ctrlKey || e.metaKey || e.altKey) return; const g = ({ ArrowLeft: [-0.3, 0], ArrowRight: [0.3, 0], ArrowUp: [0, 0.2], ArrowDown: [0, -0.2] } as Record<string, [number, number]>)[k]; if (g) w.orbitar(...g); else if (k === "+" || k === "=") w.orbitar(0, 0, 0.8); else if (k === "-") w.orbitar(0, 0, 1.25); else if (k === "Home") w.vista("cuerpo", 0.3); else return; e.preventDefault(); }} />
    {error ? <div role="alert" className="absolute inset-x-8 top-1/3 text-center"><p>{error}</p><button onClick={() => location.reload()} className="mt-4 min-h-11 rounded-full bg-white px-5 font-semibold shadow-sm">Volver a cargar</button></div> : !listo && (
      <div role="status" className="absolute inset-x-16 top-1/3 text-center text-sm text-[#24405C]">Preparando el cuerpo
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#BCCAD6]"><div className="h-full origin-left bg-[#0072B2] transition-transform" style={{ transform: `scaleX(${av})` }} /></div>
      </div>)}
  </>);
});
export default Escena;
