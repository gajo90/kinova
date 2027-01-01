import type { Acto } from "./escena/cine";
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { App as Nativa } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Share } from "@capacitor/share";
import { SplashScreen } from "@capacitor/splash-screen";
import Escena, { type Capa, type Enfoque, type Estado, type Toque, type Vista } from "./components/Escena";
import { ATRAS, medida, type Visor } from "./escena/visor";
import type { Nivel } from "./escena/interior";
import Columna, { SALIDA } from "./components/Columna";
import Reproductor from "./components/Reproductor";
import Novedad from "./components/Novedad";
import Panel, { type Altura } from "./components/Panel";
import Examen from "./components/Examen";
import Tocar from "./components/Tocar";
import Revision from "./components/Revision";
import Sello from "./components/Sello";
import { FICHAS, estadoDe, leerMarcas } from "./data/revision";
import Preguntas from "./components/Preguntas";
import Rehabilitar from "./components/Rehabilitar";
import { Accion, BOTON, Cabeza, Chip, Dato, Fila, Icono, Lista, Opciones, Redondo } from "./components/ui";
import { MUSCULOS, type Musculo, type Region } from "./data/estudio";
import { MOVIMIENTOS, type Movimiento } from "./data/movimientos";
import { lesionesDe, territorioDe, TODAS } from "./data/lesiones";
import { ALARMA, COLOR, NERVIO, RAIZ, musculosDe, nervioDe, textoPaciente, type Zona } from "./data/clinica";

const ESPACIOS = ["Explorar", "Lesión", "Rehabilitar", "Estudiar"] as const;
type Espacio = (typeof ESPACIOS)[number];
const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const nombres = (m: Musculo[]) => m.map((x) => x.nombre);
const vibrar = () => { if (Capacitor.isNativePlatform()) Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}); };
const NADA: string[] = [];
const VistaInterior = lazy(() => import("./components/VistaInterior")), VistaCine = lazy(() => import("./components/VistaCine"));
const REGIONES = ["brazo", "tronco", "pierna"] as const;
// desde dónde se ve mejor cada ejercicio
const MIRA: Record<string, [Vista, number]> = { puente: ["acostado", 1.35], abdominal: ["acostado", 1.35], cuadriceps: ["acostado", 1.35], almeja: ["delado", 0.4], codo: ["torso", 1], flexion: ["torso", 1], muneca: ["mano", 0.9], rotacion: ["torso", Math.PI - 0.4], encoger: ["torso", Math.PI], retraer: ["torso", Math.PI - 0.5], pared: ["torso", 1.1], flexores: ["cuerpo", 1.1], tobillo: ["pie", 1.2], dorsi: ["pie", 1.2], zancada: ["pierna", 1.3], cuello: ["torso", 0.25], inclinar: ["torso", 0.1], tronco: ["cuerpo", 1.2], silla: ["cuerpo", 1.2], sentado: ["cuerpo", 1], cadera: ["cuerpo", 1], separar: ["cuerpo", 0.1], extender: ["cuerpo", 1.3], rodillaPie: ["pierna", 1.3], rodilla: ["pierna", 1.3] };
const PLANOS = ["Piel", "Superficial", "Medio", "Profundo", "Hueso"];
const esActo = (n: string): n is Acto => n === "placa" || n === "impulso" || n === "unidades";
const FUERZA = ["Con poca fuerza trabajan solo las unidades pequeñas. Sus fibras tipo I son lentas y casi no se fatigan.", "Si pides más, se suman unidades medianas. Sus fibras tipo IIa son rápidas y aguantan bastante.", "Con la fuerza máxima entran también las grandes. Sus fibras tipo IIx son las más potentes y las que antes se cansan."];
const PASOS: { t: string; x: (m: Musculo, r: string) => string }[] = [
  { t: "La raíz", x: (m, r) => /XI par/.test(m.raices) ? "La orden baja del cerebro y sale por el nervio accesorio, el XI par craneal. Es un par craneal, no una raíz como las del brazo." : !r ? `La orden baja por la médula y sale de la columna. Raíces: ${m.raices.toLowerCase().replace(/([ctl])(\d)/g, (_, a, b) => a.toUpperCase() + b)}.` : `La orden baja del cerebro por la médula y sale de la columna por ${r.includes(",") ? `las raíces ${r.replace(/, ([^,]+)$/, " y $1")}` : `la raíz ${r || "correspondiente"}`}.` },
  { t: "El nervio", x: (m) => `Las fibras viajan juntas hasta el músculo. Nervio: ${m.nervio.charAt(0).toLowerCase()}${m.nervio.slice(1)}.` },
  { t: "La entrada", x: (m) => `Aquí el nervio llega al músculo (${m.nombre.toLowerCase()}) y penetra en su vientre.` },
  { t: "Las terminaciones", x: () => "Dentro, el nervio se ramifica. Cada rama termina en fibras musculares: una neurona y todas sus fibras forman una unidad motora." },
  { t: "La placa motora", x: () => "En el extremo, el nervio libera acetilcolina. Cruza la hendidura, abre los receptores y entra sodio: la fibra se activa." },
  { t: "El impulso", x: () => "La señal corre por la membrana y baja por los túbulos T. Allí el retículo suelta calcio, que permite que la fibra se acorte." },
  { t: "La contracción", x: (m) => `Las fibras se acortan y tiran del tendón. Función: ${m.funcion.charAt(0).toLowerCase()}${m.funcion.slice(1)}.` },
  { t: "La fuerza", x: () => "" },
];
const GRUPOS: Record<Region, [string, RegExp, Vista, number][]> = {
  brazo: [["Hombro", /Deltoides|espinoso|Redondo|Subescapular/, "torso", 0.5], ["Pecho y escápula", /Pectoral|Dorsal ancho|Romboides|Serrato/, "torso", 0.2], ["Brazo", /braquial$|^Braquial|Coracobraquial/i, "brazo", 0.4], ["Antebrazo", /Braquiorradial|carpo|de los dedos|Pronador/, "brazo", 0.2], ["Mano", /pulgar|Interóseos/, "mano", 0.2]],
  tronco: [["Cuello", /Esternocleido|Escaleno|Esplenio|Elevador/, "plexo", 0.6], ["Espalda", /Trapecio|Iliocostal|Longísimo|Cuadrado/, "torso", Math.PI], ["Abdomen", /abdomen/, "torso", 0.2]],
  pierna: [["Cadera", /Glúteo|Psoas/, "cadera", 0.5], ["Muslo", /Cuádriceps|Sartorio|Aductores|Grácil|femoral|Semi/, "cadera", 0.3], ["Pierna y pie", /Tibial|Extensor|Peroneos|Gastro|Sóleo|Flexor/, "pierna", 0.4]],
};

/** Datos del equipo para saber cómo va en un teléfono real. */
function Equipo() { const [, v] = useState(0); useEffect(() => { const t = setInterval(() => v((n) => n + 1), 1500); return () => clearInterval(t); }, []); return <p className="pb-3 tabular-nums">Rendimiento: {medida.ms ? `${medida.ms} ms por cuadro` : "gira el cuerpo para medir"}, resolución {medida.r.toFixed(2)}, reinicios {medida.reinicios}. Versión {__VERSION__}.</p>; }

export default function App() {
  const visor = useRef<Visor | null>(null);
  const [espacio, setEspacio] = useState<Espacio>("Explorar"), [region, setRegion] = useState<Region>("brazo"), [altura, setAltura] = useState<Altura>("bajo"), [plano, setPlano] = useState(1), [verNervios, setVerNervios] = useState(false), [verNombres, setVerNombres] = useState(true), [atrasV, setAtrasV] = useState(false), [guia, setGuia] = useState(() => { try { return !localStorage.getItem("kinova-guia"); } catch { return true; } });
  const [zona, setZona] = useState<Zona | null>(null), [musculo, setMusculo] = useState<Musculo | null>(null), [rotulo, setRotulo] = useState(""), [cerca, setCerca] = useState(false), [hueso, setHueso] = useState(0.5);
  const [mov, setMov] = useState<Movimiento | null>(null), [grados, setGrados] = useState(0), [q, setQ] = useState("");
  const [juego, setJuego] = useState<"Tocar" | "Quiz" | "Casos" | "Examen">("Tocar"), [exToca, setExToca] = useState(false), [enExamen, setEnExamen] = useState(false), [toque, setToque] = useState({ nombre: "", n: 0 }), [revisa, setRevisa] = useState(false), [preg, setPreg] = useState({ m: "", ok: false }), [ejer, setEjer] = useState<string[]>(NADA);
  const [dano, setDano] = useState<Zona>(NERVIO.find((n) => n.id === "Mediano")!), [nivel, setNivel] = useState(0), [lado, setLado] = useState<"r" | "l">("r"), [paciente, setPaciente] = useState(false), [cae, setCae] = useState(false), [aviso, setAviso] = useState(""), [otro, setOtro] = useState(""), [paso, setPaso] = useState(0), [anim, setAnim] = useState<[string, number, number] | undefined>(), [indice, setIndice] = useState<"Músculos" | "Nervios" | "Raíces">("Músculos"), [grupo, setGrupo] = useState(""), [corte, setCorte] = useState<number | null>(null), [dentro, setDentro] = useState<Nivel | Acto | null>(null), [fuerza, setFuerza] = useState(0), [contraido, setContraido] = useState(false), [alto, setAlto] = useState(0);
  const capa: Capa = plano === 0 ? "Piel" : plano === 4 ? "Huesos" : verNervios ? "Nervios" : "Músculos";
  const setCapa = (c: Capa) => { setPlano(c === "Piel" ? 0 : c === "Huesos" ? 4 : 1); setVerNervios(c === "Nervios"); };
  const les = lesionesDe(dano.id)[nivel] ?? lesionesDe(dano.id)[0], conserva = musculosDe(dano).filter((m) => !les.pierde.includes(m.nombre));

  const estado = useMemo<Estado>(() => {
    if (espacio === "Lesión") return { capa, musculos: nombres(conserva), zona: dano.id, lado, color: "#FF7A66", zonas: cae ? NADA : les.zonas, lesion: { y: les.y, nervio: les.nervio, perdidos: les.pierde } };
    if (mov) return { capa: capa === "Piel" ? "Músculos" : capa, musculos: [...mov.musculos], zona: "", lado: "", color: "#E69F00" };
    if (espacio === "Rehabilitar") return { capa: capa === "Piel" ? "Músculos" : capa, musculos: ejer, zona: "", lado: "", color: "#E69F00", separar: !anim };
    if (revisa) return { capa: "Músculos", musculos: ejer, zona: "", lado: "", color: "#E69F00", separar: true };
    if (espacio === "Estudiar") return { pelado: (juego === "Tocar" || juego === "Examen") && !preg.m && plano > 1 && plano < 4 ? plano - 1 : 0, capa: capa === "Piel" ? "Músculos" : capa, musculos: preg.m ? [preg.m] : NADA, zona: "", lado: "", color: "#E69F00", sinNervios: juego === "Tocar" ? !preg.m : !!preg.m && !preg.ok, separar: true };
    return { capa, pelado: plano > 1 && plano < 4 ? plano - 1 : 0, musculos: musculo ? [musculo.nombre] : otro ? [otro] : zona ? nombres(musculosDe(zona)) : NADA, zona: musculo || otro ? "" : zona?.id ?? "", lado: "", separar: !(musculo && paso === 7 && anim), color: (!musculo && zona?.color) || "#E69F00", zonas: capa === "Piel" && zona && !musculo ? territorioDe(zona.id) : NADA };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [capa, espacio, dano, nivel, lado, preg, musculo, zona, mov, ejer, cae, plano, otro, anim, juego, revisa]);

  useEffect(() => { const c = espacio === "Lesión" && cae ? les.cae : undefined; visor.current?.mover(c?.id ?? mov?.id ?? "", c?.grados ?? grados, mov ? grados / mov.max : 0); }, [mov, grados, cae, espacio, les]);
  useEffect(() => { if (Capacitor.isNativePlatform()) SplashScreen.hide().catch(() => {}); }, []);
  useEffect(() => { setCorte(null); setDentro(null); setContraido(false); setPaso(0); visor.current?.repetir(); visor.current?.latir(false); }, [musculo, espacio]);
  useEffect(() => { visor.current?.cortar(musculo?.nombre ?? "", musculo ? corte : null); }, [corte, musculo]);
  useEffect(() => { visor.current?.pausa(!!dentro); }, [dentro]);
  const abrirRef = useRef<(m: Musculo) => void>(() => {});
  // recorrido "Qué pasa": de la raíz a la contracción
  const irPaso = (n: number) => { if (!musculo) return; const v = visor.current!, l = ATRAS.test(musculo.nombre) ? "r" : "l", rz = RAIZ.find((z) => musculosDe(z).includes(musculo))?.id ?? "", mv = MOVIMIENTOS.find((m) => (m.musculos as readonly string[]).includes(musculo.nombre)); vibrar(); setCorte(null); setPaso(n); setAltura("medio"); v.repetir(); v.latir(false); setAnim(undefined); setDentro(n === 5 ? "placa" : n === 6 ? "impulso" : n === 8 ? "unidades" : null); if (plano !== 1) setPlano(1);
    luego(() => { if (n === 4) v.terminales(musculo.nombre, l, true); if (n === 0) v.presentar([musculo.nombre]); if (n === 1 && !v.enfocar("raiz", rz, l)) v.recorrido(musculo.nombre, rz, l); if (n === 2) v.recorrido(musculo.nombre, rz, l); if (n === 3 && !v.terminales(musculo.nombre, l, false)) v.presentar([musculo.nombre]); if (n === 7) { if (mv) { setAnim([mv.id, 0, mv.max * 0.75]); v.recorrido(musculo.nombre, rz, l); v.repetir([mv.id, 0, mv.max * 0.75]); } else { v.presentar([musculo.nombre]); v.latir(true); } } }); };
  // rótulos: una sola idea por pantalla
  useEffect(() => { const v = visor.current; if (!v) return; const t = setTimeout(() => {
    if (revisa || mov || capa === "Piel" || espacio === "Estudiar" || espacio === "Rehabilitar") return v.rotular([]);
    if (espacio === "Lesión") return v.rotular([{ titulo: "Lesión", nota: les.nombre, de: "marca" }, ...les.pierde.slice(0, 3).map((m) => ({ titulo: m, nota: dano.tipo === "Raíz" ? "Se debilita" : "Sin señal", musculo: m, de: "centro" as const }))]);
    if (musculo && paso) return v.rotular([]);
    if (musculo) return v.rotular(corte !== null ? [{ titulo: "Fascículos", nota: "Haces de fibras envueltos en perimisio", musculo: musculo.nombre, de: "centro" }] : [{ titulo: "Origen", nota: musculo.origen, musculo: musculo.nombre, de: "origen" }, { titulo: "Terminaciones", nota: /^(Ramos|Intercostales)/.test(musculo.nervio) ? musculo.nervio : `Nervio ${musculo.nervio.charAt(0).toLowerCase()}${musculo.nervio.slice(1)}`, musculo: musculo.nombre, de: "nervio" }, { titulo: "Inserción", nota: musculo.insercion, musculo: musculo.nombre, de: "insercion" }]);
    if (zona && cerca) return v.rotular([]);
    if (zona) return v.rotular(musculosDe(zona).filter((m) => !ATRAS.test(m.nombre) || ATRAS.test(musculosDe(zona)[0].nombre)).slice(0, 4).map((m) => ({ titulo: m.nombre, nota: m.raices, musculo: m.nombre, de: "centro" as const, tocar: () => abrirRef.current(m) })));
    if (otro) return v.rotular([{ titulo: otro, musculo: otro, de: "centro" }]);
    v.nombrar(!revisa && verNombres && espacio === "Explorar" && (capa === "Músculos"));
  }, 60); return () => clearTimeout(t); }, [espacio, musculo, zona, mov, capa, les, dano, lado, corte === null, otro, verNombres, plano, paso, revisa, cerca]);
  useEffect(() => { for (const id of ["nervios", "vecinos"]) { const d = document.getElementById(id), e = d?.querySelector<HTMLElement>("[aria-pressed=true]"); if (d && e) d.scrollLeft += e.getBoundingClientRect().left - d.getBoundingClientRect().left - (d.clientWidth - e.offsetWidth) / 2; } }, [zona, musculo]);
  const atras = useRef<() => boolean>(() => false);
  atras.current = () => { if (paso) { irPaso(0); return true; } if (dentro) { setDentro(null); return true; } if (mov) { cerrarMov(); return true; } if (paciente) { setPaciente(false); return true; } if (q) { setQ(""); return true; } if (musculo || otro) { soltar(); return true; } if (zona) { irZona(null); return true; } if (grupo || altura !== "bajo") { setGrupo(""); setAltura("bajo"); if (espacio === "Explorar") { visor.current?.vista("cuerpo", 0.3); return true; } } if (espacio !== "Explorar") { ir("Explorar"); return true; } return false; };
  useEffect(() => { if (!Capacitor.isNativePlatform()) return; const h = Nativa.addListener("backButton", () => { if (!atras.current()) Nativa.exitApp(); }); return () => { h.then((x) => x.remove()); }; }, []);

  const luego = (f: () => void) => requestAnimationFrame(() => requestAnimationFrame(f));
  const cerrarMov = () => { setMov(null); setGrados(0); };
  const casa = (r: Region) => visor.current?.vista(r === "pierna" ? "pierna" : "torso", 0.35);
  const ir = (e: Espacio) => { if (espacio === "Estudiar") setPlano(1); setRevisa(false); setPreg({ m: "", ok: false }); setEspacio(e); setPaciente(false); setRotulo(""); setEjer(NADA); setAnim(undefined); visor.current?.repetir(); visor.current?.latir(false); setPaso(0); setDentro(null); setCorte(null); setCae(false); cerrarMov(); setAltura(e === "Explorar" && !musculo && !zona && !otro ? "bajo" : "medio"); if (e === "Lesión") { const d = dano.region === region ? dano : NERVIO.find((n) => n.region === region && (region !== "pierna" || n.id === "Peroneo común"))!; dañar(d, 0); } else visor.current?.vista("cuerpo", 0.3); };
  const cambiarRegion = (r: Region) => { vibrar(); setRegion(r); setZona(null); setMusculo(null); setRotulo(""); setEjer(NADA); cerrarMov(); if (espacio === "Lesión") dañar(NERVIO.find((n) => n.id === { brazo: "Mediano", tronco: "Accesorio", pierna: "Peroneo común" }[r])!, 0); else casa(r); };
  const dañar = (z: Zona, n: number) => { vibrar(); setDano(z); setNivel(n); setPaciente(false); setCae(false); setRotulo(""); luego(() => { if (!visor.current?.irAMarca(z.tipo === "Raíz" ? 0.8 : 1.05)) casa(z.region); }); };
  const abrir = (m: Musculo) => { setAltura("medio"); setEspacio("Explorar"); setRegion(m.region); setMusculo(m); setOtro(""); setQ(""); setRotulo(""); cerrarMov(); vibrar(); if (capa === "Piel") setCapa("Músculos"); luego(() => visor.current?.presentar([m.nombre])); };
  abrirRef.current = abrir;
  const irZona = (z: Zona | null) => { setCerca(false); if (espacio === "Lesión") { if (z) dañar(z, 0); return; } vibrar(); cerrarMov(); setRotulo(""); if (espacio !== "Explorar") setEspacio("Explorar"); if (z ?? zona) setRegion((z ?? zona)!.region); setIndice((z ?? zona)?.tipo === "Nervio" ? "Nervios" : "Raíces"); setGrupo(""); setAltura("medio"); setZona(z); setMusculo(null); setOtro(""); if (z && musculosDe(z).length) { const f = nombres(musculosDe(z)); luego(() => visor.current?.presentar(f, 1.5)); } else if (z) casa(z.region); else if (zona?.tipo === "Raíz") visor.current?.vista("torso", 0.35); else visor.current?.vista("cuerpo", 0.3); };
  /** cambia de raíz o nervio sin salir de la ficha; si se miraba de cerca, sigue de cerca */
  const otraZona = (z: Zona | null) => { if (!z || z === zona) return; const c = cerca && z.tipo === "Raíz"; irZona(z); if (c) acercar("raiz", z.id); };
  const otraRef = useRef<((z: Zona) => void) | null>(null); otraRef.current = cerca ? otraZona : null;
  /** vuelve a la lista de donde salió el músculo, o al inicio si se tocó en el cuerpo */
  const soltar = () => { const g = REGIONES.flatMap((r) => GRUPOS[r]).find(([n]) => n === grupo); setAltura(g ? "medio" : "bajo"); if (g) { setMusculo(null); setOtro(""); setZona(null); setRotulo(""); setIndice("Músculos"); visor.current?.vista(g[2], g[3], "r"); return; } setMusculo(null); setOtro(""); setZona(null); setRotulo(""); visor.current?.vista("cuerpo", 0.3); };
  const tocar = useCallback((t: Toque) => {
    setGuia(false); try { localStorage.setItem("kinova-guia", "1"); } catch { /* sin almacenamiento */ }
    if (espacio === "Estudiar") { setToque((x) => ({ nombre: t.musculo ?? "", n: x.n + 1 })); return; }
    if (espacio !== "Explorar") { setRotulo(t.texto); return; }
    if (t.vacio) { setAltura("bajo"); setOtro(""); return; } // un toque al aire solo baja el panel: no se pierde la ficha
    const m = MUSCULOS.find((x) => x.nombre === t.musculo), z = TODAS.find((x) => x.id === t.zona); setRotulo("");
    if (m) { vibrar(); setMusculo(m); setOtro(""); setRegion(m.region); setAltura((a) => (a === "bajo" ? "medio" : a)); requestAnimationFrame(() => visor.current?.presentar([m.nombre])); }
    else if (t.musculo) { vibrar(); setMusculo(null); setZona(null); setOtro(t.musculo); setAltura("bajo"); requestAnimationFrame(() => visor.current?.presentar([t.musculo!])); }
    else if (z && otraRef.current) otraRef.current(z); else if (z) { vibrar(); setZona(z); setRegion(z.region); setMusculo(null); setOtro(""); } else setRotulo(t.texto);
  }, [espacio]);
  useEffect(() => { if (espacio !== "Explorar" || musculo || !zona) setCerca(false); }, [espacio, musculo, zona]);
  useEffect(() => { if (indice === "Raíces" && espacio === "Explorar") void visor.current?.prepararRaices(); }, [indice, espacio]);
  const primera = useRef(true);
  const tapar = useCallback((px: number) => { visor.current?.tapar(px + 54); setAlto(px); if (primera.current) { primera.current = false; visor.current?.vista("cuerpo", 0.3); } }, []);
  const pregunta = useCallback((m: string, ok: boolean) => { setPreg({ m, ok }); const f = MUSCULOS.find((x) => x.nombre === m); if (f && !ok) requestAnimationFrame(() => visor.current?.presentar([m])); }, []);
  const verEjercicio = useCallback((m: string[], anim?: [string, number, number]) => { setEjer(m); setAnim(anim); visor.current?.repetir(anim); requestAnimationFrame(() => { const w = anim && MIRA[anim[0]]; if (w) visor.current?.vista(w[0], w[1], "r"); else if (m.length) visor.current?.presentar(m); else visor.current?.vista("cuerpo", 0.3); }); }, []);
  const mostrarTocado = useCallback((m: string) => { setPreg({ m, ok: !!m }); if (m) requestAnimationFrame(() => visor.current?.presentar([m])); else { setAtrasV(false); setPlano(1); visor.current?.vista("cuerpo", 0.3); } }, []);
  const pista = (m: string) => { const k = visor.current!.planoDe(m), g = REGIONES.flatMap((r) => GRUPOS[r].filter(([, re]) => MUSCULOS.find((x) => x.nombre === m)?.region === r && re.test(m)))[0], at = ATRAS.test(m); setPlano(k); visor.current!.vista(g[2], at ? Math.PI : 0.3, "r"); return `Zona: ${g[0].toLowerCase()}. ${at ? "Búscalo por detrás" : "Búscalo por delante"}${k > 1 ? `, en el plano ${PLANOS[k].toLowerCase()}` : ""}.`; };
  const preguntaEx = useCallback((m: string, toca: boolean) => { setExToca(toca); setPreg({ m, ok: false }); setAtrasV(false); if (m) requestAnimationFrame(() => visor.current?.presentar([m])); else { setPlano(1); visor.current?.vista("cuerpo", 0.3); } }, []);
  const revisadas = useMemo(() => { const m = leerMarcas(); return FICHAS.filter((f) => /bien|corregir/.test(estadoDe(f, m))).length; }, [revisa]);
  const acercar = (que: Enfoque, n: string) => { vibrar(); cerrarMov(); setAltura("bajo"); setCerca(que === "raiz"); if (capa === "Piel") setCapa("Músculos"); const r = { origen: "Origen", insercion: "Inserción", entrada: "Entrada del nervio", raiz: "" }[que]; luego(() => setRotulo(visor.current?.enfocar(que, n) ? (que === "raiz" ? "" : `${r}: ${n}`) : "El modelo no muestra ese detalle")); };
  const nLado = lado === "r" ? "derecho" : "izquierdo", donde = region === "brazo" ? `brazo ${nLado}` : region === "tronco" ? `hombro ${nLado}` : `pierna ${lado === "r" ? "derecha" : "izquierda"}`;
  const texto = textoPaciente(les.notar ? { ...dano, notar: les.notar, sensPaciente: les.zonas.length ? dano.sensPaciente : "" } : dano, nLado, les.lugar);
  const compartir = async (t: string) => { try { await Share.share({ title: "Kinova", text: t }); setAviso(""); } catch (e) { if (/cancel|abort/i.test(String(e))) return; try { await navigator.clipboard.writeText(t); setAviso("Texto copiado."); } catch { setAviso("No se pudo compartir en este dispositivo."); } } };
  const hallados = q ? MUSCULOS.filter((m) => norm(`${m.nombre} ${m.nervio} ${m.raices} ${m.funcion}`).includes(norm(q))) : [];
  const nervio = musculo && nervioDe(musculo);

  const lista = (ms: readonly Musculo[]) => <ul>{ms.map((m) => <li key={m.nombre}><button onClick={() => abrir(m)} className="flex min-h-12 w-full items-center justify-between gap-3 border-b border-[#0B2A4A]/10 text-left"><span>{m.nombre}</span><span className="shrink-0 text-sm text-[#4D637A]">{m.raices}</span></button></li>)}</ul>;
  /** los músculos entre los que se salta desde una ficha: los de la raíz o nervio, o los de su zona */
  const vecinos: [string, readonly Musculo[]] = !musculo ? ["", []] : zona ? [`${zona.tipo === "Raíz" ? "De la raíz" : "Del nervio"} ${zona.id}`, musculosDe(zona)] : (() => { const g = GRUPOS[musculo.region].find(([, re]) => re.test(musculo.nombre)); return [g?.[0] ?? "", g ? MUSCULOS.filter((m) => m.region === musculo.region && g[1].test(m.nombre)) : []]; })();
  const titulo = "mt-6 font-display text-[17px] font-semibold";
  const nervios = (actual: string) => <div className="mt-2 flex flex-wrap gap-2">{NERVIO.filter((z) => z.region === region).map((z) => <Chip key={z.id} activo={actual === z.id} onClick={() => irZona(z)}>{z.id}</Chip>)}</div>;
  const selectorRegion = <Lista nombre="Región" de={[["brazo", "Brazo"], ["tronco", "Tronco"], ["pierna", "Pierna"]]} valor={region} onElegir={cambiarRegion} />;
  const suMov = musculo && MOVIMIENTOS.find((m) => (m.musculos as readonly string[]).includes(musculo.nombre));
  // las vistas internas se bajan antes de hacer falta
  useEffect(() => { const t = setTimeout(() => { import("./components/VistaCine").catch(() => {}); import("./components/VistaInterior").catch(() => {}); }, 7000); return () => clearTimeout(t); }, []);
  useEffect(() => { if (!guia) return; const t = setTimeout(() => setGuia(false), 9000); return () => clearTimeout(t); }, [guia]);
  const elVisor = useCallback(() => visor.current, []);
  const noche = !!dentro && esActo(dentro);
  const control = dentro === "unidades" && <Opciones className="mt-1" nombre="Fuerza" de={[["0", "Poca fuerza"], ["1", "Media"], ["2", "Máxima"]]} valor={String(fuerza) as "0" | "1" | "2"} onElegir={(v) => { setFuerza(+v); vibrar(); }} />;
  const tocando = espacio === "Estudiar" && (juego === "Tocar" || (juego === "Examen" && exToca)) && !preg.m && !revisa;
  const clave = `${revisa}-${paso > 0}-${!!dentro}-${espacio}-${espacio === "Explorar" ? "" : region}-${zona?.id}-${musculo?.nombre}-${paciente}-${!!mov}-${espacio === "Lesión" ? dano.id : ""}`;

  return (
    <main className="relative flex h-dvh overflow-hidden font-sans">
      <Novedad />
      <section className="absolute inset-0 md:relative md:flex-1" style={{ background: "radial-gradient(90% 60% at 45% 30%, #FAFCFD 0%, #E6EDF2 62%, #D3DEE6 100%)" }}>
        <Escena ref={visor} estado={estado} onTocar={tocar} />
        <Suspense fallback={null}>{dentro && (esActo(dentro) ? <VistaCine acto={dentro} fuerza={fuerza} tapado={alto} /> : <VistaInterior nivel={dentro} contraido={contraido} tapado={alto} />)}</Suspense>
        <div className={`pointer-events-none absolute inset-x-0 top-0 h-24 bg-linear-to-b from-20% to-transparent ${noche ? "from-[#050A1A]/80" : "from-[#F4F8FA]"}`} />
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-2 px-3 pt-[calc(0.75rem+env(safe-area-inset-top))] *:pointer-events-auto">
          <div className="flex items-center gap-2">
            <svg width="29" height="29" viewBox="0 0 96 96" fill="none" aria-hidden="true"><path d="M20 14V82M22 52L46 34L70 14M42 37L70 80" stroke={noche ? "#F4F7FA" : "#0B2A4A"} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" /><path d="M78 26C92 40 92 56 80 72" stroke="#009E73" strokeWidth="6" strokeLinecap="round" /><circle cx="46" cy="34" r="8" fill="#E69F00" stroke="#F4F7FA" strokeWidth="3" /><circle cx="20" cy="52" r="8" fill="#E69F00" stroke="#F4F7FA" strokeWidth="3" /></svg>
            <h1 className={`font-display text-[21px] font-bold ${noche ? "text-white" : ""}`}>Kinova</h1>
          </div>
          {(() => { const gira = ["girar", "Girar", false, () => { setAtrasV(!atrasV); visor.current?.vista("cuerpo", atrasV ? 0.3 : Math.PI); }] as const, inicio = espacio === "Explorar" && !dentro && !mov && !paso && !musculo && !otro && !zona && !revisa; if (!inicio && !tocando) return (dentro || paso > 0) && <Redondo n="cerrar" nombre="Cerrar" className={noche ? "bg-white/15! text-white" : "vidrio"} onClick={() => { if (paso) irPaso(0); else setDentro(null); }} />;
            const l = inicio ? [gira, ["nervio", "Nervios", verNervios, () => setVerNervios(!verNervios)] as const, ["nombres", "Nombres", verNombres, () => setVerNombres(!verNombres)] as const] : [gira];
            return <div className="vidrio flex rounded-full p-1">{l.map(([i, n, v, f]) => <button key={n} aria-label={n} aria-pressed={v} onClick={() => { f(); vibrar(); setGuia(false); }} className={`flex h-11 min-w-14 flex-col items-center justify-center rounded-full px-2 text-[11px] leading-tight transition-colors ${v ? "bg-[#CFE4F3] text-[#00466F]" : "text-[#24405C]"}`}><Icono n={i} t={19} grueso={1.7} />{n}</button>)}</div>; })()}
        </div>
        {guia && !revisa && espacio === "Explorar" && !musculo && !otro && !zona && !mov && !dentro && <p style={{ top: "calc(76px + env(safe-area-inset-top))" }} className="vidrio pointer-events-none absolute left-1/2 w-max max-w-[88%] -translate-x-1/2 rounded-full px-4 py-2 text-center text-[14.5px] font-medium">Toca un músculo o gira el cuerpo</p>}
        {cerca && espacio === "Explorar" && !musculo && !mov && !revisa && <div style={{ bottom: alto + 8 }} className="absolute inset-x-2 flex gap-2 text-[13px] transition-[bottom] duration-[420ms] ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none md:inset-x-auto md:left-1/2 md:w-[26rem] md:-translate-x-1/2"><label className="vidrio flex h-12 min-w-0 flex-1 items-center gap-3 rounded-full px-4"><span className="font-semibold">Hueso</span><input type="range" className="fino" aria-label="Cuánto hueso se ve" min={0} max={1} step={0.02} value={hueso} onChange={(e) => { setHueso(+e.target.value); visor.current?.hueso(+e.target.value); }} /></label><button onClick={() => irZona(zona)} className="vidrio flex h-12 items-center gap-2 rounded-full pr-4 pl-3 text-[14.5px] font-semibold"><Icono n="cerrar" t={18} />Salir</button></div>}
        {((espacio === "Explorar" && !dentro && !mov && !paso && corte === null && !musculo && !revisa && !cerca) || tocando) && <div style={{ bottom: alto + 8 }} className="vidrio absolute inset-x-2 flex h-12 items-center gap-3 rounded-full px-4 text-[13px] transition-[bottom] duration-[420ms] ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none md:inset-x-auto md:left-1/2 md:w-[26rem] md:-translate-x-1/2"><output className="w-[74px] shrink-0 font-semibold">{PLANOS[plano]}</output><div className="relative flex-1"><div aria-hidden="true" className="pointer-events-none absolute inset-x-[13px] top-1/2 flex -translate-y-1/2 justify-between">{PLANOS.map((n) => <i key={n} className="h-2.5 w-[1.5px] rounded-full bg-[#0B2A4A]/25" />)}</div><input type="range" className="pelar relative block" aria-label="Pelar el cuerpo" aria-valuetext={PLANOS[plano]} min={0} max={4} step={1} value={plano} onChange={(e) => { setPlano(+e.target.value); vibrar(); setGuia(false); }} /></div></div>}
        {anim && !dentro && !mov && ((espacio === "Rehabilitar" || revisa) ? ejer.length > 0 : paso === 7) && <Reproductor visor={elVisor} abajo={alto + 8} onVista={(g) => visor.current?.vista(MIRA[anim[0]]?.[0] ?? "cuerpo", g, "r")} />}
        {rotulo && !mov && <p role="status" className="pointer-events-none absolute top-[calc(4rem+env(safe-area-inset-top))] left-4 max-w-[60%] text-sm font-bold">{rotulo}</p>}
      </section>

      <Panel clave={clave} altura={altura} onAltura={setAltura} onAlto={tapar} pie={
        <nav className="vidrio absolute inset-x-2 bottom-[calc(8px+env(safe-area-inset-bottom))] z-10 grid grid-cols-4 rounded-full p-1 md:inset-x-auto md:top-3 md:right-3 md:bottom-auto md:w-[25.5rem]">{ESPACIOS.map((e) => <button key={e} aria-current={e === espacio && !revisa ? "page" : undefined} onClick={() => ir(e)} className={`flex h-[50px] flex-col items-center justify-center gap-px rounded-full text-[11.5px] transition-colors ${e === espacio && !revisa ? "bg-[#CFE4F3] font-semibold text-[#00466F]" : "text-[#41586F]"}`}><Icono n={e} t={21} grueso={1.7} />{e}</button>)}</nav>}>
        {revisa ? <><Revision onVer={verEjercicio} onCerrar={() => { setRevisa(false); ir("Explorar"); }} onCompartir={compartir} /><p role="status" className="mt-2">{aviso}</p></> : mov ? (<>
          <Cabeza titulo={mov.nombre} volver="Volver" onVolver={cerrarMov}><output className="pt-1 font-display text-2xl font-semibold tabular-nums">{grados}°</output></Cabeza>
          <input type="range" aria-label="Grados de movimiento" min={0} max={mov.max} value={grados} onChange={(e) => setGrados(+e.target.value)} className="fino mt-2" />
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 *:shrink-0 [scrollbar-width:none]">{MOVIMIENTOS.filter((m) => m.region === region).map((m) => <Chip key={m.id} activo={m.id === mov.id} onClick={() => { setMov(m); setGrados(Math.round(m.max * 0.6)); vibrar(); }}>{m.nombre}</Chip>)}</div>
          <h3 className={titulo}>Lo mueven</h3>{lista(MUSCULOS.filter((m) => (mov.musculos as readonly string[]).includes(m.nombre)))}
        </>) : espacio === "Explorar" ? (<>
          {!paso && !dentro && (q || (!musculo && !zona && !otro)) && <label className="relative block"><span className="absolute top-3 left-3.5 text-[#4D637A]"><Icono n="buscar" t={20} /></span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => setAltura("alto")} placeholder="Busca un músculo, nervio o función" aria-label="Buscar" className="h-11 w-full rounded-full bg-[#0B2A4A]/[.055] pr-3 pl-11 text-base placeholder:text-[#4D637A]" /></label>}
          {q ? (hallados.length ? lista(hallados) : <p className="py-3">No hay músculos con “{q}”.</p>) : paso && musculo ? (() => { const P = PASOS[paso - 1], rs = RAIZ.filter((z) => musculosDe(z).includes(musculo)); return (<>
            <div className="flex items-center gap-1" role="group" aria-label="Pasos">{PASOS.map((p, i) => <button key={p.t} aria-label={`Paso ${i + 1}: ${p.t}`} aria-current={i + 1 === paso ? "step" : undefined} onClick={() => irPaso(i + 1)} className="h-7 flex-1"><span className={`block h-[3px] rounded-full transition-colors duration-300 ${i < paso ? "bg-[#0072B2]" : "bg-[#0B2A4A]/12"}`} /></button>)}</div>
            <div className="flex items-start gap-3"><div className="min-w-0 flex-1"><h2 className="titulo">{P.t}</h2></div><Redondo n="atras" nombre={paso === 1 ? "Salir" : "Anterior"} onClick={() => irPaso(paso - 1)} /><Redondo n={paso === PASOS.length ? "listo" : "siguiente"} nombre={paso === PASOS.length ? "Terminar" : "Siguiente"} className="bg-[#0072B2]! text-white" onClick={() => irPaso(paso === PASOS.length ? 0 : paso + 1)} /></div>
            <p className="mt-2 text-[16px] leading-snug text-[#34495F]">{paso === 8 ? FUERZA[fuerza] : P.x(musculo, rs.map((z) => z.id).join(", "))}</p>{control}
            {paso === PASOS.length && nervio && <button onClick={() => { const z = nervio; setEspacio("Lesión"); dañar(z, 0); }} className="mt-1 min-h-10 text-[15px] font-semibold text-[#00629B]">¿Y si se daña el nervio?</button>}
            <div data-corte="" className="h-3" /><p className="text-[13px] text-[#4D637A]">Terminaciones y escenas microscópicas: esquema general.</p></>); })() : dentro && musculo ? (<>
            <Cabeza volver={`Volver a ${musculo.nombre}`} onVolver={() => setDentro(null)} nota={musculo.nombre} titulo={{ musculo: "Por dentro", fasciculo: "Fascículo", fibra: "Fibra", placa: "Placa motora", impulso: "El impulso", sarcomero: "Sarcómero", unidades: "Unidades motoras" }[dentro]} />
            <div role="group" aria-label="Nivel" className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none]">{([["musculo", "Músculo"], ["fasciculo", "Fascículo"], ["fibra", "Fibra"], ["placa", "Placa"], ["impulso", "Impulso"], ["sarcomero", "Sarcómero"], ["unidades", "Fuerza"]] as const).map(([k, n]) => <Chip key={k} className="shrink-0" activo={dentro === k} onClick={(e) => { setDentro(k); e.currentTarget.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); }}>{n}</Chip>)}</div>
            <p className="mt-3 text-[16px] leading-snug text-[#34495F]">{{ musculo: "El músculo es un haz de haces. Cada envoltura protege y transmite la fuerza al tendón.", fasciculo: "Un nervio motor se reparte entre varias fibras. El conjunto se llama unidad motora: cuando el nervio dispara, todas se contraen juntas.", fibra: "Cada fibra es una célula larga con muchos núcleos. Las estrías son sus sarcómeros ordenados en fila.", placa: "El nervio no toca la fibra: libera acetilcolina, que cruza la hendidura y abre los receptores. Así empieza la contracción.", impulso: "La señal corre por la membrana y baja por los túbulos T. El sensor de voltaje (DHPR) abre la compuerta del retículo (RyR1) y sale calcio.", unidades: FUERZA[fuerza], sarcomero: "La miosina tira de la actina y los discos Z se acercan. Los filamentos no se acortan: se deslizan." }[dentro]}</p>
            {control}{!esActo(dentro) && <button onClick={() => setContraido(!contraido)} className={`mt-3 ${BOTON}`}>{contraido ? "Relajar" : "Contraer"}</button>}<div data-corte="" className="h-3" /><p className="text-[13px] text-[#4D637A]">Esquema general, no es propio de este músculo. Las proporciones se exageran para distinguir cada nivel.</p>
          </>) : musculo ? (<>
            <Cabeza titulo={musculo.nombre} nota={musculo.funcion} volver={zona ? `Volver a ${zona.tipo.toLowerCase()} ${zona.id}` : grupo ? `Volver a ${grupo}` : "Cuerpo entero"} onVolver={() => { if (zona) { setMusculo(null); const f = nombres(musculosDe(zona)); luego(() => visor.current?.presentar(f, 1.5)); } else soltar(); }} />
            <div data-bajo="" className="pb-1"><div className="mt-3 flex"><Accion n="play" principal onClick={() => irPaso(1)}>Qué pasa</Accion><Accion n="dentro" onClick={() => { setDentro("musculo"); setAltura("medio"); }}>Por dentro</Accion><Accion n="cortar" activo={corte !== null} onClick={() => setCorte(corte === null ? 0.5 : null)}>{corte === null ? "Cortar" : "Cerrar"}</Accion>{suMov && <Accion n="mover" onClick={() => { setCorte(null); setMov(suMov); setGrados(Math.round(suMov.max * 0.6)); casa(musculo.region); }}>Mover</Accion>}</div>{corte !== null && <input type="range" aria-label="Lugar del corte" min={0} max={1} step={0.01} value={corte} onChange={(e) => setCorte(+e.target.value)} className="fino mt-3" />}</div>
            {vecinos[1].length > 1 && <><h3 className="mt-4 text-[13px] text-[#4D637A]">{vecinos[0]}</h3><div role="group" id="vecinos" aria-label={vecinos[0]} className="-mx-4 mt-1.5 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none]">{vecinos[1].map((m) => <Chip key={m.nombre} className="shrink-0" activo={m === musculo} onClick={() => m !== musculo && abrir(m)}>{m.nombre}</Chip>)}</div></>}
            <div data-corte="" className="h-4" />{(nervio || RAIZ.some((z) => musculosDe(z).includes(musculo))) && <><h3 className="font-display text-[17px] font-semibold">De dónde viene la orden</h3><div className="mt-2 flex flex-wrap gap-2">{RAIZ.filter((z) => musculosDe(z).includes(musculo)).map((z) => <Chip key={z.id} color={COLOR[z.id]} onClick={() => irZona(z)}>{z.id}</Chip>)}{nervio && <Chip onClick={() => irZona(nervio)}>Nervio {nervio.id}</Chip>}</div></>}
            <h3 className={titulo}>Ver de cerca</h3><div className="mt-2 flex flex-wrap gap-2">{([["origen", "Origen"], ["insercion", "Inserción"], ["entrada", "Entrada del nervio"]] as const).map(([k, n]) => <Chip key={k} onClick={() => { setCorte(null); acercar(k, musculo.nombre); }}>{n}</Chip>)}</div>
            <div className="mt-4"><Fila t="Inervación">{musculo.nervio}, {musculo.raices}</Fila><Fila t="Origen">{musculo.origen}</Fila><Fila t="Inserción">{musculo.insercion}</Fila></div><Sello id={`m:${musculo.nombre}`} />
          </>) : zona ? (<><Cabeza titulo={`${zona.tipo} ${zona.id}`} nota={zona.movimientos} volver={zona.tipo === "Raíz" ? "Volver a las raíces" : "Volver a los nervios"} onVolver={() => irZona(null)} />
            {zona.tipo === "Raíz" ? <div data-bajo="" className="sticky -top-1 z-10 -mx-4 bg-[#F9FBFD] px-4 pt-3 pb-2"><Columna region={zona.region} actual={zona.id} onElegir={otraZona} /></div> : <div role="group" id="nervios" aria-label="Cambiar de nervio" className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none]">{NERVIO.filter((z) => z.region === zona.region).map((z) => <Chip key={z.id} className="shrink-0" activo={z === zona} onClick={() => otraZona(z)}>{z.id}</Chip>)}</div>}
            <div className="mt-3 flex">{zona.tipo === "Raíz" && <Accion n="cerca" principal activo={cerca} onClick={() => acercar("raiz", zona.id)}>Ver de cerca</Accion>}{territorioDe(zona.id).length > 0 && <Accion n="nervio" activo={capa === "Piel"} onClick={() => { if (capa === "Piel") { setCapa("Músculos"); irZona(zona); return; } setCerca(false); setCapa("Piel"); const pierna = zona.region === "pierna", detras = /^(S1|Ciático|Tibial)$/.test(zona.id); luego(() => visor.current?.vista(pierna ? "pierna" : "torso", detras ? Math.PI : 0.45)); }}>Dónde se siente</Accion>}<Accion n="Lesión" onClick={() => { setEspacio("Lesión"); dañar(zona, 0); }}>Simular lesión</Accion></div><div data-corte="" className="h-2" />
            <div className="mt-2">{zona.tipo === "Raíz" && <Fila t="Sale">{SALIDA[zona.id][1].replace(/^Sale (.)/, (_, c: string) => c.toUpperCase())}</Fila>}<Fila t="Se siente en">{zona.sensibilidad}</Fila><Fila t="Reflejo">{zona.reflejo}</Fila><Fila t="Causas">{zona.causas}</Fila></div>
            {musculosDe(zona).length > 0 && <><h3 className={titulo}>{musculosDe(zona).length} {musculosDe(zona).length === 1 ? "músculo depende" : "músculos dependen"} de {zona.tipo === "Raíz" ? "esta raíz" : "este nervio"}</h3><div className="mt-2 flex flex-wrap gap-2">{musculosDe(zona).map((m) => <Chip key={m.nombre} onClick={() => abrir(m)}>{m.nombre}</Chip>)}</div></>}<Sello id={`z:${zona.id}`} /></>)
          : otro ? (<><Cabeza titulo={otro} nota="Todavía no tiene ficha clínica. Puedes girarlo y ver dónde se sitúa." volver="Cuerpo entero" onVolver={soltar} /></>)
          : (<><div data-bajo="" className="mt-2 flex items-center"><Opciones nombre="Índice" de={[["Músculos", "Músculos"], ["Nervios", "Nervios"], ["Raíces", "Raíces"]]} valor={indice} onElegir={(v) => { vibrar(); setGuia(false); setIndice(v); setAltura("medio"); if (v !== "Músculos") setGrupo(""); if (v === "Raíces") visor.current?.vista("torso", 0.35); }} />{indice === "Nervios" && selectorRegion}</div>
            {indice === "Músculos" && <div role="group" aria-label="Zonas del cuerpo" className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none]">{REGIONES.flatMap((r) => GRUPOS[r].map(([n, , v, g]) => <Chip key={n} className="shrink-0" activo={grupo === n} onClick={(e) => { const q = grupo === n ? "" : n; e.currentTarget.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); vibrar(); setGuia(false); setRegion(r); setIndice("Músculos"); setGrupo(q); setAltura(q ? "medio" : "bajo"); if (q) visor.current?.vista(v, g, "r"); else visor.current?.vista("cuerpo", 0.3); }}>{n}</Chip>))}</div>}
            {indice === "Raíces" ? <><h3 className={titulo}>Del cuello al brazo</h3><div className="mt-2"><Columna region="brazo" actual="" onElegir={irZona} /></div><h3 className={titulo}>De la espalda baja a la pierna</h3><div className="mt-2"><Columna region="pierna" actual="" onElegir={irZona} /></div><div data-corte="alto" className="h-1" /></> : indice === "Nervios" ? <div className="mt-2">{NERVIO.filter((z) => z.region === region).map((z) => <button key={z.id} onClick={() => irZona(z)} className="block min-h-14 w-full border-b border-[#0B2A4A]/10 py-2 text-left"><span className="block font-bold">{z.id}</span><span className="text-sm text-[#4D637A]">{z.movimientos}</span></button>)}</div>
            : REGIONES.flatMap((r) => GRUPOS[r].filter(([n]) => !grupo || n === grupo).map(([n, re]) => <section key={n}><h3 className={titulo}>{n}</h3>{lista(MUSCULOS.filter((m) => m.region === r && re.test(m.nombre)))}</section>))}</>)}
        </>) : espacio === "Lesión" ? (paciente ? (<>
          <h2 className="mt-2 titulo">Lo que pasa en su {donde}</h2><p className="select-text mt-3 text-lg leading-relaxed whitespace-pre-line">{texto}</p><div className="mt-4 flex flex-wrap gap-2"><Chip onClick={() => compartir(texto)}>Compartir</Chip><Chip onClick={() => setPaciente(false)}>Volver</Chip></div><p role="status" className="mt-2">{aviso}</p>
        </>) : (<>
          <h2 className="titulo pt-1">{dano.tipo} {dano.id}</h2>
          <div className="mt-3 flex flex-wrap gap-2">{lesionesDe(dano.id).map((l, i) => <Chip key={l.id} activo={l === les} onClick={() => dañar(dano, i)}>{l.nombre}</Chip>)}</div>
          <div className="mt-4 rounded-2xl bg-[#FF7A66]/15 px-4 py-2.5"><p className="text-[13px] text-[#7A2E22]">{dano.tipo === "Raíz" ? "Se debilita" : "Se pierde"}</p><p className="text-[16px] leading-snug font-semibold">{les.perdida}</p></div>
          {les.cae && <Chip className="mt-3" activo={cae} onClick={() => { setCae(!cae); if (!cae && capa === "Piel") setCapa("Músculos"); if (!cae) visor.current?.vista(les.cae!.id === "muneca" ? "brazo" : "pie", 0.9, lado); }}>{cae ? "Volver a reposo" : les.cae.id === "muneca" ? "Ver la muñeca caída" : "Ver el pie caído"}</Chip>}
          <p className="mt-3">{les.pista}</p>
          <button onClick={() => { setPaciente(true); setAviso(""); }} className={`mt-4 ${BOTON}`}>Explicar al paciente</button>
          <div className="mt-3 flex flex-wrap gap-2">{([["r", "Derecho"], ["l", "Izquierdo"]] as const).map(([v, n]) => <Chip key={v} activo={lado === v} onClick={() => { setLado(v); luego(() => visor.current?.irAMarca(1.05)); }}>{n}</Chip>)}{les.zonas.length > 0 && <Chip activo={capa === "Piel"} onClick={() => setCapa(capa === "Piel" ? "Músculos" : "Piel")}>Dónde se siente</Chip>}</div>
          {les.pierde.length > 0 && <><h3 className={titulo}>{dano.tipo === "Raíz" ? "Pueden debilitarse" : "Sin señal"} ({les.pierde.length})</h3>{lista(MUSCULOS.filter((m) => les.pierde.includes(m.nombre)))}</>}
          {conserva.length > 0 && <><h3 className={titulo}>Conservan la señal ({conserva.length})</h3>{lista(conserva)}</>}
          <div className="mt-6 flex items-center"><h3 className="font-display text-lg font-semibold">Otra lesión</h3>{selectorRegion}</div>{region !== "tronco" && <Columna region={region} actual={dano.id} onElegir={irZona} />}{nervios(dano.id)}<Dato t="Señales de alarma">{ALARMA}</Dato><Sello id={`l:${les.id}`} />
        </>)) : espacio === "Rehabilitar" ? (<><Rehabilitar selector={selectorRegion} region={region} foco={les.pierde} onVer={verEjercicio} onCompartir={compartir} /><p role="status" className="mt-2">{aviso}</p></>)
        : (<>{!enExamen && <div className="mb-2 flex items-center"><Opciones className="gap-4!" nombre="Modo" de={[["Tocar", "Tocar"], ["Quiz", "Quiz"], ["Casos", "Casos"], ["Examen", "Examen"]]} valor={juego} onElegir={(j) => { setJuego(j); setPreg({ m: "", ok: false }); casa(region); }} />{(juego === "Tocar" || juego === "Quiz") && selectorRegion}</div>}{juego === "Examen" ? <Examen toque={toque} onPregunta={preguntaEx} onActivo={setEnExamen} onRepasar={irZona} /> : juego === "Tocar" ? <Tocar key={region} region={region} toque={toque} onMostrar={mostrarTocado} onPista={pista} /> : <Preguntas key={juego + region} region={region} casos={juego === "Casos"} onMusculo={pregunta} />}</>)}
        {!revisa && !paso && !dentro && !enExamen && !(espacio === "Explorar" && (musculo || zona || otro || mov)) && <button onClick={() => { soltar(); ir("Explorar"); setRevisa(true); setAltura("medio"); setAviso(""); }} data-corte="" className="mt-6 flex min-h-13 w-full items-center justify-between gap-3 border-t border-[#0B2A4A]/10 pt-2 text-left"><span><span className="block font-semibold">Revisión clínica</span><span className="text-[13px] text-[#4D637A]">{revisadas} de {FICHAS.length} fichas revisadas</span></span><Icono n="siguiente" t={20} /></button>}
        <details className="mt-1 text-xs leading-relaxed text-[#41586F]"><summary className="min-h-11 content-center">No sustituye la evaluación médica. Fuentes y créditos</summary>
          <p className="pb-3">Cada ficha indica su fuente y si ya fue revisada. Los músculos se contrastaron con tablas de Texas Tech, Loyola y UAMS. Nervios, raíces, lesiones, territorios de sensibilidad, movimientos y ejercicios son una propuesta sin fuente asignada, por confirmar. Las fibras, la médula, los fascículos lateral y medial y las raíces lumbares del modelo son esquemáticos.</p>
          <p className="pb-3">Modelo 3D adaptado de Z-Anatomy (Gauthier Kervyn y colaboradores), CC BY-SA 4.0, basado en BodyParts3D © The Database Center for Life Science, CC BY-SA 2.1 Japón. A través de SirwanAfifi/anatomy-atlas, alex-chan/movement-lab y Campvs/z-anatomy-glb. Cambios: piezas unidas y simplificadas; fibras, tendones, sombras, articulación, territorios y piezas esquemáticas añadidos. El modelo resultante se comparte bajo CC BY-SA 4.0 (creativecommons.org/licenses/by-sa/4.0). Los autores originales no avalan esta app.</p><p className="pb-3">Catálogo de ejercicios: datos de MoveKit (movekit.com), CC BY 4.0, filtrados para uso en casa.</p><Equipo /></details>
      </Panel>
    </main>
  );
}
