import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { APOYO, ASIENTO, BRAZOS, PARED, SUELO } from "./apoyos";
import { donde, numeros, type Nums } from "./esqueleto";
import { OBSTACULO, obstaculo, peldano, PELDANO, SILLA } from "./diario";
import { BASTON, punta, ZANCADA } from "./marcha";
import { comun } from "./materiales";
import { POSES } from "./poses";
type Tipo = "marco" | "tela" | "madera" | "banda" | "muro" | "toalla" | "cinta" | "raya" | "goma";
const COLOR: Record<Tipo, [string, number]> = { marco: ["#8296A8", 0.45], tela: ["#7FA9C6", 0.85], madera: ["#CDB594", 0.7], banda: ["#1E8C78", 0.6], muro: ["#DCE5EB", 0.95], toalla: ["#C9A66B", 0.95], cinta: ["#C3D0DA", 0.95], raya: ["#EEF4F8", 0.9], goma: ["#3A4754", 0.9] };
/** rayas de la cinta: siete por vuelta larga, a un quinto de zancada */
const RAYAS = 9, ENTRE = ZANCADA / 5, LARGO = RAYAS * ENTRE;
type Poner = (t: Tipo, tam: [number, number, number], en: [number, number, number], r?: number) => THREE.Mesh;
/** Silla vista desde el cuerpo: `s` altura del asiento, `p` del suelo, `z` el centro. */
const silla = (c: Poner, s: number, p: number, x: number, z: number, o: { respaldo?: number; brazos?: number } = {}) => {
  c("tela", [0.4, 0.045, 0.4], [x, s - 0.0225, z], 0.018); for (const i of [-1, 1]) for (const j of [-1, 1]) c("marco", [0.026, s - p - 0.045, 0.026], [x + i * 0.175, (s - 0.045 + p) / 2, z + j * 0.175], 0.008);
  if (o.respaldo) { const h = o.respaldo - s + 0.02; for (const i of [-1, 1]) c("marco", [0.026, h, 0.022], [x + i * 0.18, s - 0.02 + h / 2, z - 0.2], 0.008); c("tela", [0.38, 0.11, 0.022], [x, o.respaldo - 0.055, z - 0.2], 0.01); }
  if (o.brazos) for (const i of [-1, 1]) { const y = o.brazos, X = x + i * BRAZOS[0]; c("madera", [0.055, 0.025, 0.36], [X, y - 0.0125, z + 0.02], 0.011); for (const k of [-0.13, 0.17]) c("marco", [0.022, y - 0.025 - p, 0.022], [X, (y - 0.025 + p) / 2, z + 0.02 + k], 0.007); }
};
const mesa = (c: Poner, y: number, p: number, x0: number, x1: number, z0: number, z1: number) => { c("madera", [x1 - x0, 0.028, z1 - z0], [(x0 + x1) / 2, y - 0.014, (z0 + z1) / 2], 0.01); for (const x of [x0 + 0.03, x1 - 0.03]) for (const z of [z0 + 0.03, z1 - 0.03]) c("marco", [0.028, y - 0.028 - p, 0.028], [x, (y - 0.028 + p) / 2, z], 0.008); };
const colchoneta = (c: Poner, y: number, z: number, largo = 1.95, ancho = 0.66) => c("tela", [ancho, 0.035, largo], [0, y - 0.0175, z], 0.014);
const banco = (c: Poner) => silla(c, ASIENTO, SUELO, 0, 0.03), sillaDeApoyo = (c: Poner) => silla(c, 0.45, 0, APOYO[0] + 0.06, APOYO[2] + 0.2, { respaldo: APOYO[1] - 0.012 }), muro = (c: Poner) => c("muro", [1.15, 2.05, 0.04], [0.2, 1.025, PARED[2] + 0.02], 0.006);
/** Solo lo que nombran los pasos de cada ejercicio. Una pesa o una banda que la ficha no pide sería indicar algo que nadie indicó. */
const ARMAR: Record<string, (c: Poner) => void> = {
  anda: (c) => { c("cinta", [0.62, 0.03, LARGO + 0.08], [0, -0.017, 0.05], 0.012); },
  pendulo: (c) => mesa(c, 0.775, 0, 0.06, 0.66, 0.3, 0.75), escapula: banco, encoger: banco, girocuello: banco, inclcuello: banco, curl: banco, dorsi: banco,
  rodext: (c) => silla(c, ASIENTO, SUELO, 0, 0.03, { respaldo: ASIENTO + 0.42 }), codoext: (c) => silla(c, ASIENTO, SUELO, 0, 0.03, { respaldo: ASIENTO + 0.42, brazos: BRAZOS[1] - 0.005 }),
  munext: (c) => { banco(c); mesa(c, 1.062, SUELO, -0.62, -0.15, -0.12, 0.17); }, abrir: (c) => { banco(c); mesa(c, 1.062, SUELO, -0.62, 0.3, 0.13, 0.62); },
  silla: (c) => silla(c, 0.415, 0, 0, -0.36, { respaldo: 0.84 }), marcha: sillaDeApoyo, lateral: sillaDeApoyo, atras: sillaDeApoyo, isquios: sillaDeApoyo, puntas: sillaDeApoyo, pared: muro, pantor: muro, rotext: () => {},
  abdomen: (c) => colchoneta(c, 0.28, 0), puente: (c) => colchoneta(c, 0.28, 0), cuadset: (c) => { colchoneta(c, 0.28, 0); }, almeja: (c) => c("tela", [2.05, 0.035, 0.7], [0.95, 0.105, 0.05], 0.014),
};
ARMAR.subir = ARMAR.bajar = () => {}; ARMAR.tropezar = ARMAR.anda; ARMAR.sentarse = (c) => silla(c, SILLA.alto, 0, 0, SILLA.z, { respaldo: SILLA.alto + 0.42 });
ARMAR["anda:b"] = (c) => { c("cinta", [1.04, 0.03, LARGO + 0.08], [0, -0.017, 0.05], 0.012); };
export class Objetos {
  private id = ""; private grupo = new THREE.Group(); private mats = new Map<Tipo, THREE.MeshStandardMaterial>(); private banda?: THREE.Mesh; private rayas: THREE.Mesh[] = []; private baston?: THREE.Group; private peldanos: THREE.Group[] = []; private bloque?: THREE.Mesh; private v = 0; private sigue?: string;
  constructor(escena: THREE.Scene) { this.grupo.visible = false; escena.add(this.grupo); }
  /** el ejercicio que se muestra, o nada */
  poner(id?: string) { this.sigue = id && ARMAR[id] ? id : ""; }
  private mat(t: Tipo) { let m = this.mats.get(t); if (!m) { m = new THREE.MeshStandardMaterial({ color: COLOR[t][0], roughness: COLOR[t][1], envMapIntensity: 0.9, transparent: true, side: t === "banda" ? THREE.DoubleSide : THREE.FrontSide }); this.mats.set(t, m); } return m; }
  private armar(id: string) {
    this.grupo.traverse((o) => (o as THREE.Mesh).geometry?.dispose()); this.grupo.clear(); this.banda = undefined; this.rayas = []; this.baston = undefined; this.peldanos = []; this.bloque = undefined; this.id = id; if (!id) return;
    const c: Poner = (t, tam, en, r = 0.008) => { const m = new THREE.Mesh(new RoundedBoxGeometry(...tam, 3, Math.min(r, ...tam.map((x) => x / 2.02))), this.mat(t)); m.position.set(...en); m.castShadow = t !== "muro"; m.receiveShadow = true; m.raycast = () => {}; this.grupo.add(m); return m; };
    ARMAR[id](c);
    if (id === "anda:b") { const g = new THREE.Group(), pon = (t: Tipo, geo: THREE.BufferGeometry, y: number) => { const m = new THREE.Mesh(geo, this.mat(t)); m.position.y = y; m.castShadow = m.receiveShadow = true; m.raycast = () => {}; g.add(m); return m; };
      pon("goma", new THREE.CylinderGeometry(0.012, 0.017, 0.035, 20), 0.0175); pon("marco", new THREE.CylinderGeometry(0.0095, 0.0095, BASTON - 0.06, 20), BASTON / 2); pon("marco", new THREE.CylinderGeometry(0.0115, 0.0115, 0.03, 20), 0.34);
      // puño: un tubo que sube, se curva y queda plano bajo la palma
      const c = new THREE.CatmullRomCurve3([[0, -0.075, 0], [0, -0.03, 0.001], [0, -0.006, 0.012], [0, 0, 0.035], [0, -0.001, 0.07]].map(([x, y, z]) => new THREE.Vector3(x, y, z))), k = pon("goma", new THREE.TubeGeometry(c, 28, 0.0125, 14), BASTON - 0.016); for (const z of [0.07]) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.0125, 14, 10), this.mat("goma")); f.position.set(0, -0.001, z); f.raycast = () => {}; k.add(f); }
      this.grupo.add(g); this.baston = g; }
    if (id === "subir" || id === "bajar") for (let i = 0; i < 9; i++) { const g = new THREE.Group(); for (const [t, tam, en, r] of [["cinta", [0.86, PELDANO.alto, PELDANO.fondo + 0.012], [0, -PELDANO.alto / 2, 0], 0.008], ["marco", [0.86, 0.006, 0.02], [0, 0.0005, (id === "subir" ? -1 : 1) * (PELDANO.fondo / 2 - 0.012)], 0.002]] as [Tipo, [number, number, number], [number, number, number], number][]) { const m = c(t, tam, en, r); g.add(m); } this.grupo.add(g); this.peldanos.push(g); }
    if (id === "tropezar") this.bloque = c("madera", [0.2, OBSTACULO.alto, OBSTACULO.fondo], [-0.09, OBSTACULO.alto / 2, 2], 0.012);
    if (id.startsWith("anda") || id === "tropezar") this.rayas = Array.from({ length: RAYAS }, () => { const m = c("raya", [id === "anda:b" ? 0.98 : 0.56, 0.003, 0.012], [0, -0.0015, 0.05], 0.001); m.castShadow = false; return m; });
    if (id === "cuadset") { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.3, 6, 24), this.mat("toalla")); m.rotation.z = Math.PI / 2; m.position.set(...TOALLA); m.castShadow = m.receiveShadow = true; m.raycast = () => {}; this.grupo.add(m); }
    if (id === "rotext") { this.banda = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), this.mat("banda")); this.banda.castShadow = true; this.banda.raycast = () => {}; this.grupo.add(this.banda); }
  }
  /** corre el suelo hacia atrás; en las puntas las rayas se encogen para no aparecer de golpe */
  correr(d: number, fase: number, pose: string) {
    if (this.bloque) { const z = obstaculo(fase), b = Math.max(0.001, Math.min(1, (0.05 + LARGO / 2 - Math.abs(z - 0.05)) / 0.12)); this.bloque.position.z = z; this.bloque.scale.set(b, b, b); this.bloque.visible = b > 0.01; this.bloque.position.y = (OBSTACULO.alto / 2) * b; d *= 2; }
    this.peldanos.forEach((g, i) => { const sube = this.id === "subir", n = i - 3, [y, z] = peldano(sube, n, fase), k = n - ((fase % 1) + 1) % 1 * 2, b = Math.max(0.001, Math.min(1, k + 5, 5 - k)); g.position.set(0, y, z); g.scale.x = b; g.visible = b > 0.01; });
     if (this.baston && POSES[pose] && pose.endsWith(":b")) { const m = donde(numeros(POSES[pose](fase * 100)), "palma", true), [y, z] = punta(fase), a = new THREE.Vector3(m[0] + 0.03, y, z); this.baston.position.copy(a); this.baston.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...m).sub(a).normalize()); }
    this.rayas.forEach((m, i) => { const z = (((i * ENTRE - d) % LARGO) + LARGO) % LARGO; m.position.z = 0.05 + z - LARGO / 2; m.scale.x = Math.max(0.001, Math.min(1, Math.min(z, LARGO - z) / 0.1)); }); }
  /** aparece y desaparece con suavidad; devuelve si hay que volver a dibujar */
  avanzar(k: number) {
    if (this.sigue !== undefined && this.sigue !== this.id && this.v < 0.02) { this.armar(this.sigue); }
    const meta = this.id && (this.sigue === undefined || this.sigue === this.id) ? 1 : 0, antes = this.v; this.v = Math.abs(meta - this.v) < 0.01 ? meta : this.v + (meta - this.v) * k; if (this.sigue === undefined && !this.id) return false;
    this.grupo.visible = this.v > 0.01 && !!this.id; for (const [t, m] of this.mats) { m.opacity = this.v * (t === "muro" ? 0.72 : 1); m.depthWrite = this.v > 0.6; }
    if (this.banda && this.grupo.visible) { const u = Object.fromEntries(["uA", "uL", "uBz", "uCd", "uTr", "uRz", "uDd", "uEx", "uLf", "uLi"].map((n) => [n, (comun[n as keyof Nums].value as THREE.Vector4).toArray()])) as unknown as Nums, a = new THREE.Vector3(...donde(u, "palma")), b = new THREE.Vector3(...donde(u, "palma", true)), l = a.distanceTo(b); this.banda.position.lerpVectors(a, b, 0.5); this.banda.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), b.sub(a).normalize()); this.banda.scale.set(l + 0.07, 0.045 * Math.sqrt(0.3 / Math.max(0.15, l)), 0.0035); }
    return this.v !== antes;
  }
}
const TOALLA: [number, number, number] = [0, 0.3, 0];
