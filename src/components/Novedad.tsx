import { useEffect, useRef, useState } from "react";
import { Capacitor } from "@capacitor/core";
/** Actualización a distancia: avisa cuando hay una versión nueva ya descargada y solo la aplica si la persona lo pide. */
export default function Novedad() {
  const [lista, setLista] = useState<ServiceWorker | null>(null), pedida = useRef(false), [yendo, setYendo] = useState(false);
  useEffect(() => {
    if (Capacitor.isNativePlatform() || !import.meta.env.PROD || !("serviceWorker" in navigator)) return; const sw = navigator.serviceWorker; let reg: ServiceWorkerRegistration | undefined, ultima = Date.now();
    const ver = (r: ServiceWorkerRegistration) => { if (r.waiting && sw.controller) setLista(r.waiting); }, cambio = () => { if (pedida.current) location.reload(); };
    const revisar = () => { if (document.visibilityState === "visible" && reg && Date.now() - ultima > 60e3) { ultima = Date.now(); reg.update().catch(() => {}); } };
    // se registra tarde para no competir con la carga del cuerpo
    const t = setTimeout(() => { sw.register("./sw.js", { updateViaCache: "none" }).then((r) => { reg = r; ver(r); r.addEventListener("updatefound", () => { const n = r.installing; n?.addEventListener("statechange", () => { if (n.state === "installed") ver(r); }); }); }).catch(() => {}); }, sw.controller ? 4000 : 12000);
    const cada = setInterval(revisar, 5 * 60e3);
    sw.addEventListener("controllerchange", cambio); document.addEventListener("visibilitychange", revisar); return () => { clearTimeout(t); clearInterval(cada); sw.removeEventListener("controllerchange", cambio); document.removeEventListener("visibilitychange", revisar); };
  }, []);
  if (!lista) return null;
  return <div role="status" className="vidrio aparece absolute inset-x-2 top-[calc(68px+env(safe-area-inset-top))] z-20 mx-auto flex max-w-md items-center gap-2 rounded-full py-1.5 pr-1.5 pl-4"><span className="min-w-0 flex-1 text-[calc(14.5px*var(--t))] font-medium">Hay una versión nueva</span><button onClick={() => setLista(null)} className="min-h-10 px-3 text-[calc(14.5px*var(--t))] text-[#4D637A]">Luego</button><button disabled={yendo} onClick={() => { pedida.current = true; setYendo(true); lista.postMessage({ type: "SKIP_WAITING" }); setTimeout(() => location.reload(), 4000); }} className="min-h-10 rounded-full bg-[#0072B2] px-4 text-[calc(14.5px*var(--t))] font-semibold text-white">{yendo ? "Actualizando" : "Actualizar"}</button></div>;
}
