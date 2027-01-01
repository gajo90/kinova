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
    <div ref={caja} className="absolute inset-0 touch-none" />
    {error ? <div role="alert" className="absolute inset-x-8 top-1/3 text-center"><p>{error}</p><button onClick={() => location.reload()} className="mt-4 min-h-11 rounded-full bg-white px-5 font-semibold shadow-sm">Volver a cargar</button></div> : !listo && (
      <div role="status" className="absolute inset-x-16 top-1/3 text-center text-sm text-[#24405C]">Preparando el cuerpo
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#BCCAD6]"><div className="h-full origin-left bg-[#0072B2] transition-transform" style={{ transform: `scaleX(${av})` }} /></div>
      </div>)}
  </>);
});
export default Escena;
