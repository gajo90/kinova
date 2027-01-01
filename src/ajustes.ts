import { useSyncExternalStore } from "react";
/** Preferencias de accesibilidad. Parten de lo que pide el teléfono y se guardan en él. */
export type Ajustes = { /** 0 sigue el tamaño del teléfono */ texto: 0 | 1 | 1.3 | 1.6 | 2; contraste: boolean; calma: boolean; botones: boolean };
const KEY = "kinova-ajustes", mq = matchMedia("(prefers-reduced-motion: reduce)"), BASE: Ajustes = { texto: 0, contraste: false, calma: false, botones: false };
let a: Ajustes = BASE; try { a = { ...BASE, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch { /* sin almacenamiento */ }
const oyen = new Set<() => void>();
/** tamaño de letra elegido en el iPhone: su cuerpo de texto mide 17 px por defecto */
const delTelefono = () => { if (!CSS.supports("font", "-apple-system-body")) return 1; const d = document.createElement("div"); d.style.cssText = "font:-apple-system-body;position:absolute;visibility:hidden"; document.body.append(d); const n = parseFloat(getComputedStyle(d).fontSize) / 17; d.remove(); return n > 0.5 && matchMedia("(pointer: coarse)").matches ? Math.min(2, Math.max(1, Math.round(n * 20) / 20)) : 1; };
const aplicar = () => { const r = document.documentElement, t = a.texto || delTelefono(); r.style.setProperty("--t", String(t)); r.classList.toggle("grande", t >= 1.3); r.classList.toggle("contraste", a.contraste); r.classList.toggle("calma", a.calma); dispatchEvent(new Event("resize")); };
export const iniciarAjustes = () => { aplicar(); document.addEventListener("visibilitychange", () => { if (!document.hidden && !a.texto) aplicar(); }); };
export const ajustar = (x: Partial<Ajustes>) => { a = { ...a, ...x }; try { localStorage.setItem(KEY, JSON.stringify(a)); } catch { /* sin almacenamiento */ } aplicar(); oyen.forEach((f) => f()); };
export const useAjustes = () => useSyncExternalStore((f) => { oyen.add(f); return () => { oyen.delete(f); }; }, () => a);
/** ¿Hay que evitar el movimiento? Por el teléfono o por el ajuste de la app. */
export const calma = () => a.calma || mq.matches;

/** mientras el dedo mueve el panel, el cuerpo deja de dibujarse y toda la potencia va al gesto */
export const gestoPanel = { activo: false };
