import { useEffect, useRef, useState } from "react";
import { Cine, type Acto } from "../escena/cine";
export default function VistaCine({ acto, fuerza, tapado }: { acto: Acto; fuerza: number; tapado: number }) {
  const caja = useRef<HTMLDivElement>(null), v = useRef<Cine | null>(null), [mal, setMal] = useState(false);
  useEffect(() => { try { v.current = new Cine(caja.current!); v.current.caida = () => setMal(true); } catch { setMal(true); } return () => { v.current?.soltar(); v.current = null; }; }, []);
  useEffect(() => { v.current?.tapar(tapado); }, [tapado]);
  useEffect(() => { v.current?.ir(acto); }, [acto]);
  useEffect(() => { v.current?.esfuerzo(fuerza); }, [fuerza]);
  return <div ref={caja} className="absolute inset-0 touch-none bg-[#050A1A]">{mal && <p role="alert" className="p-8 pt-24 text-white">No se pudo abrir esta vista en este dispositivo.</p>}</div>;
}
