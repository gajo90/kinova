import { useRef, useState } from "react";
import { abrirCopia, guardarArchivo, hacerCopia, restaurar, resumen, type Copia } from "../copia";
import { BOTON, BOTON2 } from "./ui";
export default function Copias() {
  const [msg, setMsg] = useState(""), [c, setC] = useState<Copia | null>(null), campo = useRef<HTMLInputElement>(null), txt = "text-[calc(14.5px*var(--t))] leading-snug text-tinta-3";
  const elegir = async (f?: File) => { if (campo.current) campo.current.value = ""; if (!f) return; setC(null); const x = f.size < 4e6 ? abrirCopia(await f.text().catch(() => "")) : null; if (x) { setC(x); setMsg(""); } else setMsg("Ese archivo no es una copia de Kinova o está dañado. No se cambió nada."); };
  return <><h3 className="mt-5 text-[calc(16px*var(--t))] font-semibold">Copia de seguridad</h3>
    <p className={`mt-1 ${txt}`}>En este teléfono: {resumen(hacerCopia())}. Si borra la app o cambia de teléfono, esto se pierde.</p>
    {c ? <div className="mt-3 rounded-2xl bg-marca-clara/60 px-4 py-3"><p className="leading-snug font-semibold">Copia{c.fecha ? ` del ${new Date(c.fecha).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" })}` : ""}</p><p className={txt}>Contiene: {resumen(c)}. Reemplaza el plan y las anotaciones de este teléfono. Las fichas revisadas se suman.</p>
      <div className="mt-3 flex gap-2"><button className={BOTON2} onClick={() => setC(null)}>Cancelar</button><button className={BOTON} onClick={() => { if (restaurar(c)) location.reload(); else { setC(null); setMsg("No hay espacio para recuperarla. Todo quedó como estaba."); } }}>Recuperar</button></div></div>
      : <div className="mt-3 flex gap-2"><button className={BOTON2} onClick={() => campo.current?.click()}>Recuperar</button><button className={BOTON} onClick={async () => setMsg(await guardarArchivo())}>Guardar copia</button></div>}
    <input ref={campo} type="file" accept="application/json,.json" aria-label="Archivo de la copia" tabIndex={-1} className="hidden" onChange={(x) => elegir(x.target.files?.[0])} />
    <p role="status" className={`mt-2 ${txt}`}>{msg}</p><p className="mt-1 text-[calc(13.5px*var(--t))] leading-snug text-tenue">El archivo incluye sus anotaciones de dolor. Guárdelo en un lugar privado.</p></>;
}
