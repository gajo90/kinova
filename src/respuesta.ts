import { calma } from "./ajustes";
/** Ningún toque queda sin respuesta: lo que ya estaba elegido late, se centra y, si es una pestaña, vuelve al principio de su lista. */
export const iniciarRespuesta = () => document.addEventListener("click", (e) => {
  const SEL = "button[aria-pressed=true], button[aria-current]", b = (e.target as Element | null)?.closest?.<HTMLElement>(SEL); if (!b) return;
  // si el toque lo desmarca, esa ya es la respuesta
  setTimeout(() => { if (!b.isConnected || !b.matches(SEL)) return;
    if (b.matches(".pestana, nav button")) document.querySelector(".hoja")?.scrollTo({ top: 0, behavior: calma() ? "auto" : "smooth" });
    b.animate(calma() ? [{ opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }] : [{ scale: 1 }, { scale: 1.07 }, { scale: 1 }], { duration: 280, easing: "cubic-bezier(.22,1,.36,1)" }); }, 30);
}, true);
