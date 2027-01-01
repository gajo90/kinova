import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { gestoPanel } from "../ajustes";
export type Altura = "bajo" | "medio" | "alto";
const ORDEN: Altura[] = ["bajo", "medio", "alto"], ASA = 24;
/** Hoja flotante en el teléfono, tan alta como su contenido; columna lateral en pantallas anchas. Un elemento con `data-corte` marca hasta dónde se ve sin subirla; con valor "alto" puede ocupar más pantalla. */
export default function Panel({ altura, onAltura, onAlto, pie, clave, hondo, children }: { altura: Altura; onAltura: (a: Altura) => void; onAlto: (px: number) => void; pie: ReactNode; clave: string; /** qué tan adentro está esta pantalla: decide de qué lado entra */ hondo: number; children: ReactNode }) {
  const [m, setM] = useState({ todo: 400, corte: 400, tope: 0.46, bajo: 130, arriba: 0, vh: innerHeight }), movido = useRef(false), ini = useRef<{ y: number; h: number; x: number; t: number; v: number; ult: number } | null>(null), cuerpo = useRef<HTMLDivElement>(null), hoja = useRef<HTMLElement>(null);
  /** lo más alto que puede estar sin tapar los mandos que flotan sobre el cuerpo */
  const libre = m.vh - m.arriba * 1.7 - 74 - 200;
  const px = (a: Altura) => Math.round(Math.min(m.todo, a === "bajo" ? Math.min(m.bajo, libre) : a === "medio" ? Math.min(m.corte, m.vh * m.tope, libre) : m.vh - 150 - m.arriba)), alto = px(altura), visto = px(altura === "alto" ? "medio" : altura);
  useLayoutEffect(() => {
    const c = cuerpo.current!; c.parentElement!.scrollTop = 0; const medir = () => { const k = c.querySelector<HTMLElement>("[data-corte]"), b = c.querySelector<HTMLElement>("[data-bajo]"), t0 = c.getBoundingClientRect().top; setM((v) => { const n = { todo: c.offsetHeight + ASA, corte: (k ? k.getBoundingClientRect().top - t0 + 16 : c.offsetHeight) + ASA, tope: k?.dataset.corte === "alto" ? 0.62 : 0.46, bajo: b ? Math.round(b.getBoundingClientRect().bottom - t0) + ASA + 10 : 130, arriba: parseFloat(getComputedStyle(hoja.current!).scrollMarginTop) || 0, vh: innerHeight }; return Math.abs(n.todo - v.todo) + Math.abs(n.corte - v.corte) + Math.abs(n.vh - v.vh) + Math.abs(n.tope - v.tope) * 100 + Math.abs(n.bajo - v.bajo) < 2 ? v : n; }); };
    medir(); const o = new ResizeObserver(medir); o.observe(c); const fb = c.querySelector("[data-bajo]"); if (fb) o.observe(fb); addEventListener("resize", medir); return () => { o.disconnect(); removeEventListener("resize", medir); };
  }, [clave]);
  // al cambiar de pantalla, el foco pasa al título nuevo si el botón pulsado ya no existe; así el lector de pantalla lo anuncia
  const primera = useRef(true);
  useEffect(() => { const t = cuerpo.current!.querySelector<HTMLElement>("h2"); document.title = t?.textContent ? `${t.textContent.replace("\u00AD", "")} · Kinova` : "Kinova"; if (primera.current) { primera.current = false; return; } const r = requestAnimationFrame(() => { const e = document.activeElement; if (t && (!e || e === document.body || !e.isConnected)) { t.tabIndex = -1; t.focus({ preventScroll: true }); } }); return () => cancelAnimationFrame(r); }, [clave]);
  useEffect(() => { if (altura === "bajo") cuerpo.current!.parentElement!.scrollTop = 0; }, [altura]);
  useEffect(() => { onAlto(matchMedia("(min-width: 768px)").matches ? 0 : visto + parseFloat(getComputedStyle(hoja.current!).bottom) + 8); }, [visto, onAlto, m.vh]);
  // mientras el dedo está abajo, el panel es el dedo: se escribe la altura directamente, sin volver a pintar la app
  const agarrar = (x: number, y: number, hora: number) => { const h = hoja.current!.offsetHeight; ini.current = { x, y, h, t: hora, v: 0, ult: y }; movido.current = false; };
  const seguir = (y: number, ahora: number) => { const i = ini.current; if (!i) return; movido.current = true; gestoPanel.hasta = performance.now() + 250; const max = px("alto"), h = i.h + i.y - y; i.v = (i.ult - y) / Math.max(ahora - i.t, 8); i.t = ahora; i.ult = y; const e = hoja.current!.style; e.transition = "none"; e.height = `${h > max ? max + (h - max) * 0.2 : h < 96 ? 96 - (96 - h) * 0.2 : h}px`; };
  // al soltar: un golpe rápido manda en su dirección; si no, va a la altura más cercana. Un gesto cancelado vuelve a donde estaba
  const soltar = (hora: number, cancelado = false) => { const i = ini.current; ini.current = null; gestoPanel.hasta = 0; if (!i || !movido.current) return; const e = hoja.current!, h = e.offsetHeight, v = hora - i.t > 60 ? 0 : i.v, pasos = ORDEN.filter((a, k) => k === 0 || px(a) > px(ORDEN[k - 1]) + 4);
    const cerca = (l: Altura[]) => l.reduce((a, b) => (Math.abs(px(b) - h) < Math.abs(px(a) - h) ? b : a)); let va = altura;
    if (!cancelado) { const l = v > 0.35 ? pasos.filter((a) => px(a) > h) : v < -0.35 ? pasos.filter((a) => px(a) < h) : pasos; va = l.length ? cerca(l) : cerca(pasos); }
    e.style.transition = ""; void e.offsetHeight; e.style.height = ""; if (va !== altura) onAltura(va); };
  const gesto = useRef({ agarrar, seguir, soltar, altura }); gesto.current = { agarrar, seguir, soltar, altura };
  // desde el contenido también se arrastra: siempre si el panel no está abierto del todo, y hacia abajo cuando la lectura está al principio
  useEffect(() => () => { gestoPanel.hasta = 0; }, []);
  useEffect(() => { const c = cuerpo.current!.parentElement!; let modo: "" | "panel" | "leer" = "leer", x = 0, y = 0;
    const baja = (e: TouchEvent) => { if (modo === "panel") gesto.current.soltar(e.timeStamp, true); const d = e.touches[0]; x = d.clientX; y = d.clientY; modo = e.touches.length > 1 || (e.target as HTMLElement).closest("input, select") || matchMedia("(min-width: 768px)").matches ? "leer" : ""; };
    const mueve = (e: TouchEvent) => { const d = e.touches[0], dy = d.clientY - y, dx = d.clientX - x; if (modo === "leer") return;
      if (!modo) { if (Math.hypot(dx, dy) < 10) return; modo = Math.abs(dy) > Math.abs(dx) && e.cancelable && (gesto.current.altura !== "alto" || (c.scrollTop <= 0 && dy > 0)) ? "panel" : "leer"; if (modo === "leer") return; gesto.current.agarrar(d.clientX, d.clientY, e.timeStamp); }
      if (e.cancelable) e.preventDefault(); gesto.current.seguir(d.clientY, e.timeStamp); };
    const sube = (e: TouchEvent) => { if (modo === "panel") gesto.current.soltar(e.timeStamp, e.type === "touchcancel"); modo = "leer"; };
    c.addEventListener("touchstart", baja, { passive: true }); c.addEventListener("touchmove", mueve, { passive: false }); c.addEventListener("touchend", sube); c.addEventListener("touchcancel", sube);
    return () => { c.removeEventListener("touchstart", baja); c.removeEventListener("touchmove", mueve); c.removeEventListener("touchend", sube); c.removeEventListener("touchcancel", sube); };
  }, []);
  // qué hará la agarradera: las alturas que miden lo mismo cuentan como una sola
  const pasos = ORDEN.filter((a, k) => k === 0 || px(a) > px(ORDEN[k - 1]) + 4), mas = pasos.find((a) => px(a) > alto + 4), va: Altura | undefined = mas ?? (altura === "alto" && pasos.includes("medio") ? "medio" : pasos[0]), quieta = pasos.length < 2;
  const previa = useRef({ clave, hondo, entra: "aparece" }); if (previa.current.clave !== clave) previa.current = { clave, hondo, entra: hondo > previa.current.hondo ? "entra" : hondo < previa.current.hondo ? "vuelve" : "aparece" };
  return (<>
    <aside aria-label="Panel" ref={hoja} style={{ "--alto": `${alto}px` } as React.CSSProperties} className={`vidrio absolute inset-x-2 bottom-[calc(74px+env(safe-area-inset-bottom))] z-10 flex h-(--alto) flex-col overflow-hidden rounded-[28px] scroll-mt-[env(safe-area-inset-top)] md:static md:h-full md:w-[27rem] md:shrink-0 md:rounded-none md:pt-20 transition-[height] duration-[340ms] ease-(--sale) motion-reduce:transition-none`}>
      <button aria-label={mas ? "Subir panel" : "Bajar panel"} disabled={quieta} className="flex h-6 shrink-0 touch-none items-center justify-center md:hidden"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); agarrar(e.clientX, e.clientY, e.timeStamp); }}
        onPointerMove={(e) => { const i = ini.current; if (i && (movido.current || Math.abs(e.clientY - i.y) > 8)) seguir(e.clientY, e.timeStamp); }}
        onPointerUp={(e) => soltar(e.timeStamp)} onPointerCancel={(e) => soltar(e.timeStamp, true)} onClick={() => { if (!movido.current && !quieta) onAltura(va); }}>
        <span className={`h-1 w-9 rounded-full bg-gris-2 ${quieta ? "opacity-0" : ""}`} />
      </button>
      <div className="hoja min-h-0 flex-1 overflow-x-clip overflow-y-auto overscroll-contain"><div key={clave} ref={cuerpo} id="panel" tabIndex={-1} className={`${previa.current.entra} flow-root px-4 pb-4`}>{children}</div></div>
    </aside>
    {pie}
  </>);
}
