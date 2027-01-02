import * as THREE from "three";
import { calma } from "../ajustes";
import { donde, numeros, type Nums, type Sitio } from "./esqueleto";
import { POSES } from "./poses";
import { comun } from "./materiales";
/** Qué parte del cuerpo delata el error de cada ejercicio; `dos`: en los dos lados. */
const SITIO: Record<string, [Sitio, dos?: boolean]> = {
  pendulo: ["muneca"], escapula: ["hombro", true], pared: ["espalda"], rotext: ["codo", true], curl: ["codo"], codoext: ["hombro", true], munext: ["muneca"], estflex: ["muneca"], abrir: ["punta"], encoger: ["cabeza"], girocuello: ["hombro", true], inclcuello: ["hombro", true], abdomen: ["hombro"], silla: ["rodilla", true],
  rodext: ["rodilla"], marcha: ["pecho"], lateral: ["pecho"], atras: ["pecho"], isquios: ["rodilla"], cuadset: ["tobillo"], puente: ["cadera"], almeja: ["cadera"], dorsi: ["tobillo"], puntas: ["rodilla"], pantor: ["rodilla"],
};
const NS = "http://www.w3.org/2000/svg", nodo = (n: string, a: Record<string, string>) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
const UNI = ["uA", "uL", "uBz", "uCd", "uTr", "uRz", "uDd", "uEx", "uLf", "uLi"] as const, actual = () => Object.fromEntries(UNI.map((n) => [n, (comun[n].value as THREE.Vector4).toArray()])) as unknown as Nums;
/** Sobre el error común: un aro donde está el fallo y una flecha hacia donde debería estar. Se calcula comparando las dos posturas en el mismo instante. */
export class Flechas {
  readonly svg = nodo("svg", { class: "flechas", "aria-hidden": "true" }) as SVGSVGElement; private id = ""; private marcas: { g: SVGElement; aro: SVGElement; l: SVGElement[]; izq: boolean }[] = [];
  poner(id = "") { if (id === this.id) return; this.id = id; this.svg.replaceChildren(); this.marcas = []; const s = SITIO[id]; if (!s) return; for (const izq of s[1] ? [false, true] : [false]) { const g = nodo("g", { opacity: "0" }), aro = nodo("g", {}); aro.append(nodo("circle", { r: "15", class: "halo" }), nodo("circle", { r: "15", class: "aro" })); if (!calma()) aro.append(nodo("circle", { r: "15", class: "onda" })); const l = ["borde", "flecha"].map((c) => nodo("path", { class: c })); g.append(aro, ...l); this.svg.append(g); this.marcas.push({ g, aro, l, izq }); } }
  dibujar(cam: THREE.Camera, w: number, h: number, grados: number) {
    if (!this.id || !this.marcas.length) return; const [sitio] = SITIO[this.id], mal = numeros(POSES[`mal:${this.id}`](grados)), bien = numeros(POSES[`ej:${this.id}`](grados)), ya = actual(), P = (v: THREE.Vector3) => { v.project(cam); return [(v.x * 0.5 + 0.5) * w, (0.5 - v.y * 0.5) * h]; };
    for (const m of this.marcas) {
      const a = new THREE.Vector3(...donde(ya, sitio, m.izq)), d = new THREE.Vector3(...donde(bien, sitio, m.izq)).sub(new THREE.Vector3(...donde(mal, sitio, m.izq)));
      // en los dedos el fallo es la forma, no el lugar: solo se marca
      const cuanto = this.id === "abrir" ? mal.uDd[0] / 0.2 : (d.length() - 0.008) / 0.02, o = Math.min(1, Math.max(0, cuanto)), [x, y] = P(a.clone()), [x2, y2] = P(a.clone().add(d)), L = Math.hypot(x2 - x, y2 - y); m.g.setAttribute("opacity", o.toFixed(2)); m.aro.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      if (L < 4) { for (const p of m.l) p.setAttribute("d", ""); continue; }
      const ux = (x2 - x) / L, uy = (y2 - y) / L, i = 21, f = i + Math.min(76, Math.max(30, L - 8)), q = (s: number, t: number) => `${(x + ux * s - uy * t).toFixed(1)} ${(y + uy * s + ux * t).toFixed(1)}`, t = `M${q(i, 0)}L${q(f, 0)}M${q(f - 11, 10)}L${q(f, 0)}L${q(f - 11, -10)}`; for (const p of m.l) p.setAttribute("d", t);
    }
  }
}
