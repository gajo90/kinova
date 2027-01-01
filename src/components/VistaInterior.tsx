import { useEffect, useRef, useState } from "react";
import { Interior, type Nivel } from "../escena/interior";
export default function VistaInterior({ nivel, contraido, tapado }: { nivel: Nivel; contraido: boolean; tapado: number }) {
  const caja = useRef<HTMLDivElement>(null), v = useRef<Interior | null>(null), [mal, setMal] = useState(false);
  useEffect(() => { try { v.current = new Interior(caja.current!); v.current.caida = () => setMal(true); } catch { setMal(true); } return () => { v.current?.soltar(); v.current = null; }; }, []);
  useEffect(() => { v.current?.tapar(tapado); }, [tapado]);
  useEffect(() => { v.current?.ir(nivel); }, [nivel]);
  useEffect(() => { v.current?.contraccion(contraido ? 1 : 0); }, [contraido]);
  return <div ref={caja} className="absolute inset-0 touch-none" style={{ background: "radial-gradient(90% 60% at 45% 30%, #FAFCFD 0%, #E6EDF2 62%, #D3DEE6 100%)" }}>{mal && <p role="alert" className="p-8 pt-24">No se pudo abrir esta vista en este dispositivo.</p>}</div>;
}
