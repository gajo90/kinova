import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { COLOR } from "../data/clinica";
import { nervio, vidrioOseo, tapaOsea } from "./materiales";

const MARFIL = new THREE.Color("#EFE0BD"), BAJAS = /^(T12|L|S)/;
type Trozo = { clase: "v" | "d" | "a" | "r"; nombre: string; lado: string; malla: THREE.Mesh; halo?: THREE.Mesh };

/** Columna de detalle para ver una raíz de cerca: hueso traslúcido, discos, médula, raicillas y ganglios. */
export class Columna {
  readonly grupo = new THREE.Group(); readonly trozos: Trozo[] = []; private puntas = new Map<string, THREE.Vector3>();
  static async traer(base: string) {
    const c = new Columna(), q = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`${base}modelos/columna.glb`), hueso = vidrioOseo(false), disco = vidrioOseo(true), tapa = tapaOsea(); const ms: THREE.Mesh[] = [];
    q.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh) ms.push(o as THREE.Mesh); });
    for (const m of ms) {
      const [clase, nombre, lado = ""] = String(m.userData.k ?? m.parent?.userData.k).split("|") as [Trozo["clase"], string, string?], t: Trozo = { clase, nombre, lado, malla: m };
      if (clase === "v" || clase === "d") { m.material = clase === "v" ? hueso : disco; m.renderOrder = 4; const z = new THREE.Mesh(m.geometry, tapa); z.renderOrder = 3; m.add(z); } // primero solo profundidad: así no se enciman las caras internas
      else { m.material = nervio(false); m.renderOrder = 2; if (clase === "r" && COLOR[nombre]) { const h = new THREE.Mesh(m.geometry, nervio(true)); h.renderOrder = 6; m.add(h); t.halo = h; } }
      c.trozos.push(t);
    }
    c.grupo.add(q.scene); c.grupo.visible = false; c.grupo.updateMatrixWorld(true);
    for (const t of c.trozos) if (t.clase === "r") { const P = t.malla.geometry.getAttribute("position"), v = new THREE.Vector3(), s = t.lado === "l" ? 1 : -1; let x = -1; const fin = new THREE.Vector3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(t.malla.matrixWorld); if (v.x * s > x) { x = v.x * s; fin.copy(v); } } const g = new THREE.Vector3(); let n = 0; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(t.malla.matrixWorld); if (Math.abs(v.x * s - Math.min(x, 0.032)) < 0.0022) { g.add(v); n++; } } c.puntas.set(t.nombre + t.lado, n ? g.divideScalar(n) : fin); }
    return c;
  }
  /** Muestra la parte del cuello o la lumbar y resalta la raíz elegida. */
  pintar(raiz: string, lado: string) {
    const baja = BAJAS.test(raiz);
    for (const t of this.trozos) {
      const n = t.nombre.split("-")[0]; t.malla.visible = t.nombre === "Medula" || (t.nombre === "Cola" ? baja : baja === (BAJAS.test(n) || n === "T12")); if (t.clase === "v" || t.clase === "d") continue;
      const u = (t.malla.material as THREE.ShaderMaterial).uniforms, si = t.nombre === raiz && t.lado === lado, c = COLOR[t.nombre]; u.c.value.copy(c ? new THREE.Color(c).lerp(MARFIL, si ? 0 : 0.5) : MARFIL); u.vivo.value = si ? 1 : 0; u.alfa.value = 1;
      if (t.halo) { t.halo.visible = si; const h = (t.halo.material as THREE.ShaderMaterial).uniforms; h.c.value.set(c); h.vivo.value = 1; (t.halo.material as THREE.Material).depthTest = false; }
    }
  }
  /** punto de la raíz donde va su etiqueta */
  punta(raiz: string, lado: string) { return this.puntas.get(raiz + lado); }
  /** las cinco raíces con ficha del mismo tramo */
  vecinas(raiz: string) { return Object.keys(COLOR).filter((k) => BAJAS.test(k) === BAJAS.test(raiz)); }
}
