import { useSyncExternalStore } from "react";
/** ¿Está la app entera guardada en el teléfono? Se comprueba en lo guardado, no se supone. */
export type SinRed = "guardando" | "lista" | "no";
let estado: SinRed = "guardando"; const oyen = new Set<() => void>();
const pon = (e: SinRed) => { if (e !== estado) { estado = e; oyen.forEach((f) => f()); } };
/** lo último y más pesado que se guarda; si está todo esto, la app abre y funciona sin señal */
const PIEZAS = ["index.html", "modelos/kinova-ligero.glb", "modelos/kinova.glb", "modelos/piel.glb", "modelos/columna.glb"];
export const comprobarSinRed = async (fallo = false) => { try { const r = await Promise.all(PIEZAS.map((p) => caches.match(new URL(p, document.baseURI).href, { ignoreSearch: true }))); const activa = !!(await navigator.serviceWorker.getRegistration())?.active; pon(activa && r.every(Boolean) ? "lista" : fallo ? "no" : "guardando"); } catch { pon("no"); } return estado; };
/** en la app nativa todo viene dentro; en un navegador sin soporte no se puede guardar */
export const fijarSinRed = (e: SinRed) => pon(e);
export const useSinRed = () => useSyncExternalStore((f) => { oyen.add(f); return () => { oyen.delete(f); }; }, () => estado);
/** el aviso sale una sola vez por teléfono, y vuelve si el teléfono borró lo guardado */
const KEY = "kinova-sinred";
export const avisado = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return true; } };
export const marcarAviso = (v: boolean) => { try { if (v) localStorage.setItem(KEY, "1"); else localStorage.removeItem(KEY); } catch { /* sin almacenamiento */ } };
