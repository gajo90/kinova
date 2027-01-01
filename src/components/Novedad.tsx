import { useSalida } from "./movimiento";
import { useEffect, useRef, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { avisado, comprobarSinRed, fijarSinRed, marcarAviso } from "../sinred";
/** Actualización a distancia: avisa cuando hay una versión nueva ya descargada y solo la aplica si la persona lo pide. */
export default function Novedad() {
  const [lista, setLista] = useState<ServiceWorker | null>(null), pedida = useRef(false), [yendo, setYendo] = useState(false), [guardada, setGuardada] = useState(false);
  useEffect(() => { if (!guardada) return; const t = setTimeout(() => setGuardada(false), 8000); return () => clearTimeout(t); }, [guardada]);
  useEffect(() => {
    if (Capacitor.isNativePlatform() || !import.meta.env.PROD || !("serviceWorker" in navigator)) { fijarSinRed(Capacitor.isNativePlatform() ? "lista" : "no"); return; } const sw = navigator.serviceWorker; let reg: ServiceWorkerRegistration | undefined, ultima = Date.now();
    const ver = (r: ServiceWorkerRegistration) => { if (r.waiting && sw.controller) setLista(r.waiting); }, cambio = () => { if (pedida.current) location.reload(); };
    const confirmar = async (fallo = false) => { const e = await comprobarSinRed(fallo); if (e !== "lista") { marcarAviso(false); return false; } if (!avisado()) { marcarAviso(true); setGuardada(true); navigator.storage?.persist?.().catch(() => {}); } return true; };
    const revisar = () => { if (document.visibilityState === "visible" && reg && Date.now() - ultima > 60e3) { ultima = Date.now(); reg.update().catch(() => {}); } };
    // se registra tarde para no competir con la carga del cuerpo
    const t = setTimeout(() => { sw.register("./sw.js", { updateViaCache: "none" }).then((r) => { reg = r; ver(r); const n = r.installing; if (r.active) confirmar(true).then((ok) => { /* faltan piezas: se suelta lo guardado para que se baje entero al abrir otra vez */ if (!ok && navigator.onLine && !r.installing && !r.waiting) r.unregister(); }); else n?.addEventListener("statechange", () => { if (n.state === "activated") confirmar(); else if (n.state === "redundant") confirmar(true); }); r.addEventListener("updatefound", () => { const n = r.installing; n?.addEventListener("statechange", () => { if (n.state === "installed") ver(r); }); }); }).catch(() => { confirmar(true); }); }, sw.controller ? 4000 : 12000);
    const cada = setInterval(revisar, 5 * 60e3);
    sw.addEventListener("controllerchange", cambio); document.addEventListener("visibilitychange", revisar); return () => { clearTimeout(t); clearInterval(cada); sw.removeEventListener("controllerchange", cambio); document.removeEventListener("visibilitychange", revisar); };
  }, []);
  const a1 = useSalida(guardada && !lista), a2 = useSalida(!!lista); const ultima = useRef(lista); if (lista) ultima.current = lista;
  if (a1.montado && !lista) return <div role="status" className={`vidrio ${a1.saliendo ? "despide" : "aparece"} absolute inset-x-2 top-[calc(68px+env(safe-area-inset-top))] z-20 mx-auto flex max-w-md items-center gap-2 rounded-full py-1.5 pr-1.5 pl-4`}><span className="min-w-0 flex-1 text-[calc(14.5px*var(--t))] font-medium">Lista para usar sin conexión</span><button onClick={() => setGuardada(false)} className="min-h-10 px-3 text-[calc(14.5px*var(--t))] text-tenue">Cerrar</button></div>;
  if (!a2.montado || !ultima.current) return null; const nueva = ultima.current;
  return <div role="status" className={`vidrio ${a2.saliendo ? "despide" : "aparece"} absolute inset-x-2 top-[calc(68px+env(safe-area-inset-top))] z-20 mx-auto flex max-w-md items-center gap-2 rounded-full py-1.5 pr-1.5 pl-4`}><span className="min-w-0 flex-1 text-[calc(14.5px*var(--t))] font-medium">Hay una versión nueva</span><button onClick={() => setLista(null)} className="min-h-10 px-3 text-[calc(14.5px*var(--t))] text-tenue">Luego</button><button disabled={yendo} onClick={() => { pedida.current = true; setYendo(true); nueva.postMessage({ type: "SKIP_WAITING" }); setTimeout(() => location.reload(), 4000); }} className="min-h-10 rounded-full bg-marca px-4 text-[calc(14.5px*var(--t))] font-semibold text-white">{yendo ? "Actualizando" : "Actualizar"}</button></div>;
}
