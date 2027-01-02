import { luz, type Caso } from "../data/diario";
import { DE_MARCHA } from "../data/marcha";
import { suelo } from "./marcha";
import { Vuelo } from "./vuelo";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Columna } from "./columna";
import { gestoPanel, calma } from "../ajustes";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { MUSCULOS } from "../data/estudio";
import { COLOR, RAIZ, musculosDe } from "../data/clinica";
import { DE_FICHA, NERVIOS, TRONCO, etiqueta, fichaNervio } from "./nervios";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { acceleratedRaycast, MeshBVH } from "three-mesh-bvh";
import { POSES } from "./poses";
import { numeros } from "./esqueleto";
import { Objetos } from "./objetos";
import { Flechas } from "./flechas";
import { arbol } from "./terminaciones";
import { comun, fantasma, hueso, musculo, nervio, piel, sombra, territorio } from "./materiales";

export type Capa = "Músculos" | "Nervios" | "Huesos" | "Piel";
export type Enfoque = "origen" | "insercion" | "entrada" | "raiz";
export type Vista = "cuerpo" | "torso" | "plexo" | "brazo" | "mano" | "cadera" | "pierna" | "pie" | "acostado" | "delado" | "cabeza" | "delante" | "brazos" | "pecho" | "sentado" | "suelo" | "mesa" | "antebrazo" | "marcha" | "escalera";
export type Estado = { capa: Capa; musculos: string[]; zona: string; lado: "" | "r" | "l"; color: string; sinNervios?: boolean; zonas?: string[]; /** el cuerpo queda sólido y lo elegido se desprende */ separar?: boolean; /** planos ya retirados, 0 a 2 */ pelado?: number; /** la lesión se ve sin su punto: el cuerpo está en movimiento */ sinMarca?: boolean; /** cuánta señal lleva el nervio elegido, de 0 a 1 */ senal?: number; /** cada músculo se enciende cuando le toca en el paso; si falla un nervio, esos quedan apagados en la pierna derecha */ marcha?: { falla: string[] }; lesion?: { y: number; nervio: RegExp; perdidos: string[] } };
export type Toque = { texto: string; musculo?: string; zona?: string; vacio?: boolean };
type Pieza = { capa: number; tipo: string; nombre: string; lado: string; malla: THREE.Mesh; halo?: THREE.Mesh };
/** centro x, y, distancia, centro z y cuánto se mira desde arriba */
const VISTAS: Record<Vista, [number, number, number, number?, number?]> = { cuerpo: [0, 0.86, 3.75], torso: [0, 1.24, 1.75], plexo: [-0.08, 1.41, 0.72], brazo: [-0.2, 1.17, 1.25], mano: [-0.27, 0.8, 0.62], cadera: [-0.06, 0.86, 1.25], pierna: [-0.08, 0.45, 1.9], pie: [-0.08, 0.1, 0.75], acostado: [0, 0.4, 5.9], delado: [0.95, 0.36, 6.3, 0, 0.16], cabeza: [0, 1.42, 1.95], delante: [0, 0.92, 4.1, 0.3], brazos: [0, 1.2, 2.9, 0.28], pecho: [0, 1.2, 3], sentado: [0, 0.88, 3.5, 0.3], suelo: [-0.08, 0.6, 1.6, 0.42], mesa: [-0.26, 1.08, 0.95, 0.3, 0.85], antebrazo: [-0.2, 1.12, 1.35, 0.1, 0.25], marcha: [0, 0.74, 3.6, 0.03, 0.06], escalera: [0, 0.62, 3.8, 0.03, 0.06] };
const ARRIBA = 66; // alto de la barra superior
const base = import.meta.env.BASE_URL;

export const ATRAS = /Trapecio|Esplenio|Iliocostal|Longísimo|Cuadrado lumbar|Elevador de la escápula|Romboides|Infraespinoso|Supraespinoso|Redondo|Dorsal ancho|Tríceps|Extensor (radial|de los dedos$)|Interóseos|Glúteo|Bíceps femoral|Semitendinoso|Gastrocnemio|Sóleo|Tibial posterior|Flexor largo/;

/** lo que se muestra en "Fuentes y créditos" para saber cómo va en un equipo real */
export const medida = { ms: 0, r: 0, reinicios: 0, /** segundos entre cuadros que da la pantalla en reposo: en bajo consumo el iPhone se queda en 30 por segundo */ pulso: 0.0167 };
let margenPrevio = 0;
/** segundos que dura cada movimiento en pantalla; la marcha, 2,8 */
const DURA: Record<string, number> = { subir: 3.4, bajar: 3.4, sentarse: 7.5, tropezar: 6.4 };
const ESFERA = new THREE.Sphere();
const NADA = new THREE.MeshBasicMaterial({ visible: false }), PLACA = new THREE.SphereGeometry(0.0015, 12, 8).scale(1, 0.5, 1);

export class Visor {
  private r: THREE.WebGLRenderer; private escena = new THREE.Scene(); private cam = new THREE.PerspectiveCamera(28, 1, 0.01, 20); private ctl: OrbitControls;
  private vuelo = new Vuelo(); private piezas: Pieza[] = []; private meta = { pos: new THREE.Vector3(), mira: new THREE.Vector3(), va: false }; private ang = new THREE.Vector4(0, 0, 0, 0); private bra = new THREE.Vector4(0, 0, 0, 0); private cad = new THREE.Vector4(0, 0, 0, 0); private eje = new THREE.Vector4(0, 0, 0, 0); private raiz = new THREE.Vector4(0, 0, 0, 0); private man = new THREE.Vector4(0, 0, 0, 0); private ext = new THREE.Vector4(); private izqB = new THREE.Vector4(); private izqP = new THREE.Vector4(); private objetos = new Objetos(this.escena); private flechas = new Flechas(); private grados = 0; /** para enseñar debilidad: cuánto llega a moverse y cuánto se abulta el músculo */ potencia = { amplitud: 1, vientre: 1 };
  private estado: Estado = { capa: "Músculos", musculos: [], zona: "", lado: "", color: "#E69F00" }; private ro: ResizeObserver; /** momento de la repetición, de 0 a 1 */ fase = 0; parado = false; ritmo = 1; private faseVista = -1; private vivo = true; private indices = false; private tanda = 0; private pedido = false; private traerFino?: () => Promise<void>; private traerPiel?: () => void; private dibujado = 0; private hasta = 0; private pulso = false; private tactil = matchMedia("(pointer: coarse)").matches; private rQuieto = Math.min(devicePixelRatio, 2); private rMov = this.rQuieto; private finos = new Map<Pieza, THREE.BufferGeometry>(); private bastos = new Map<Pieza, THREE.BufferGeometry>(); private margen = 0; private sol!: THREE.DirectionalLight; private raizCerca = ""; private ladoCerca = "r"; private col: Columna | null = null; private pideCol?: Promise<void>; private sucio = true; private detalle = false; private alza = new Map<Pieza, THREE.Vector3>(); private tapan = new Map<string, Pieza[]>(); private rotulos: { p: () => THREE.Vector3; d: HTMLDivElement; h?: number; y: number | null; col?: "i" | "d" }[] = []; private nombres = false; private quietoDesde = 0; private nombrado = false; private sello2 = 0; private capaTexto = document.createElement("div"); private trazos = document.createElementNS("http://www.w3.org/2000/svg", "svg"); private ramas = new THREE.Group(); private ramasDe = ""; private ramaPieza: { g: THREE.Group; p: Pieza }[] = []; private normalNervio = new THREE.Vector3(); private puntoNervio: THREE.Vector3 | null = null; private late = false; private ciclo?: [string, number, number]; private desde = 0; private quieta = false; private leg = new THREE.Vector2(); private marca!: THREE.Group;
  private mat!: { normal: ReturnType<typeof musculo>; activo: ReturnType<typeof musculo>; perdido: ReturnType<typeof musculo>; hueso: THREE.Material; vertebra: THREE.Material; fantasma: THREE.Material; activoF: THREE.Material };

  constructor(private el: HTMLElement, private alTocar: (t: Toque) => void, avance: (p: number) => void, listo: () => void, fallo: (m: string) => void) {
    this.r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    this.r.setPixelRatio(this.rQuieto); this.r.debug.checkShaderErrors = !!import.meta.env.DEV || location.hash === "#prueba"; this.r.toneMapping = THREE.ACESFilmicToneMapping; this.r.toneMappingExposure = 1.1;
    el.appendChild(this.r.domElement); this.trazos.setAttribute("class", "rotulos-trazo"); this.capaTexto.className = "rotulos"; this.trazos.setAttribute("aria-hidden", "true"); this.capaTexto.setAttribute("aria-hidden", "true"); /* los mismos nombres están en el panel como botones */ el.append(this.trazos, this.capaTexto, this.flechas.svg);
    const pm = new THREE.PMREMGenerator(this.r); this.escena.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; this.escena.environmentIntensity = 0.55;
    const luz = (c: number, i: number, x: number, y: number, z: number) => { const l = new THREE.DirectionalLight(c, i); l.position.set(x, y, z); this.cam.add(l); return l; };
    // la luz principal proyecta sombras; su encuadre sigue al punto enfocado
    this.r.shadowMap.enabled = true; this.r.shadowMap.autoUpdate = false; this.r.shadowMap.type = THREE.PCFShadowMap;
    this.sol = new THREE.DirectionalLight(0xfff1e2, 2.5); this.sol.castShadow = true; this.sol.shadow.mapSize.set(this.tactil ? 1024 : 2048, this.tactil ? 1024 : 2048); this.sol.shadow.bias = -0.0004; this.sol.shadow.normalBias = 0.0012; this.escena.add(this.sol, this.sol.target); luz(0x8fc4ff, 1.5, 2.4, 0.6, -1.6); luz(0xffb089, 0.5, 1.5, -1.5, 1.5); this.escena.add(this.cam);
    this.ctl = new OrbitControls(this.cam, this.r.domElement); Object.assign(this.ctl, { enableDamping: true, dampingFactor: 0.08, minDistance: 0.07, maxDistance: 13, zoomSpeed: 0.9 });
    this.ctl.addEventListener("start", () => { this.ultima = undefined; this.meta.va = false; this.vuelo.soltar(); });
    this.margen = margenPrevio; this.vista("cuerpo", 0.4); this.cam.position.copy(this.meta.pos).multiplyScalar(1.25); this.ctl.target.copy(this.meta.mira);
    this.ro = new ResizeObserver(() => this.talla()); this.ro.observe(el);
    let x0 = 0, y0 = 0, dedos = 0; const c = this.r.domElement;
    c.addEventListener("pointerdown", (e) => { dedos++; x0 = e.clientX; y0 = e.clientY; }); c.addEventListener("pointercancel", () => { dedos = 0; });
    c.addEventListener("pointerup", (e) => { const uno = dedos === 1; dedos = Math.max(0, dedos - 1); if (uno && Math.hypot(e.clientX - x0, e.clientY - y0) < 7) this.tocar(e); });
    c.addEventListener("webglcontextlost", (e) => { e.preventDefault(); fallo("memoria"); });
    this.cargar(avance).then(() => { if (this.vivo) { this.pintar(this.estado); listo(); } }, () => fallo("No se pudo cargar el modelo. Revisa la conexión y vuelve a intentar."));
    let quieto = calma();
    let sello = 0, antes = 0, lento = 0.016, cuenta = 0, turno = 0, movia = false, pintado = 0;
    this.r.setAnimationLoop((t) => {
      if (this.quieta || !this.mat || performance.now() < gestoPanel.hasta) { antes = t; return; }
      quieto = calma(); const dt = Math.min(0.25, (t - antes) / 1000); antes = t; const suave = (v: number) => (quieto ? 1 : 1 - Math.exp(-v * dt));
      const anda = this.anda(); if (this.ciclo && !this.parado) this.fase = (this.fase + (dt * this.ritmo) / (anda ? DURA[this.ciclo![0].split(":")[1]] ?? 2.8 : 4.2)) % 1;
      if (this.ciclo && this.fase !== this.faseVista) { this.faseVista = this.fase; const [id, a, b] = this.ciclo, f = this.fase; if (anda) this.andar(f); else { const k = f < 0.35 ? f / 0.35 : f < 0.45 ? 1 : f < 0.92 ? 1 - (f - 0.45) / 0.47 : 0, s = k * k * (3 - 2 * k); this.mover(id, a + (b - a) * s * this.potencia.amplitud, s * this.potencia.vientre); } }
      if (this.late) { const f = (t / 2600) % 1; this.mat.activo.u.uC.value = f < 0.3 ? f / 0.3 : f < 0.55 ? 1 : Math.max(0, 1 - (f - 0.55) / 0.3); this.sucio = true; }
      this.ramas.visible = this.doblado() < 0.02 && (this.mat.activo.u.uP.value as THREE.Vector4).w > 90; for (const r of this.ramaPieza) r.g.position.copy(r.p.malla.position).sub(r.p.malla.userData.p0);
      comun.uT.value = quieto ? 0.4 : t / 1000; const sg = suave(anda ? 24 : 9); comun.uA.value.lerp(this.ang, sg); comun.uL.value.lerp(this.leg, sg); comun.uBz.value.lerp(this.bra, sg); comun.uTr.value.lerp(this.eje, sg); comun.uRz.value.lerp(this.raiz, anda ? sg : suave(6)); comun.uDd.value.lerp(this.man, suave(9)); comun.uEx.value.lerp(this.ext, suave(9)); comun.uLf.value.lerp(this.izqB, sg); comun.uLi.value.lerp(this.izqP, sg); this.objetos.avanzar(suave(7)) && (this.sucio = true); { const q = comun.uBd.value, v = q.z + ((this.franja ? 1 : 0) - q.z) * suave(6); if (Math.abs(v - q.z) > 0.002) this.sucio = true; q.z = v; } { const z = this.meta2() ? this.cad.z : this.cad.z || (this.doblado() < 0.02 ? 0 : comun.uCd.value.z); comun.uCd.value.lerp(this.cad, sg); comun.uCd.value.z = z; } const late = this.pulso || !!this.marca?.visible; if (this.marca?.visible) { const f = quieto ? 0.5 : (t / 1100) % 1; this.marca.quaternion.copy(this.cam.quaternion); const e = this.cam.position.distanceTo(this.marca.position) * (this.punto ? 0.010 : 0.017); this.marca.scale.setScalar(e); this.marca.children[1].scale.setScalar(1 + f * 1.6); ((this.marca.children[1] as THREE.Mesh).material as THREE.Material).opacity = 1 - f; }
      if (this.meta.va) { if (this.vuelo.avanzar(this.cam.position, this.ctl.target, this.meta.pos, this.meta.mira, dt, quieto)) this.meta.va = false; }
      this.ctl.update();
      const reposo = this.doblado() < 0.001 && !this.meta2();
      const dist = this.cam.position.distanceTo(this.ctl.target), z = Math.min(1.1, dist * 0.42); comun.uZ.value = dist;
      this.sol.target.position.copy(this.ctl.target); this.sol.position.set(-0.75, 0.95, 0.55).applyQuaternion(this.cam.quaternion).multiplyScalar(1.4).add(this.ctl.target);
      const sc = this.sol.shadow.camera; if (Math.abs(sc.right - z) > z * 0.03) { sc.left = sc.bottom = -z; sc.right = sc.top = z; sc.near = 0.2; sc.far = 3.4; sc.updateProjectionMatrix(); this.sol.shadow.radius = 2.5; }
      // el elegido se enciende al tocarlo y los demás se apagan un poco
      if (this.mat) { const u = this.mat.normal.u.uAp, v = u.value + (this.apagar - u.value) * suave(6); if (Math.abs(v - u.value) > 0.002) { u.value = v; this.sucio = true; } const k = quieto ? 0 : Math.max(0, 1 - (t - this.destello) / 900), b = this.mat.activo.u.uBrillo; if (k > 0 || b.value !== 1) { b.value = 1 + Math.sin(k * Math.PI) * 0.9; if (k <= 0) b.value = 1; this.sucio = true; } }
      for (const p of this.piezas) { const b = p.malla.userData.p0 as THREE.Vector3 | undefined; if (!b) continue; const o = this.alza.get(p), x = b.x + (o?.x ?? 0), y = b.y + (o?.y ?? 0), q = b.z + (o?.z ?? 0), m = p.malla.position; if (Math.abs(m.x - x) + Math.abs(m.y - y) + Math.abs(m.z - q) > 1e-5) { const k = suave(5.5); m.x += (x - m.x) * k; m.y += (y - m.y) * k; m.z += (q - m.z) * k; this.sucio = true; } }
      // las sombras solo se recalculan si algo se movió
      const firma = this.cam.position.x * 7 + this.cam.position.y * 13 + this.cam.position.z * 17 + dist * 3 + comun.uA.value.lengthSq() * 11 + comun.uL.value.lengthSq() * 19 + comun.uBz.value.lengthSq() * 900 + comun.uCd.value.lengthSq() * 23 + comun.uTr.value.lengthSq() * 29 + comun.uRz.value.lengthSq() * 31 + comun.uDd.value.lengthSq() * 37 + comun.uEx.value.lengthSq() * 410 + comun.uLf.value.lengthSq() * 41 + comun.uLi.value.lengthSq() * 43, mueve = Math.abs(firma - sello) > 1e-4 || this.sucio; sello = firma; this.sucio = false; if (mueve) this.hasta = t + 900;
      // en reposo no se dibuja nada; si solo laten los nervios bastan 30 cuadros
      const falta = this.nombres ? (!this.nombrado ? this.indices : this.rotulos.length > 0 && this.dibujado < this.desde + 600) : this.rotulos.length > 0 && this.dibujado < this.desde + 1000;
      if (t > this.hasta && !falta && (quieto || !late || t - pintado < 31)) { if (!late && dt < 0.06) medida.pulso = medida.pulso * 0.95 + dt * 0.05; movia = false; return; }
      const r = mueve ? this.rMov : this.rQuieto; if (Math.abs(this.r.getPixelRatio() - r) > 0.01) this.r.setPixelRatio(r);
      // al moverse, las sombras se actualizan uno de cada tres cuadros; al parar, una última vez
      if (mueve ? turno++ % 3 === 0 : movia) this.r.shadowMap.needsUpdate = true; movia = mueve; pintado = t;
      for (const p of this.piezas) { const c = reposo; if (p.malla.frustumCulled !== c) { p.malla.frustumCulled = c; if (p.halo) p.halo.frustumCulled = c; } }
      if (!mueve) this.afinar(); this.juntar(dist);
      this.r.render(this.escena, this.cam); this.flechas.dibujar(this.cam, this.el.clientWidth, this.el.clientHeight, this.grados); if (t <= this.hasta || falta) { this.dibujarRotulos(dt); this.dibujado = performance.now(); }
      // si el teléfono no llega a 45 cuadros al moverse, baja la resolución de movimiento en vez de trabarse
      if (mueve && dt < 0.24) { lento = lento * 0.93 + dt * 0.07; medida.ms = Math.round(lento * 1000); medida.r = this.r.getPixelRatio(); if (lento > Math.max(0.022, medida.pulso * 1.35) && ++cuenta > 40) { if (this.rMov > 1.2) this.rMov = Math.max(1.2, this.rMov * 0.85); else if (lento > 0.04) { this.sol.castShadow = false; this.rQuieto = Math.min(this.rQuieto, 1.5); } cuenta = 0; lento = medida.pulso; } }
    });
  }
  /** Cambia a detalle fino lo que está cerca o elegido, y vuelve a la versión ligera de lejos. Pocas piezas por cuadro. */
  private afinar() {
    const lim = this.tactil ? 0.55 : 1.05; if (!this.finos.size) { if (!this.pedido && this.cam.position.distanceTo(this.ctl.target) < lim + 0.1) { this.pedido = true; this.traerFino?.().catch(() => { this.pedido = false; }); } return; } let n = 0; const b = new THREE.Sphere();
    for (const [p, fino] of this.finos) { if (n > 15) { this.hasta = performance.now() + 300; return; } const m = p.malla, g = this.bastos.get(p)!; if (!g.boundingSphere) g.computeBoundingSphere(); b.copy(g.boundingSphere!).applyMatrix4(m.matrixWorld); const d = this.cam.position.distanceTo(b.center) - b.radius, cerca = m.visible && d < (m.geometry === fino ? lim + 0.2 : lim), q = cerca ? fino : g; if (m.geometry !== q) { m.geometry = q; if (p.halo) p.halo.geometry = q; n++; this.r.shadowMap.needsUpdate = true; } }
  }
  /** De lejos todos los huesos se dibujan de una vez; las piezas sueltas siguen sirviendo para tocar. */
  private juntar(dist: number) {
    const h = this.piezas.filter((p) => p.tipo === "h"); if (!this.huesos) { const gs = h.map((p) => { const g = this.bastos.get(p)!, o = new THREE.BufferGeometry(), P = g.getAttribute("position"), n = P.count, a = new Float32Array(n * 3), v = new THREE.Vector3(), M = p.malla.matrix.clone(); p.malla.updateMatrix(); M.copy(p.malla.matrix); for (let i = 0; i < n; i++) v.fromBufferAttribute(P, i).applyMatrix4(M).toArray(a, i * 3); o.setAttribute("position", new THREE.BufferAttribute(a, 3)); for (const [k, t] of [["normal", 3], ["_k", 4], ["_p", 4], ["_h", 1]] as const) { const A = g.getAttribute(k), f = new Float32Array(n * t); for (let i = 0; i < n; i++) for (let c = 0; c < t; c++) f[i * t + c] = A.getComponent(i, c); o.setAttribute(k, new THREE.BufferAttribute(f, t)); } o.setIndex(Array.from(g.index!.array)); return o; }); this.huesos = new THREE.Mesh(mergeGeometries(gs), this.mat.hueso); this.huesos.customDepthMaterial = h[0].malla.customDepthMaterial; this.huesos.castShadow = this.huesos.receiveShadow = true; this.huesos.frustumCulled = false; this.huesos.raycast = () => {}; this.escena.add(this.huesos); }
    const u = dist > 1.5 && !this.raizCerca && h[0].malla.visible; this.huesos.visible = u; for (const p of h) { const m = p.malla.material; if (u && m === this.mat.hueso) p.malla.material = NADA; else if (!u && m === NADA) p.malla.material = this.mat.hueso; }
  }
  private huesos?: THREE.Mesh;
  /** un material por músculo y lado: así cada uno se enciende a su tiempo. Comparten el mismo programa. */
  private pasos = new Map<string, { n: string; l: string; x: ReturnType<typeof musculo> }>(); private tejido!: [THREE.Texture, THREE.Texture];
  private deMarcha(n: string, l: string) { const k = `${n}|${l}`; let p = this.pasos.get(k); if (!p) { p = { n, l, x: musculo(...this.tejido, true) }; p.x.u.uR.value.set("#E69F00"); this.pasos.set(k, p); this.encender(p, this.fase); } return p.x.m; }
  private encender(p: { n: string; l: string; x: ReturnType<typeof musculo> }, f: number) { const v = luz((this.ciclo?.[0].split(":")[1] ?? "sano") as Caso, p.n, p.l !== "r", f), u = p.x.u; /* la izquierda va más apagada: el texto habla de la derecha */ u.uBrillo.value = v; u.uAp.value = 1 - v; u.uC.value = v * 0.6; }
  /** el ciclo que se repite es una marcha */ private anda() { return !!this.ciclo?.[0].startsWith("anda:"); }
  private andar(f: number) { const id = this.ciclo![0]; this.mover(id, f * 100, 0); this.objetos.correr(suelo(f), f, id); for (const p of this.pasos.values()) this.encender(p, f); this.sucio = true; }
  private despertar() { this.hasta = performance.now() + 1100; }
  private talla() { this.despertar(); const w = this.el.clientWidth, h = this.el.clientHeight; if (!w || !h) return; this.r.setSize(w, h); this.cam.aspect = w / h; this.encuadre(); }
  /** Deja libre la parte de abajo que tapa el panel. */
  tapar(px: number) { this.despertar(); const cambia = Math.abs(px - this.margen) > 20; this.margen = margenPrevio = px; this.encuadre(); if (cambia && this.ultima && this.anda()) this.vista(...this.ultima); }
  /** la última vista pedida, mientras nadie mueva la cámara */ private ultima?: [Vista, number, string];
  /** cuánto del alto queda libre; si la ventana es alta y angosta, como en una tableta vertical, cuenta menos para que el ancho también quepa */
  private cabe(min = 0.4) { const h = this.el.clientHeight || 1, u = Math.max(min, 1 - (this.margen ? this.margen + ARRIBA : 0) / h); return u * Math.min(1, this.el.clientWidth / (u * h) / 0.62 || 1); }
  private encuadre() { const w = this.el.clientWidth, h = this.el.clientHeight; if (this.margen) this.cam.setViewOffset(w, h, 0, (this.margen - ARRIBA) / 2, w, h); else this.cam.clearViewOffset(); this.cam.updateProjectionMatrix(); }

  private async cargar(avance: (p: number) => void) {
    const tl = new THREE.TextureLoader(), tex = async (n: string) => { const t = await tl.loadAsync(`${base}modelos/${n}.webp`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = Math.min(8, this.r.capabilities.getMaxAnisotropy()); return t; };
    const [d, n, g] = await Promise.all([tex("fibra-datos"), tex("fibra-normal"), new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`${base}modelos/kinova-ligero.glb`, (e) => avance(Math.min(1, e.loaded / (e.total || 4e6))))]);
    if (!this.vivo) return;
    this.tejido = [d, n]; this.mat = { normal: musculo(d, n, false), activo: musculo(d, n, true), perdido: musculo(d, n, true, true), hueso: hueso(), vertebra: fantasma("#7C745F", 0.05, 0.6), activoF: fantasma("#C2402C", 0.16, 0.6), fantasma: fantasma("#4B6E92", 0.012, 0.2) };
    const prof = sombra(), porNombre = new Map<string, Pieza>(); const mallas: THREE.Mesh[] = []; g.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh) mallas.push(o as THREE.Mesh); });
    for (const m of mallas) {
      const [tipo, nombre, lado, cp] = String(m.userData.k ?? m.parent?.userData.k).split("|"); m.frustumCulled = false; m.customDepthMaterial = prof; m.receiveShadow = true; const p: Pieza = { tipo: tipo === "c" && MUSCULOS.some((f) => f.nombre === nombre) ? "m" : tipo, nombre, lado, malla: m, capa: +cp || 0 }; porNombre.set(m.name || m.parent!.name, p); this.bastos.set(p, m.geometry); const basto = m.geometry; m.raycast = (rc, hits) => { if (!basto.boundingSphere) basto.computeBoundingSphere(); if (!rc.ray.intersectsSphere(ESFERA.copy(basto.boundingSphere!).applyMatrix4(m.matrixWorld))) return; const g = m.geometry; if (!basto.boundsTree) basto.boundsTree = new MeshBVH(basto); m.geometry = basto; acceleratedRaycast.call(m, rc, hits); m.geometry = g; };
      if (tipo === "h") { const b = new THREE.Box3().setFromObject(m), c = b.getCenter(new THREE.Vector3()); m.userData.cuello = nombre === "cartilago" ? Math.abs(c.x) < 0.04 && c.y > 1.38 : (Math.abs(c.x) < 0.012 && c.y > 1.36 && c.y < 1.56 && c.z < 0.02) || (c.y > 1.34 && c.y < 1.45 && c.z < 0 && Math.abs(c.x) < 0.09 && b.max.y - b.min.y < 0.09) || (Math.abs(c.x) < 0.012 && c.y > 0.9 && c.y < 1.13); }
      if (tipo === "n") { m.material = nervio(false); m.renderOrder = 2; const h = new THREE.Mesh(m.geometry, nervio(true)); h.frustumCulled = false; h.renderOrder = 4; h.visible = false; m.add(h); p.halo = h; }
      m.userData.p0 = m.position.clone(); this.piezas.push(p);
    }
    this.escena.add(g.scene);
    const aro = (a: number, b: number, c: string) => { const m = new THREE.Mesh(new THREE.RingGeometry(a, b, 40), new THREE.MeshBasicMaterial({ color: c, transparent: true, depthTest: false, toneMapped: false })); m.renderOrder = 9; return m; };
    this.marca = new THREE.Group(); this.marca.add(aro(0, 0.55, "#FF4A3D"), aro(0.85, 1.05, "#FF4A3D"), aro(0.5, 0.68, "#FFFFFF")); this.marca.visible = false; this.escena.add(this.marca);
    // primero aparece el cuerpo ligero; el detalle fino y la piel llegan después
    this.traerFino = async () => { const q = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`${base}modelos/kinova.glb`); if (!this.vivo) return; q.scene.traverse((o) => { const m = o as THREE.Mesh, p = m.isMesh && porNombre.get(m.name || m.parent!.name); if (p) { this.finos.set(p, m.geometry); } }); this.ramasDe = ""; this.pintar(this.estado); this.despertar(); };
    let pedida = false; this.traerPiel = () => { if (pedida) return; pedida = true; new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`${base}modelos/piel.glb`).then((q) => { if (!this.vivo) return; const pm = piel(); const l: THREE.Mesh[] = []; q.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh) l.push(o as THREE.Mesh); }); for (const m of l) { const [tipo, nombre, lado] = String(m.userData.k ?? m.parent?.userData.k).split("|"); m.visible = false; m.frustumCulled = false; m.material = tipo === "s" ? pm : territorio(); m.renderOrder = tipo === "s" ? 0 : 3; this.piezas.push({ tipo, nombre, lado, malla: m, capa: 0 }); } this.escena.add(q.scene); this.pintar(this.estado); }).catch(() => { pedida = false; }); }; setTimeout(() => this.traerPiel?.(), 9000);
    // índices para tocar y nombrar: se preparan de a poco, sin bloquear
    const cola = this.piezas.filter((p) => p.tipo !== "n").map((p) => this.bastos.get(p)!); const poco = () => { if (!this.vivo) return; const t0 = performance.now(); while (cola.length && performance.now() - t0 < 5) { const g = cola.pop()!; if (!g.boundsTree) g.boundsTree = new MeshBVH(g); } if (cola.length) setTimeout(poco, 24); else { this.indices = true; this.despertar(); } }; setTimeout(poco, 200);
  }

  pintar(e: Estado) {
    this.estado = e; this.sucio = true; if (!this.mat) return; if (e.capa === "Piel" || e.zonas?.length) this.traerPiel?.();
    const fichas = MUSCULOS.filter((m) => e.musculos.includes(m.nombre)), hay = e.musculos.length > 0 || !!e.zona;
    const raices = COLOR[e.zona] ? [e.zona] : RAIZ.filter((z) => musculosDe(z).some((m) => fichas.includes(m))).map((z) => z.id);
    const res = fichas.flatMap((m) => DE_FICHA.filter(([es]) => es.test(m.nervio)).map(([, en]) => en)); for (const [r, , z] of NERVIOS) if (z && z === e.zona) res.push(r); const sep = !!e.separar && hay && e.capa === "Músculos" && !this.detalle && !e.lesion, ls = ATRAS.test(e.musculos[0] ?? "") ? "r" : "l"; this.alza.clear(); const ocultos = new Set<Pieza>(); if (sep) this.preparar(e.musculos, ls, ocultos); this.apagar = sep ? 1 : 0;
    const deCerca = !!this.col && !!this.raizCerca; if (this.col) { this.col.grupo.visible = deCerca; if (deCerca) this.col.pintar(this.raizCerca, this.ladoCerca); }
    const piel = e.capa === "Piel", les = e.lesion; const suma: THREE.Vector3[] = [];
    this.ramificar(e.separar && hay && e.capa === "Músculos" && !e.lesion && e.musculos.length === 1 ? e.musculos[0] : "", ls);
    this.mat.activo.u.uR.value.set(les ? "#7FD1A8" : e.color); this.mat.perdido.u.uR.value.set("#FF6A5A"); const lado = (l: string) => (sep ? l === ls : !e.lado || l === e.lado);
    for (const p of this.piezas) {
      if (deCerca) { const rama = p.tipo === "n" && /^C|^T1$/.test(this.raizCerca) && (/^Fascículo/.test(p.nombre) || (/runk|Posterior cord/.test(p.nombre) && !/ympathetic|ccessory|agus/.test(p.nombre))), si = rama && p.lado === this.ladoCerca && !!TRONCO[this.raizCerca]?.test(p.nombre); p.malla.visible = rama; if (rama) { const u = (p.malla.material as THREE.ShaderMaterial).uniforms; u.c.value.set(si ? COLOR[this.raizCerca] : "#E3D0A6"); u.corte.value = -9; u.vivo.value = si ? 1 : 0; u.alfa.value = 1; p.malla.renderOrder = 2; p.halo!.visible = false; } continue; }
      if (p.tipo === "s") { p.malla.visible = piel; continue; }
      if (p.tipo === "z") { p.malla.visible = (e.zonas ?? []).includes(p.nombre) && lado(p.lado); const u = (p.malla.material as THREE.ShaderMaterial).uniforms; u.c.value.set(e.color); u.a.value = piel ? 0.9 : 0.3; continue; }
      if (p.tipo === "h") { p.malla.visible = !piel; const v = !!this.raizCerca && !!p.malla.userData.cuello; p.malla.material = v ? this.mat.vertebra : this.mat.hueso; p.malla.castShadow = !v; p.malla.renderOrder = v ? 3 : 0; continue; }
      if (p.tipo === "n") {
        const raiz = COLOR[p.nombre], cortado = !!les && lado(p.lado) && les.nervio.test(p.nombre), si = les ? cortado : hay && lado(p.lado) && (raiz ? raices.includes(p.nombre) : res.some((r) => r.test(p.nombre)) || raices.some((r) => TRONCO[r]?.test(p.nombre))), eje = /Medula|Spinal ganglion|root of spinal/.test(p.nombre) && (!!this.raizCerca || e.capa === "Nervios");
        for (const m of [p.malla, p.halo!]) { const u = (m.material as THREE.ShaderMaterial).uniforms; u.c.value.set(raiz ?? (si ? e.color : "#E0AE2E")); u.corte.value = cortado ? les!.y : -9; u.vivo.value = si ? (e.senal ?? 1) : !hay && e.capa === "Nervios" ? 1 : 0; u.alfa.value = hay && !si && !eje ? 0.16 : 1; }
        p.halo!.visible = !piel && (si || (!hay && !!raiz && e.capa === "Nervios")); // en reposo se ocultan los pectorales: el modelo de origen los dibuja por encima del músculo
        if (cortado) suma.push(...this.enAltura(p, les!.y));
        p.malla.visible = !piel && !e.sinNervios && (hay || e.capa !== "Músculos" || !/pectoral/.test(p.nombre)) && (!hay || si || eje || e.capa !== "Músculos");
        // lo elegido se ve aunque pase por detrás de un músculo
        p.malla.renderOrder = si ? 5 : 2; p.halo!.renderOrder = si ? 6 : 4; (p.halo!.material as THREE.Material).depthTest = !si; (p.malla.material as THREE.Material).depthTest = !(si && sep); continue;
      }
      if (e.marcha) { const sin = p.lado === "r" && e.marcha.falla.includes(p.nombre), t = sin || DE_MARCHA.includes(p.nombre); p.malla.visible = !piel; p.malla.material = sin ? this.mat.perdido.m : t ? this.deMarcha(p.nombre, p.lado) : this.mat.fantasma; p.malla.castShadow = t; p.malla.renderOrder = t ? 0 : 3; continue; }
      const roto = !!les && p.tipo === "m" && les.perdidos.includes(p.nombre) && lado(p.lado), si = roto || ((p.tipo === "m" || p.tipo === "c") && e.musculos.includes(p.nombre) && lado(p.lado));
      p.malla.visible = !piel && (si || e.capa !== "Huesos") && !ocultos.has(p) && (si || !p.capa || p.capa > (e.pelado ?? 0)); p.malla.material = roto ? this.mat.perdido.m : si ? (e.capa === "Nervios" ? this.mat.activoF : this.mat.activo.m) : (hay && !sep) || e.capa === "Nervios" ? this.mat.fantasma : this.mat.normal.m; p.malla.castShadow = roto || p.malla.material === this.mat.activo.m || p.malla.material === this.mat.normal.m;
      p.malla.renderOrder = p.malla.material === this.mat.fantasma || p.malla.material === this.mat.activoF ? 3 : 0;
    }
    if (this.marca && !this.punto) { this.marca.visible = !!les && suma.length > 0 && !piel && !e.sinMarca; if (les && suma.length) this.marca.position.copy(suma.reduce((a, b) => a.add(b), new THREE.Vector3()).divideScalar(suma.length)); }
    this.pulso = deCerca || this.ramaPieza.length > 0 || this.piezas.some((p) => p.malla.visible && (p.tipo === "z" || (p.tipo === "n" && (p.malla.material as THREE.ShaderMaterial).uniforms.vivo.value > 0))); this.despertar();
  }
  /** Calcula hacia dónde se desprende cada pieza elegida y qué músculos la tapan. */
  private apagar = 0; private destello = -9999;
  private preparar(nombres: string[], lado: string, ocultos: Set<Pieza>) {
    this.escena.updateMatrixWorld(true); const el = this.piezas.filter((p) => /[mc]/.test(p.tipo) && nombres.includes(p.nombre) && p.lado === lado); if (!el.length) return; const s = lado === "l" ? 1 : -1, varios = nombres.length > 1;
    const centro = (p: Pieza) => { const g = p.malla.geometry; if (!g.boundingBox) g.computeBoundingBox(); return g.boundingBox!.getCenter(new THREE.Vector3()).multiply(p.malla.scale).add(p.malla.userData.p0); }; const cs = el.map(centro), medio = cs.reduce((a, b) => a.clone().add(b), new THREE.Vector3()).divideScalar(cs.length);
    const clave = lado + nombres.join(); let tapas = this.tapan.get(clave); const nueva = !tapas; tapas ??= [];
    const otras = nueva ? this.piezas.filter((p) => (p.tipo === "m" || p.tipo === "c") && p.lado === lado && !el.includes(p)) : []; const cuenta = new Map<Pieza, number>(); let rayos = 0;
    const caja = new THREE.Box3(); for (const p of el) caja.expandByObject(p.malla); const talla = Math.min(1, caja.getSize(new THREE.Vector3()).length() / 0.3);
    el.forEach((p, i) => { const c = cs[i], brazo = Math.abs(c.x) > 0.16 && c.y > 0.7, pierna = c.y < 0.8; const eje = brazo ? new THREE.Vector3(s * 0.21, c.y, -0.03) : pierna ? new THREE.Vector3(s * 0.08, c.y, -0.03) : new THREE.Vector3(0, c.y, -0.01); const fuera = c.clone().sub(eje).setY(0); if (fuera.lengthSq() < 1e-5) fuera.set(s, 0, 0); fuera.normalize();
      const o = fuera.clone().multiplyScalar(varios ? 0.03 : 0.05).add(new THREE.Vector3(s * (varios ? 0.035 : 0.085), varios ? 0 : 0.015, 0)); if (varios) o.add(c.clone().sub(medio).multiply(new THREE.Vector3(0.28, 0.2, 0.25))); else if (el.length > 1) o.add(c.clone().sub(medio).multiplyScalar(0.55)); o.multiplyScalar(talla); this.alza.set(p, o);
      if (nueva) { const P = p.malla.geometry.getAttribute("position"), n = varios ? 7 : 26, ray = new THREE.Raycaster(); ray.far = 0.07; for (let k = 0; k < n; k++) { const v = new THREE.Vector3().fromBufferAttribute(P, Math.floor(((k + 0.5) / n) * P.count)).multiply(p.malla.scale).add(p.malla.userData.p0); rayos++; ray.set(v.addScaledVector(fuera, 0.001), fuera); const vistos = new Set<THREE.Object3D>(); for (const h of ray.intersectObjects(otras.map((x) => x.malla), false)) vistos.add(h.object); for (const q of otras) if (vistos.has(q.malla)) cuenta.set(q, (cuenta.get(q) ?? 0) + 1); } } });
    // también se aparta lo que quede entre la cámara y el músculo ya separado
    if (nueva && !varios) { const a = ATRAS.test(nombres[0]) ? Math.PI - 0.32 * s : 0.32 * s, hacia = new THREE.Vector3(Math.sin(a), 0.07, Math.cos(a)).normalize(), ray = new THREE.Raycaster(), ve = new Map<Pieza, number>(); ray.far = 0.6; let n = 0; for (const p of el) { const P = p.malla.geometry.getAttribute("position"), o = this.alza.get(p)!; for (let k = 0; k < 24; k++) { const v = new THREE.Vector3().fromBufferAttribute(P, Math.floor(((k + 0.5) / 24) * P.count)).multiply(p.malla.scale).add(p.malla.userData.p0).add(o); n++; ray.set(v, hacia); const vistos = new Set(ray.intersectObjects(otras.map((x) => x.malla), false).map((h) => h.object)); for (const q of otras) if (vistos.has(q.malla)) ve.set(q, (ve.get(q) ?? 0) + 1); } } for (const [q, k] of ve) if (k / n > 0.14 && !tapas.includes(q)) tapas.push(q); }
    if (nueva) { for (const [q, n] of cuenta) if (!tapas.includes(q) && n / rayos > (varios ? 0.1 : 0.16)) tapas.push(q); this.tapan.set(clave, tapas); } for (const q of tapas) ocultos.add(q);
  }
  /** Dibuja las terminaciones nerviosas del músculo desprendido. */
  private ramificar(nombre: string, lado: string) {
    const clave = nombre + lado; if (this.ramasDe === clave) return; this.ramasDe = clave; this.ramaPieza = []; this.puntoNervio = null; this.ramas.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && m.geometry !== PLACA) m.geometry.dispose(); }); this.ramas.clear(); if (!nombre) return; if (!this.ramas.parent) this.escena.add(this.ramas);
    const ps = this.piezas.filter((p) => p.tipo === "m" && p.nombre === nombre && p.lado === lado); if (!ps.length) return; const ficha = MUSCULOS.find((m) => m.nombre === nombre), re = ficha ? DE_FICHA.filter(([es]) => es.test(ficha.nervio)).map(([, en]) => en) : []; this.escena.updateMatrixWorld(true);
    const nv = this.piezas.filter((p) => p.tipo === "n" && p.lado === lado && re.some((r) => r.test(p.nombre))).flatMap((p) => this.puntos(p, () => true)).filter((_, i) => i % 3 === 0), por = Math.max(9, Math.round(34 / ps.length));
    for (const p of ps) { const g = this.bastos.get(p) ?? p.malla.geometry, P = g.getAttribute("position"), K = g.getAttribute("_k"), p0 = p.malla.userData.p0 as THREE.Vector3; let ent = new THREE.Vector3(), tronco: THREE.Vector3 | null = null, d = 9; const s = lado === "l" ? 1 : -1, eje = new THREE.Vector3(s * 0.1, 0, -0.02); for (let i = 0; i < P.count; i += 5) { const k = K.getZ(i); if (k < 0.25 || k > 0.62) continue; const v = new THREE.Vector3().fromBufferAttribute(P, i).multiply(p.malla.scale).add(p0); if (nv.length) { for (const q of nv) { const e = v.distanceToSquared(q); if (e < d) { d = e; ent = v; tronco = q; } } } else { const e = Math.hypot(v.x - eje.x, v.z - eje.z) + Math.abs(k - 0.4) * 0.05; if (e < d) { d = e; ent = v; } } }
      const a = arbol(g, p.malla.scale, p0, ent, por); if (!a.tubos.length) continue; if (tronco && tronco.distanceTo(a.entrada) < 0.09) { const m = tronco.clone().lerp(a.entrada, 0.5).addScaledVector(a.normal, 0.004); a.tubos.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([tronco, m, a.entrada]), 20, 0.0018, 8)); } const G = new THREE.Group(), geo = mergeGeometries(a.tubos.map((x) => { x.deleteAttribute("uv"); return x; })); const o = a.entrada.clone().add(this.alza.get(p) ?? new THREE.Vector3());
      for (const fondo of [false, true]) { const mat = nervio(false); mat.uniforms.c.value.set("#FFC93C"); mat.uniforms.vivo.value = 1; mat.uniforms.g.value = 0; mat.uniforms.o.value.copy(o); mat.uniforms.paso.value = 9; if (fondo) { mat.depthTest = false; mat.depthWrite = false; mat.uniforms.alfa.value = 0.3; } const m = new THREE.Mesh(geo, mat); m.renderOrder = fondo ? 7 : 2; m.frustumCulled = false; m.raycast = () => {}; G.add(m); }
      const pl = new THREE.InstancedMesh(PLACA, new THREE.MeshPhysicalMaterial({ color: "#FFE39A", emissive: "#FFB000", emissiveIntensity: 0.55, roughness: 0.35, clearcoat: 0.6 }), a.placas.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0); a.placas.forEach((x, i) => pl.setMatrixAt(i, M.compose(x.p, q.setFromUnitVectors(Y, x.n), new THREE.Vector3(1, 1, 1)))); pl.frustumCulled = false; pl.raycast = () => {}; pl.renderOrder = 2; G.add(pl); this.ramas.add(G); this.ramaPieza.push({ g: G, p }); if (!this.puntoNervio) { this.puntoNervio = a.entrada.clone().sub(p0); this.normalNervio.copy(a.normal); } }
  }
  /** Encuadra la raíz y el músculo juntos para ver el recorrido del nervio. */
  recorrido(nombre: string, raiz: string, lado: string) { this.detalle = true; this.raizCerca = ""; this.pintar(this.estado); this.rotular([]); const caja = new THREE.Box3(); this.escena.updateMatrixWorld(true); for (const p of this.piezas) if (p.lado === lado && ((p.tipo === "m" && p.nombre === nombre) || (p.tipo === "n" && p.nombre === raiz))) caja.expandByObject(p.malla); if (caja.isEmpty()) return; const c = caja.getCenter(new THREE.Vector3()), t = caja.getSize(new THREE.Vector3()), u = this.cabe(), tg = Math.tan((14 * Math.PI) / 180), d = Math.max((t.y * 0.62 + 0.03) / (tg * u), (t.x * 0.62 + 0.03) / (tg * this.cam.aspect)), s = lado === "l" ? 1 : -1, at = ATRAS.test(nombre), a = at ? Math.PI - 0.25 * s : 0.25 * s; this.meta.mira.copy(c); this.meta.pos.set(c.x + Math.sin(a) * d, c.y + d * 0.08, c.z + Math.cos(a) * d); this.meta.va = true; }
  /** Mira la entrada del nervio (o el vientre completo) desde el lado que no tapa ningún hueso. */
  terminales(nombre: string, lado: string, todo: boolean) {
    this.detalle = true; this.raizCerca = ""; this.pintar(this.estado); this.rotular([]); this.escena.updateMatrixWorld(true); const z = this.ramaPieza[0]; if (!z || !this.puntoNervio) return false; const caja = new THREE.Box3(); for (const p of this.piezas) if (p.tipo === "m" && p.nombre === nombre && p.lado === lado) caja.expandByObject(p.malla);
    const q = this.puntoNervio.clone().add(z.p.malla.position), c = todo ? caja.getCenter(new THREE.Vector3()) : q.clone(), t = caja.getSize(new THREE.Vector3()), u = this.cabe(), tg = Math.tan((14 * Math.PI) / 180), d = todo ? Math.max((t.y * 0.42) / (tg * u), (Math.max(t.x, t.z) * 0.55) / (tg * this.cam.aspect)) : 0.055 / (tg * u), huesos = this.piezas.filter((p) => p.tipo === "h" && p.malla.visible).map((p) => p.malla), ray = new THREE.Raycaster(), frente = ATRAS.test(nombre) ? -1 : 1; let mejor = -9, dir = new THREE.Vector3(0, 0, frente);
    for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2, v = new THREE.Vector3(Math.sin(a), 0.12, Math.cos(a)).normalize(); ray.set(q.clone().addScaledVector(v, 0.004), v); ray.far = d; const nota = v.dot(this.normalNervio) + (todo ? 1.3 : 0.45) * v.z * frente + 0.2 * v.x * (lado === "l" ? 1 : -1) - (ray.intersectObjects(huesos, false).length ? 2 : 0); if (nota > mejor) { mejor = nota; dir = v; } }
    this.meta.mira.copy(c); this.meta.pos.copy(c).addScaledVector(dir, d); this.meta.va = true; return true;
  }
  /** Contracción repetida sin mover la articulación. */
  latir(v: boolean) { this.late = v; if (!v && this.mat) this.mat.activo.u.uC.value = 0; }
  /** Repite un ejercicio en el cuerpo: ida, pausa breve y vuelta lenta. */
  /** cambia lo que se repite sin perder el momento del paso ni la pausa */
  cambiar(a: [string, number, number]) { const f = this.fase, p = this.parado; this.repetir(a); this.fase = f; this.parado = p; }
  repetir(a?: [string, number, number]) { this.ciclo = a; this.objetos.poner(a ? a[0].startsWith("anda:") ? a[0].endsWith(":b") ? "anda:b" : /sano|caido/.test(a[0]) ? "anda" : a[0].slice(5) : /^(?:ej|mal):(.+)/.exec(a[0])?.[1] : undefined); this.flechas.poner(a?.[0].startsWith("mal:") ? a[0].slice(4) : ""); const q = calma(); this.parado = q; this.fase = q ? 0.4 : 0; this.faseVista = -1; if (!a) this.mover("", 0, 0); }
  pausa(v: boolean) { this.quieta = v; this.despertar(); }
  /** Corta el músculo elegido en oblicuo para enseñar sus fascículos. `t` de 0 a 1; null lo cierra. */
  cortar(nombre: string, t: number | null) {
    if (!this.mat) return; const u = this.mat.activo.u.uP.value as THREE.Vector4; const abrir = u.w > 90; if (t === null) { u.set(0, 0, 0, 99); this.sucio = true; return; }
    const l = ATRAS.test(nombre) ? "r" : "l", ps = this.piezas.filter((p) => /[mc]/.test(p.tipo) && p.nombre === nombre && p.lado === l); if (!ps.length) return; const a = new THREE.Vector3(), b = new THREE.Vector3(); let na = 0, nb = 0;
    for (const p of ps) { const q = p.malla.position.clone(); p.malla.position.copy(p.malla.userData.p0).add(this.alza.get(p) ?? new THREE.Vector3()); p.malla.updateWorldMatrix(true, false); for (const v of this.puntos(p, (k) => k < 0.1)) { a.add(v); na++; } for (const v of this.puntos(p, (k) => k > 0.9)) { b.add(v); nb++; } p.malla.position.copy(q); p.malla.updateWorldMatrix(true, false); } a.divideScalar(na || 1); b.divideScalar(nb || 1);
    const eje = b.clone().sub(a), c = a.clone().addScaledVector(eje, 0.15 + t * 0.7), mira = this.meta.pos.clone().sub(this.meta.mira).setY(0).normalize().add(new THREE.Vector3(0, -eje.y > 0 ? -0.32 : 0.32, 0)).normalize(), n = eje.normalize().multiplyScalar(0.72).add(mira.clone().multiplyScalar(0.7)).normalize(); u.set(n.x, n.y, n.z, c.dot(n)); this.sucio = true;
    if (abrir) { const util = this.cabe(), d = 0.52 / util, der = new THREE.Vector3(0, 1, 0).cross(mira).normalize(), m = c.clone().addScaledVector(der, d * 0.2494 * this.cam.aspect * 0.24); this.meta.mira.copy(m); this.meta.pos.copy(m).addScaledVector(mira, d); this.meta.va = true; }
  }
  /** Encuadra lo elegido dejando sitio a la derecha para los rótulos. */
  presentar(nombres: string[], lejos = 0) {
    if (!this.mat || !nombres.length) return; this.destello = performance.now(); this.salirDetalle(); const atras = ATRAS.test(nombres[0]), l = atras ? "r" : "l", s = l === "l" ? 1 : -1, caja = new THREE.Box3(); this.escena.updateMatrixWorld(true); for (const p of this.piezas) if (/[mc]/.test(p.tipo) && nombres.includes(p.nombre) && p.lado === l) caja.expandByObject(p.malla); if (caja.isEmpty()) return;
    const c = caja.getCenter(new THREE.Vector3()), t = caja.getSize(new THREE.Vector3()), util = this.cabe(), d = Math.max(0.95, Math.max(t.y * 2.9, 0.9), lejos) / util, a = atras ? Math.PI - 0.32 * s : 0.32 * s, hw = d * Math.tan((14 * Math.PI) / 180) * this.cam.aspect;
    c.x *= 0.85; c.add(new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)).multiplyScalar(hw * 0.2)); this.meta.mira.copy(c); this.meta.pos.set(c.x + Math.sin(a) * d, c.y + d * 0.07, c.z + Math.cos(a) * d); this.meta.va = true;
  }
  /** Rótulos con línea guía. `de`: origen, inserción o centro del músculo, o la marca de lesión. */
  rotular(lista: { titulo: string; nota?: string; musculo?: string; de: "origen" | "insercion" | "centro" | "marca" | "nervio"; tocar?: () => void }[]) { this.despertar();
    this.nombres = false; this.capaTexto.classList.remove("atlas");
    this.capaTexto.replaceChildren(); this.trazos.replaceChildren(); this.rotulos = []; this.desde = performance.now(); if (!this.mat) return; this.escena.updateMatrixWorld(true); if (this.raizCerca && this.col) return this.rotularRaices();
    for (const r of lista) { const ps = this.piezas.filter((p) => /[mc]/.test(p.tipo) && p.nombre === r.musculo && p.lado === (this.estado.lado || (ATRAS.test(this.estado.musculos[0] ?? "") ? "r" : "l"))), p = ps[0]; let f: () => THREE.Vector3;
      if (r.de === "marca") f = () => this.marca.position.clone(); else if (r.de === "nervio") { if (!p || !this.puntoNervio || !this.ramaPieza.length) continue; const q = this.puntoNervio, z = this.ramaPieza[0].p; f = () => q.clone().add(z.malla.position); } else { if (!p) continue; const f0 = (t: number) => (r.de === "origen" ? t < 0.08 : r.de === "insercion" ? t > 0.92 : t > 0.4 && t < 0.6); const ahora = p.malla.position.clone(); p.malla.position.copy(p.malla.userData.p0); p.malla.updateWorldMatrix(true, false); const v = this.puntos(p, f0); p.malla.position.copy(ahora); if (!v.length) continue; const m = v.reduce((a, b) => a.add(b), new THREE.Vector3()).divideScalar(v.length).sub(p.malla.userData.p0); f = () => m.clone().add(p.malla.position); }
      const d = document.createElement("div"), b = document.createElement("strong"), n = document.createElement("span"); b.textContent = r.titulo; n.textContent = r.nota ?? ""; d.append(b, n); if (r.tocar) { d.classList.add("toca"); d.onclick = r.tocar; } this.capaTexto.append(d); this.trazos.append(document.createElementNS("http://www.w3.org/2000/svg", "path"), document.createElementNS("http://www.w3.org/2000/svg", "circle")); this.rotulos.push({ p: f, d, y: null }); }
  }
  /** Modo atlas: nombra solo lo que se ve. Se recalcula cuando la cámara se detiene. */
  nombrar(v: boolean) { this.despertar(); if (v && this.nombres) { this.nombrado = false; return; } if (!v && !this.nombres) return; this.rotular([]); this.nombres = v; this.nombrado = false; this.capaTexto.classList.toggle("atlas", v); }
  /** Mira qué músculos se ven, en tandas cortas para no frenar el giro. */
  private async calcularNombres() {
    const turno = ++this.tanda; let t0 = performance.now();
    const W = this.el.clientWidth, H = this.el.clientHeight, util = H - this.margen, ray = new THREE.Raycaster(), ps = this.piezas.filter((p) => p.malla.visible && /[mc]/.test(p.tipo) && p.malla.material === this.mat.normal.m), huesos = this.piezas.filter((p) => p.tipo === "h" && p.malla.visible), de = new Map<THREE.Object3D, Pieza>(ps.map((p) => [p.malla, p])), visto = new Map<string, { n: number; x: number; y: number; h: THREE.Vector3[] }>(); this.escena.updateMatrixWorld(true);
    const objs = [...ps, ...huesos].map((p) => p.malla), cols = W < 600 ? 26 : 36, filas = 26; /* la rejilla se ajusta al ancho que ocupa el cuerpo */ let x0 = 1, x1 = 0; for (const p of ps) { const c = new THREE.Box3().setFromObject(p.malla); for (const q of [c.min, c.max]) { const u = (q.project(this.cam).x + 1) / 2; x0 = Math.min(x0, u); x1 = Math.max(x1, u); } } x0 = Math.max(0, x0 - 0.02); x1 = Math.min(1, x1 + 0.02); for (let i = 0; i < cols; i++) { if (performance.now() - t0 > 5) { await new Promise((r) => setTimeout(r, 0)); if (turno !== this.tanda || !this.nombrado || !this.nombres) return; t0 = performance.now(); } for (let j = 0; j < filas; j++) { const x = x0 + ((x1 - x0) * (i + 0.5)) / cols, y = (74 + (util - 84) * ((j + 0.5) / filas)) / H; ray.setFromCamera(new THREE.Vector2(x * 2 - 1, 1 - y * 2), this.cam); const h = ray.intersectObjects(objs, false)[0], p = h && de.get(h.object); if (!p) continue; const cl = `${p.nombre}|${p.lado}`, q = visto.get(cl) ?? { n: 0, x: 0, y: 0, h: [] }; q.n++; q.x += x; q.y += y; q.h.push(h.point); visto.set(cl, q); } }
    const max = W < 600 ? 5 : 8, todo = [...visto].map(([cl, q]) => { const nombre = cl.split("|")[0]; const m = q.h.reduce((a, b) => a.clone().add(b), new THREE.Vector3()).divideScalar(q.n), p = q.h.reduce((a, b) => (b.distanceTo(m) < a.distanceTo(m) ? b : a), q.h[0]); const v = p.clone().project(this.cam); return { nombre, n: q.n + (MUSCULOS.some((x) => x.nombre === nombre) ? 1.5 : 0), p, x: (v.x + 1) / 2, y: (1 - v.y) / 2 }; }).sort((a, b) => b.n - a.n); const izq: typeof todo = [], der: typeof todo = [], ya = new Set<string>(); // cada músculo se nombra una vez, en el lado con más sitio
    for (const t of todo) { if (ya.has(t.nombre)) continue; const par = todo.filter((o) => o.nombre === t.nombre), carga = (p: (typeof todo)[number]) => { const l = p.x < 0.5 ? izq : der; return l.length >= max ? 99 : l.length + 2 * l.filter((o) => Math.abs(o.y - p.y) < 0.09).length + (Math.abs(p.x - 0.5) < 0.02 ? 0.5 : 0); }, c = [...par].sort((a, b) => carga(a) - carga(b))[0], l = c.x < 0.5 ? izq : der; if (l.length < max) { l.push(c); ya.add(t.nombre); } }
    if (turno !== this.tanda) return; this.despertar(); this.capaTexto.replaceChildren(); this.trazos.replaceChildren(); this.rotulos = []; this.desde = performance.now() - 200; for (const [l, col] of [[izq, "i"], [der, "d"]] as const) for (const t of l) { const d = document.createElement("div"), b = document.createElement("strong"); b.textContent = t.nombre.replace("cleidomastoideo", "cleido\u00ADmastoideo"); d.append(b); d.className = "toca"; d.onclick = () => this.alTocar({ texto: t.nombre, musculo: t.nombre }); this.capaTexto.append(d); this.trazos.append(document.createElementNS("http://www.w3.org/2000/svg", "path"), document.createElementNS("http://www.w3.org/2000/svg", "circle")); this.rotulos.push({ p: () => t.p.clone(), d, y: null, col }); }
  }
  /** espacio que ocupa la muesca del teléfono, medido al cambiar de tamaño */
  private _muesca = { h: 0, v: 0 };
  private get muesca() { if (this._muesca.h !== this.el.clientHeight) this._muesca = { h: this.el.clientHeight, v: parseFloat(getComputedStyle(this.capaTexto).scrollMarginTop) || 0 }; return this._muesca.v; }
  private dibujarAtlas() {
    const W = this.el.clientWidth, H = this.el.clientHeight, util = H - this.margen, ancho = Math.min(170, W * 0.27), k = Math.min(1, Math.max(0, (performance.now() - this.desde - 200) / 260));
    for (const col of ["i", "d"] as const) { const q = this.rotulos.map((r, i) => ({ r, i })).filter((o) => o.r.col === col).map((o) => { const v = o.r.p().project(this.cam); return { ...o, x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H }; }).sort((a, b) => a.y - b.y); let y = 78 + this.muesca; const x0 = col === "i" ? 12 : W - ancho - 12; q.forEach((o, j) => { const resto = q.slice(j).reduce((a, b) => a + this.altura(b.r) + 10, 0), yy = Math.max(y, Math.min(o.y - 9, util - resto - 48)); y = yy + this.altura(o.r) + 10; o.r.d.style.cssText = `transform:translate(${x0}px,${yy}px);width:${ancho}px;opacity:${yy + this.altura(o.r) < util + 2 ? k : 0};text-align:${col === "i" ? "left" : "right"}`; const b = o.r.d.firstElementChild as HTMLElement, an = Math.min(ancho, (b.dataset.w ??= String(this.medir(b.textContent!, ancho)), +b.dataset.w)), lx = col === "i" ? x0 + an + 5 : x0 + ancho - an - 5, t = this.trazos.children[o.i * 2], c = this.trazos.children[o.i * 2 + 1]; t.setAttribute("d", `M${lx} ${yy + 9}L${o.x} ${o.y}`); const cabe = yy + this.altura(o.r) < util + 2; t.setAttribute("opacity", String(cabe ? k * 0.7 : 0)); c.setAttribute("cx", String(o.x)); c.setAttribute("cy", String(o.y)); c.setAttribute("r", String(cabe ? 3 * k : 0)); }); }
  }
  /** alto del rótulo: se guarda una vez que ya tiene su ancho, para no medir en cada cuadro */
  private altura(r: { d: HTMLDivElement; h?: number }) { if (r.h) return r.h; const h = r.d.offsetHeight; if (r.d.style.width) r.h = h; return h; }
  private lienzo = document.createElement("canvas").getContext("2d")!;
  private medir(t: string, max: number) { this.lienzo.font = "700 13px 'Figtree Variable', system-ui"; let l = 0, m = 0; for (const p of t.split(/[ \u00AD]/)) { const w = this.lienzo.measureText(p + " ").width; if (l + w > max + 3) l = 0; l += w; m = Math.max(m, l); } return m; }
  private dibujarRotulos(dt: number) { if (this.raizCerca && this.col && this.rotulos.length) { this.capaTexto.style.opacity = this.trazos.style.opacity = "1"; return this.dibujarRaices(); }
    if (this.nombres) { const f = this.cam.position.length() * 31 + this.cam.position.x * 7 + this.ctl.target.y * 13 + this.ctl.target.x * 5, q = Math.abs(f - this.sello2) < 0.004; this.sello2 = f; if (!q) { this.quietoDesde = performance.now(); if (this.nombrado) { this.nombrado = false; } this.capaTexto.style.opacity = this.trazos.style.opacity = "0"; } else if (!this.nombrado && this.indices && performance.now() - this.quietoDesde > 220) { this.nombrado = true; this.rotulos = []; this.capaTexto.replaceChildren(); this.trazos.replaceChildren(); void this.calcularNombres(); this.capaTexto.style.opacity = this.trazos.style.opacity = "1"; } if (this.nombrado) this.dibujarAtlas(); return; }
    this.capaTexto.style.opacity = this.trazos.style.opacity = "1"; if (!this.rotulos.length) return; const W = this.el.clientWidth, H = this.el.clientHeight, util = H - this.margen, ancho = Math.min(190, W * 0.31), k = Math.min(1, Math.max(0, (performance.now() - this.desde - 350) / 450));
    const q = this.rotulos.map((r, i) => { const v = r.p().project(this.cam); return { r, i, x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H }; }).sort((a, b) => a.y - b.y), izq = q.reduce((a, b) => a + b.x, 0) / q.length < W * 0.34, x0 = izq ? 12 : W - ancho - 12, paso = Math.min(150, Math.max(66, (util - 130) / q.length)); let y = 84 + this.muesca;
    for (const o of q) { const meta = Math.max(y, Math.min(o.y - 12, util - 40 - paso * (q.length - 1 - q.indexOf(o)) - 30)); y = meta + Math.max(paso * 0.8, this.altura(o.r) + 10); o.r.y = o.r.y === null ? meta : o.r.y + (meta - o.r.y) * (1 - Math.exp(-8 * dt)); const ly = o.r.y + 11, lx = izq ? x0 + ancho + 4 : x0 - 7, cx = lx + (izq ? 16 : -16); o.r.d.style.cssText = `transform:translate(${x0}px,${o.r.y}px);width:${ancho}px;opacity:${k}`; const cabe = o.r.y + this.altura(o.r) < util + 2; if (!cabe) o.r.d.style.opacity = "0"; const t = this.trazos.children[o.i * 2], c = this.trazos.children[o.i * 2 + 1], fuera = !cabe || o.y > util || o.y < 0; t.setAttribute("d", `M${o.x} ${o.y}L${cx} ${ly}H${lx}`); t.setAttribute("opacity", String(fuera ? 0 : k)); c.setAttribute("cx", String(o.x)); c.setAttribute("cy", String(o.y)); c.setAttribute("r", String(fuera ? 0 : 5 * k)); }
  }
  /** puntos del nervio a la altura del corte, para situar la marca */
  private enAltura(p: Pieza, y: number) { p.malla.updateWorldMatrix(true, false); return this.puntos(p, () => true).filter((v) => Math.abs(v.y - y) < 0.006); }
  private puntos(p: Pieza, f: (t: number) => boolean) { const g = p.malla.geometry, P = g.getAttribute("position"), K = g.getAttribute("_k"), out: THREE.Vector3[] = []; for (let i = 0; i < P.count; i++) if (f(K.getZ(i))) out.push(new THREE.Vector3().fromBufferAttribute(P, i).applyMatrix4(p.malla.matrixWorld)); return out; }
  /** Vuela a un detalle: origen, inserción, entrada del nervio o raíz. Devuelve false si el modelo no lo tiene. */
  enfocar(que: Enfoque, nombre: string, lado = "r") {
    if (!this.detalle) { this.detalle = true; this.pintar(this.estado); } for (const p of this.piezas) if (p.malla.userData.p0) p.malla.position.copy(p.malla.userData.p0);
    this.escena.updateMatrixWorld(true); const media = (v: THREE.Vector3[]) => v.reduce((a, b) => a.add(b), new THREE.Vector3()).divideScalar(v.length || 1), ns = this.piezas.filter((p) => p.tipo === "n" && p.lado === lado);
    let lateral: THREE.Vector3 | null = null; let c: THREE.Vector3, d = 0.2, dir: THREE.Vector3; const s = lado === "l" ? 1 : -1;
    if (que === "raiz" && this.col?.punta(nombre, lado)) { const baja = /^[LS]/.test(nombre), q = this.col.punta(nombre, lado)!; c = new THREE.Vector3(s * (baja ? 0.02 : 0.016), baja ? q.y * 0.45 + 1.0 * 0.55 : q.y * 0.45 + 1.462 * 0.55, baja ? -0.02 : -0.018); dir = new THREE.Vector3(s * 0.62, 0.14, 1); d = baja ? 0.42 : 0.24; }
    else if (que === "raiz") { void this.prepararRaices(); const r = ns.find((p) => p.nombre === nombre); if (!r) return false; const v = this.puntos(r, () => true); c = v.reduce((a, b) => (Math.abs(b.x) < Math.abs(a.x) ? b : a)).clone().lerp(media(v), 0.45); dir = new THREE.Vector3(s * 0.75, 0.22, 1); d = 0.23; }
    else {
      const ps = this.piezas.filter((p) => p.tipo === "m" && p.nombre === nombre && p.lado === lado); if (!ps.length) return false; const centro = media(ps.flatMap((p) => this.puntos(p, () => true)));
      if (que === "entrada") { const ficha = MUSCULOS.find((m) => m.nombre === nombre)!, re = DE_FICHA.filter(([es]) => es.test(ficha.nervio)).map(([, en]) => en), nv = ns.filter((n) => re.some((r) => r.test(n.nombre))).flatMap((n) => this.puntos(n, () => true)).filter((_, i) => i % 2 === 0), mv = ps.flatMap((p) => this.puntos(p, (t) => t > 0.12 && t < 0.88)).filter((_, i) => i % 4 === 0); let mejor = 0.03; let q: THREE.Vector3 | null = null; let hacia = new THREE.Vector3(); for (const a of nv) for (const b of mv) { const e = a.distanceTo(b); if (e < mejor) { mejor = e; q = a.clone().lerp(b, 0.5); hacia = a.clone(); } } if (!q) return false; c = q; d = 0.27; lateral = hacia.sub(centro).setY(0); }
      else { const p = ps[0], v = this.puntos(p, (t) => (que === "origen" ? t < 0.06 : t > 0.94)); if (!v.length) return false; c = media(v); const ext = Math.max(...v.map((x) => x.distanceTo(c))); c.lerp(centro, 0.16); d = Math.min(0.5, Math.max(0.24, ext * 4)); }
      // se mira desde fuera del cuerpo hacia el punto
      dir = new THREE.Vector3(c.x, 0, c.z + 0.02); const plano = Math.abs(c.x) > 0.17; if (plano) dir = c.clone().sub(new THREE.Vector3(-0.21 * -s, c.y, -0.03)); dir.y = 0; if (dir.lengthSq() < 1e-5) dir.set(s * 0.3, 0, 1); dir.normalize(); dir.y = 0.18; if (this.esAtras(nombre)) dir.z = -Math.abs(dir.z) - 0.5; else dir.z = Math.abs(dir.z) + 0.35;
      if (lateral && lateral.length() > 0.004) { dir = lateral.normalize(); dir.y = 0.15; }
    }
    d /= Math.max(0.5, 1 - (this.margen ? this.margen + ARRIBA : 0) / (this.el.clientHeight || 1)) * 1.25; this.cercaRaiz(que === "raiz" ? nombre : "", lado); this.rotular([]); this.meta.mira.copy(c); this.meta.pos.copy(c).addScaledVector(dir.normalize(), d); this.meta.va = true; return true;
  }
  /** Acerca la cámara a la marca de la lesión. */
  irAMarca(cerca = 0.75) { if (!this.marca?.visible) return false; const c = this.marca.position, s = c.x < 0 ? -1 : 1; this.cercaRaiz(""); this.meta.mira.copy(c); this.meta.pos.copy(c).add(new THREE.Vector3(s * 0.35, 0.12, 1).normalize().multiplyScalar(cerca / Math.max(0.5, 1 - (this.margen ? this.margen + ARRIBA : 0) / (this.el.clientHeight || 1)))); this.meta.va = true; return true; }
  private esAtras(n: string) { return ATRAS.test(n); }
  private salirDetalle() { const c = this.detalle || this.raizCerca; this.detalle = false; this.raizCerca = ""; if (c) this.pintar(this.estado); }
  private cercaRaiz(v: string, lado = "r") { if (this.raizCerca !== v || this.ladoCerca !== lado) { this.raizCerca = v; this.ladoCerca = lado; this.pintar(this.estado); } }
  /** Trae la columna de detalle; conviene pedirla al abrir la lista de raíces. */
  prepararRaices() { this.pideCol ??= Columna.traer(base).then((c) => { if (!this.vivo) return; this.col = c; this.escena.add(c.grupo); if (this.raizCerca) this.enfocar("raiz", this.raizCerca, this.ladoCerca); }, () => { this.pideCol = undefined; }); return this.pideCol; }
  private punto: [number, number, "f" | "d"] | null = null; private franja = false; private turnoPunto = 0;
  /** Señala un punto de la piel y, en el tronco, su franja. Sin punto, lo quita. */
  async senalar(p: [number, number, "f" | "d"] | null, banda?: number, color = "#E69F00") {
    const n = ++this.turnoPunto; this.franja = false; this.punto = p; if (this.marca) this.marca.visible = false; this.despertar(); if (!p) { this.pintar(this.estado); return; }
    const [x, y, c] = p, s = c === "d" ? -1 : 1, lejos = Math.abs(y - 0.95) > 0.35 ? 0.95 : 1.15, a = s > 0 ? -0.28 : Math.PI + 0.28, dist = lejos / Math.max(0.5, 1 - (this.margen ? this.margen + ARRIBA : 0) / (this.el.clientHeight || 1)); this.cercaRaiz(""); this.rotular([]); this.meta.mira.set(x * 0.4, y, 0); this.meta.pos.set(x * 0.4 + Math.sin(a) * dist, y + 0.08, Math.cos(a) * dist); this.meta.va = true;
    this.traerPiel?.(); for (let i = 0; i < 80 && !this.piezas.some((q) => q.tipo === "s"); i++) await new Promise((r) => setTimeout(r, 120)); if (n !== this.turnoPunto || !this.vivo) return;
    this.escena.updateMatrixWorld(true); const m = this.piezas.find((q) => q.tipo === "s")!.malla, h = new THREE.Raycaster(new THREE.Vector3(x, y, s), new THREE.Vector3(0, 0, -s)).intersectObject(m, false)[0];
    this.marca.position.copy(h?.point ?? new THREE.Vector3(x, y, 0.1 * s)); this.marca.visible = true; if (banda) { comun.uBd.value.x = banda; comun.uBc.value.set(color); this.franja = true; } this.despertar();
  }
  /** Gira y acerca sin arrastrar: para el teclado y los botones. */
  orbitar(giro: number, sube: number, zoom = 1) {
    const d = this.meta.va ? this.meta.pos.clone().sub(this.meta.mira) : this.cam.position.clone().sub(this.ctl.target), t = this.meta.va ? this.meta.mira.clone() : this.ctl.target.clone(), e = new THREE.Spherical().setFromVector3(d);
    e.theta += giro; e.phi = Math.min(Math.PI - 0.25, Math.max(0.25, e.phi - sube)); e.radius = Math.min(this.ctl.maxDistance, Math.max(this.ctl.minDistance, e.radius * zoom)); this.meta.mira.copy(t); this.meta.pos.copy(t).add(d.setFromSpherical(e)); this.meta.va = true; this.despertar();
  }
  hueso(v: number) { comun.uH.value = v; this.despertar(); }
  /** Etiquetas C5…T1 o L2…S1 sobre cada raíz; se tocan para cambiar. */
  private rotularRaices() {
    for (const z of this.col!.vecinas(this.raizCerca)) { const q = this.col!.punta(z, this.ladoCerca); if (!q) continue; const d = document.createElement("div"), b = document.createElement("strong"); b.textContent = z; d.append(b); d.className = `toca raiz${z === this.raizCerca ? " si" : ""}`; d.style.setProperty("--c", COLOR[z]); d.onclick = () => this.alTocar({ texto: `Raíz ${z}`, zona: z }); this.capaTexto.append(d); this.trazos.append(document.createElementNS("http://www.w3.org/2000/svg", "path"), document.createElementNS("http://www.w3.org/2000/svg", "circle")); this.rotulos.push({ p: () => q.clone(), d, y: null }); }
  }
  private dibujarRaices() {
    const W = this.el.clientWidth, H = this.el.clientHeight, util = H - this.margen, s = this.ladoCerca === "l" ? 1 : -1, q = this.rotulos.map((r, i) => { const v = r.p().project(this.cam); return { r, i, x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H }; }).sort((a, b) => a.y - b.y); const izq = q.length > 1 && this.cam.position.clone().sub(this.ctl.target).z * s < 0; const x0 = izq ? 14 : W - 66, sep = 46; let y = 92 + this.muesca;
    q.forEach((o, j) => { const yy = Math.max(y, Math.min(o.y - 19, util - (q.length - j) * sep)); y = yy + sep; o.r.d.style.transform = `translate(${x0}px,${yy}px)`; const t = this.trazos.children[o.i * 2], c = this.trazos.children[o.i * 2 + 1]; t.setAttribute("d", `M${izq ? x0 + 52 : x0} ${yy + 19}L${o.x} ${o.y}`); t.setAttribute("opacity", ".55"); c.setAttribute("cx", String(o.x)); c.setAttribute("cy", String(o.y)); c.setAttribute("r", "3.5"); });
  }
  /** grados por movimiento; `fuerza` abulta el músculo activo al contraerse */
  mover(id: string, grados: number, fuerza: number) { this.grados = grados; const u = numeros(POSES[id]?.(grados) ?? {}), q = (v: THREE.Vector4, a: number[]) => v.set(a[0], a[1], a[2], a[3]); this.leg.set(u.uL[0], u.uL[1]); q(this.ang, u.uA); q(this.bra, u.uBz); q(this.cad, u.uCd); q(this.eje, u.uTr); q(this.raiz, u.uRz); q(this.man, u.uDd); q(this.ext, u.uEx);
    // lo izquierdo entra y sale poco a poco: al soltarlo conserva sus ángulos mientras se apaga
    if (u.uLf[3]) q(this.izqB, u.uLf); else this.izqB.w = 0; if (u.uLi[3]) q(this.izqP, u.uLi); else this.izqP.w = 0; this.despertar(); if (this.mat) this.mat.activo.u.uC.value = fuerza; }
  /** cuánto se aparta el cuerpo del reposo, ahora */
  private doblado() { const h = comun.uCd.value, b = comun.uBz.value; return comun.uA.value.length() + comun.uL.value.length() + comun.uTr.value.length() + comun.uRz.value.length() + comun.uDd.value.length() + comun.uEx.value.length() + comun.uLf.value.w + comun.uLi.value.w + Math.abs(comun.uBz.value.w) + Math.abs(h.x) + Math.abs(h.y) + Math.abs(h.w) + Math.abs(b.x) + (Math.abs(b.y) + Math.abs(b.z)) * 30; }
  /** hay una postura pedida */
  private meta2() { return this.ang.lengthSq() + this.leg.lengthSq() + this.eje.lengthSq() + this.raiz.lengthSq() + this.man.lengthSq() + this.ext.lengthSq() + this.izqB.w + this.izqP.w + this.bra.w ** 2 + this.cad.x ** 2 + this.cad.y ** 2 + this.bra.x ** 2 + (this.bra.y ** 2 + this.bra.z ** 2) * 900 > 1e-6; }
  /** plano en el que aparece un músculo, de 1 a 3 */
  planoDe(nombre: string) { return Math.min(3, ...this.piezas.filter((p) => /[mc]/.test(p.tipo) && p.nombre === nombre).map((p) => p.capa || 1)); }
  vista(v: Vista, giro = 0, lado = "r") { this.ultima = [v, giro, lado]; const [x, y, d0, z0 = -0.01, e = 0.03] = VISTAS[v], d = d0 / this.cabe(v === "marcha" || v === "escalera" ? 0.25 : 0.4), s = lado === "l" ? -1 : 1; this.salirDetalle(); this.meta.mira.set(x * s, y, z0); this.meta.pos.set(x * s - Math.sin(giro) * d * s * Math.cos(e), y + d * Math.sin(e), z0 + Math.cos(giro) * d * Math.cos(e)); this.meta.va = true; }
  private tocar(e: PointerEvent) {
    if (this.raizCerca && this.col) { const b = this.el.getBoundingClientRect(), ray = new THREE.Raycaster(), rs = this.col.trozos.filter((t) => t.clase === "r" && COLOR[t.nombre] && t.malla.visible), de = new Map<THREE.Object3D, string>(rs.map((t) => [t.malla, t.nombre])); for (const [dx, dy] of [[0, 0], [9, 0], [-9, 0], [0, 9], [0, -9]]) { ray.setFromCamera(new THREE.Vector2(((e.clientX + dx - b.left) / b.width) * 2 - 1, -((e.clientY + dy - b.top) / b.height) * 2 + 1), this.cam); const h = ray.intersectObjects(rs.map((t) => t.malla), false)[0], z = h && de.get(h.object); if (z) return this.alTocar({ texto: `Raíz ${z}`, zona: z }); } return; }
    if (this.anda()) return; if (this.meta2()) return this.alTocar({ texto: "Vuelve el movimiento a 0° para tocar estructuras" });
    const b = this.r.domElement.getBoundingClientRect(), ray = new THREE.Raycaster();
    const tirar = (dx: number, dy: number, ps: Pieza[]) => { ray.setFromCamera(new THREE.Vector2(((e.clientX + dx - b.left) / b.width) * 2 - 1, -((e.clientY + dy - b.top) / b.height) * 2 + 1), this.cam); return ray.intersectObjects(ps.map((p) => p.malla), false)[0]; };
    const dePieza = (h?: THREE.Intersection) => this.piezas.find((p) => p.malla === h?.object), hay = this.estado.musculos.length > 0 || !!this.estado.zona;
    if (this.estado.capa === "Piel") { // en la piel se responde con los territorios que hay bajo el dedo
      const zs = this.piezas.filter((p) => p.tipo === "z"); ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), this.cam); const hs = ray.intersectObjects(zs.map((p) => p.malla), false), d0 = hs[0]?.distance ?? 0;
      const ids = [...new Set(hs.filter((h) => h.distance < d0 + 0.004).map((h) => dePieza(h)!.nombre))], r = ids.find((i) => COLOR[i]); if (ids.length) this.alTocar({ texto: ids.map((i) => (COLOR[i] ? `Raíz ${i}` : i.replace(/ (dedos|palma|palmar|dorsal|alto)$/, ""))).filter((x, i, l) => l.indexOf(x) === i).join(" · "), zona: r }); return; }
    const solidos = this.piezas.filter((p) => p.malla.visible && !/[nsz]/.test(p.tipo) && (p.tipo === "h" ? !hay : p.malla.material !== this.mat.fantasma)); const fondo = tirar(0, 0, solidos);
    // los nervios son finos: se prueba un área alrededor del dedo
    const ns = this.estado.capa === "Músculos" && !hay ? [] : this.piezas.filter((p) => p.tipo === "n" && p.malla.visible); // con el cuerpo entero manda el músculo
    for (const [dx, dy] of [[0, 0], [8, 0], [-8, 0], [0, 8], [0, -8], [6, 6], [-6, -6], [6, -6], [-6, 6]]) { const h = tirar(dx, dy, ns), p = dePieza(h); if (p && h && (!fondo || h.distance < fondo.distance + 0.004)) return this.alTocar({ texto: etiqueta(p.nombre), zona: fichaNervio(p.nombre) }); }
    let p = dePieza(fondo); if (!hay && this.estado.capa === "Músculos" && (!p || p.tipo === "h")) { const ms = this.piezas.filter((x) => /[mc]/.test(x.tipo) && x.malla.visible); for (const [dx, dy] of [[12, 0], [-12, 0], [0, 12], [0, -12], [18, 0], [-18, 0]]) { const c = dePieza(tirar(dx, dy, ms)); if (c) { p = c; break; } } }
    p ??= dePieza(tirar(0, 0, this.piezas.filter((x) => x.tipo === "m" && x.malla.visible)));
    if (p?.tipo === "m") this.alTocar({ texto: p.nombre, musculo: p.nombre }); else if (p?.tipo === "c") this.alTocar({ texto: p.nombre, musculo: p.nombre }); else if (!p) this.alTocar({ texto: "", vacio: true });
  }
  soltar() { this.vivo = false; this.ro.disconnect(); this.r.setAnimationLoop(null); this.ctl.dispose(); this.r.dispose(); this.el.replaceChildren(); }
}
