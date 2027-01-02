import { sanear } from "./copia";
import { iniciarRespuesta } from "./respuesta";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/figtree";
import { Component, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { iniciarAjustes } from "./ajustes";
/** Si algo falla, ofrece volver a cargar en vez de dejar la pantalla congelada. */
class Red extends Component<{ children: ReactNode }, { mal: boolean }> {
  state = { mal: false }; static getDerivedStateFromError() { return { mal: true }; }
  render() { return this.state.mal ? <div role="alert" className="grid h-full place-content-center gap-4 p-8 text-center"><p className="text-lg">Algo falló y la pantalla se detuvo.</p><button onClick={() => location.reload()} className="min-h-12 rounded-full bg-marca px-6 font-semibold text-white">Volver a cargar</button></div> : this.props.children; }
}
sanear(); iniciarAjustes(); iniciarRespuesta();
createRoot(document.getElementById("root")!).render(<Red><App /></Red>);
