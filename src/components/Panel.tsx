import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
export type Altura = "bajo" | "medio" | "alto";
const ORDEN: Altura[] = ["bajo", "medio", "alto"], ASA = 24;
/** Hoja flotante en el teléfono, tan alta como su contenido; columna lateral en pantallas anchas. Un elemento con `data-corte` marca hasta dónde se ve sin subirla; con valor "alto" puede ocupar más pantalla. */
export default function Panel({ altura, onAltura, onAlto, pie, clave, children }: { altura: Altura; onAltura: (a: Altura) => void; onAlto: (px: number) => void; pie: ReactNode; clave: string; children: ReactNode }) {
  const [arrastre, setArrastre] = useState<number | null>(null), [m, setM] = useState({ todo: 400, corte: 400, tope: 0.46, bajo: 130, arriba: 0, vh: innerHeight }), movido = useRef(false), ini = useRef<{ y: number; h: number } | null>(null), cuerpo = useRef<HTMLDivElement>(null), hoja = useRef<HTMLElement>(null), dedo = useRef<{ y: number; arriba: boolean; hecho: boolean } | null>(null);
  /** lo más alto que puede estar sin tapar los mandos que flotan sobre el cuerpo */
  const libre = m.vh - m.arriba * 1.7 - 74 - 200;
  const px = (a: Altura) => Math.round(Math.min(m.todo, a === "bajo" ? Math.min(m.bajo, libre) : a === "medio" ? Math.min(m.corte, m.vh * m.tope, libre) : m.vh - 150 - m.arriba)), alto = arrastre ?? px(altura), visto = px(altura === "alto" ? "medio" : altura);
  useLayoutEffect(() => {
    const c = cuerpo.current!; c.parentElement!.scrollTop = 0; const medir = () => { const k = c.querySelector<HTMLElement>("[data-corte]"), b = c.querySelector<HTMLElement>("[data-bajo]"), t0 = c.getBoundingClientRect().top; setM((v) => { const n = { todo: c.offsetHeight + ASA, corte: (k ? k.getBoundingClientRect().top - t0 + 16 : c.offsetHeight) + ASA, tope: k?.dataset.corte === "alto" ? 0.62 : 0.46, bajo: b ? Math.round(b.getBoundingClientRect().bottom - t0) + ASA + 10 : 130, arriba: parseFloat(getComputedStyle(hoja.current!).scrollMarginTop) || 0, vh: innerHeight }; return Math.abs(n.todo - v.todo) + Math.abs(n.corte - v.corte) + Math.abs(n.vh - v.vh) + Math.abs(n.tope - v.tope) * 100 + Math.abs(n.bajo - v.bajo) < 2 ? v : n; }); };
    medir(); const o = new ResizeObserver(medir); o.observe(c); const fb = c.querySelector("[data-bajo]"); if (fb) o.observe(fb); addEventListener("resize", medir); return () => { o.disconnect(); removeEventListener("resize", medir); };
  }, [clave]);
  // al cambiar de pantalla, el foco pasa al título nuevo si el botón pulsado ya no existe; así el lector de pantalla lo anuncia
  const primera = useRef(true);
  useEffect(() => { const t = cuerpo.current!.querySelector<HTMLElement>("h2"); document.title = t?.textContent ? `${t.textContent.replace("\u00AD", "")} · Kinova` : "Kinova"; if (primera.current) { primera.current = false; return; } const r = requestAnimationFrame(() => { const e = document.activeElement; if (t && (!e || e === document.body || !e.isConnected)) { t.tabIndex = -1; t.focus({ preventScroll: true }); } }); return () => cancelAnimationFrame(r); }, [clave]);
  useEffect(() => { if (altura === "bajo") cuerpo.current!.parentElement!.scrollTop = 0; }, [altura]);
  useEffect(() => { onAlto(matchMedia("(min-width: 768px)").matches ? 0 : visto + parseFloat(getComputedStyle(hoja.current!).bottom) + 8); }, [visto, onAlto, m.vh]);
  const fin = () => { if (!ini.current) return; ini.current = null; if (arrastre !== null) onAltura(ORDEN.reduce((a, b) => (Math.abs(px(b) - arrastre) < Math.abs(px(a) - arrastre) ? b : a))); setArrastre(null); };
  return (<>
    <aside aria-label="Panel" ref={hoja} style={{ "--alto": `${alto}px` } as React.CSSProperties} className={`vidrio absolute inset-x-2 bottom-[calc(74px+env(safe-area-inset-bottom))] z-10 flex h-(--alto) flex-col overflow-hidden rounded-[28px] scroll-mt-[env(safe-area-inset-top)] md:static md:h-full md:w-[27rem] md:shrink-0 md:rounded-none md:pt-20 ${arrastre === null ? "transition-[height] duration-[420ms] ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none" : ""}`}>
      <button aria-label={altura === "alto" ? "Bajar panel" : "Subir panel"} className="flex h-6 shrink-0 touch-none items-center justify-center md:hidden"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); movido.current = false; ini.current = { y: e.clientY, h: alto }; }}
        onPointerMove={(e) => { const i = ini.current; if (i && (movido.current || Math.abs(e.clientY - i.y) > 6)) movido.current = true, setArrastre(Math.min(px("alto"), Math.max(90, i.h + i.y - e.clientY))); }}
        onPointerUp={fin} onPointerCancel={fin} onClick={() => { if (!movido.current) onAltura(altura === "alto" ? "medio" : altura === "medio" && px("medio") < px("alto") - 4 ? "alto" : altura === "medio" ? "bajo" : "medio"); }}>
        <span className="h-1 w-9 rounded-full bg-[#6B7F93]" />
      </button>
      <div className="hoja min-h-0 flex-1 overflow-y-auto overscroll-contain"
        onTouchStart={(e) => { dedo.current = { y: e.touches[0].clientY, arriba: e.currentTarget.scrollTop <= 0, hecho: false }; }}
        onTouchMove={(e) => { const d = dedo.current, dy = e.touches[0].clientY - (d?.y ?? 0); if (!d || d.hecho) return;
          // al deslizar para leer, el panel se abre; al bajar estando arriba del todo, se recoge
          if (dy < -14 && altura !== "alto") { d.hecho = true; onAltura(altura === "bajo" && px("medio") > px("bajo") + 4 ? "medio" : "alto"); } else if (dy > 56 && d.arriba && altura !== "bajo" && !(e.target as HTMLElement).closest("input")) { d.hecho = true; onAltura(altura === "alto" && px("medio") < px("alto") - 4 ? "medio" : "bajo"); } }}><div key={clave} ref={cuerpo} id="panel" tabIndex={-1} className="aparece flow-root px-4 pb-4">{children}</div></div>
    </aside>
    {pie}
  </>);
}
