import * as THREE from "three";
/** Un valor que llega a su meta como un resorte sin rebote: sale suave, frena suave y, si cambia la meta a medio camino, no da un tirón. */
class Resorte { v = 0; constructor(public x = 0) {} paso(meta: number, w: number, dt: number) { const d = this.x - meta, c = (this.v + w * d) * dt, e = Math.exp(-w * dt); this.x = meta + (d + c) * e; this.v = (this.v - w * c) * e; } }
const VUELTA = Math.PI * 2;
/** Lleva la cámara alrededor del cuerpo, no a través de él: gira, sube y se acerca por separado. */
export class Vuelo {
  private m = [new Resorte(), new Resorte(), new Resorte()]; private r = new Resorte(); private giro = new Resorte(); private alza = new Resorte(); private s = new THREE.Spherical(); private f = new THREE.Spherical(); private o = new THREE.Vector3(); private activo = false; private ritmo = 7;
  /** el dedo tomó la cámara: se olvida el impulso */
  soltar() { this.activo = false; }
  /** avanza un cuadro; devuelve true al llegar */
  avanzar(pos: THREE.Vector3, mira: THREE.Vector3, aPos: THREE.Vector3, aMira: THREE.Vector3, dt: number, directo: boolean) {
    if (directo) { pos.copy(aPos); mira.copy(aMira); this.activo = false; return true; }
    this.f.setFromVector3(this.o.copy(aPos).sub(aMira)); const fin = Math.log(Math.max(this.f.radius, 1e-3));
    if (!this.activo) { this.activo = true; this.s.setFromVector3(this.o.copy(pos).sub(mira)); [mira.x, mira.y, mira.z].forEach((x, i) => { this.m[i].x = x; this.m[i].v = 0; }); this.r.x = Math.log(Math.max(this.s.radius, 1e-3)); this.giro.x = this.s.theta; this.alza.x = this.s.phi; this.r.v = this.giro.v = this.alza.v = 0; this.ritmo = 0; }
    // por el lado más corto
    const th = this.f.theta + Math.round((this.giro.x - this.f.theta) / VUELTA) * VUELTA, lejos = Math.abs(th - this.giro.x) / Math.PI;
    // un viaje largo va algo más despacio; se decide al salir y no cambia en el camino
    const w = (this.ritmo = Math.min(this.ritmo || 99, 8 - 2.6 * Math.min(1, lejos)));
    [aMira.x, aMira.y, aMira.z].forEach((x, i) => this.m[i].paso(x, w, dt)); this.r.paso(fin, w, dt); this.giro.paso(th, w, dt); this.alza.paso(this.f.phi, w, dt);
    mira.set(this.m[0].x, this.m[1].x, this.m[2].x); pos.setFromSpherical(this.s.set(Math.exp(this.r.x), this.alza.x, this.giro.x)).add(mira);
    const llega = pos.distanceTo(aPos) < 0.002 && mira.distanceTo(aMira) < 0.002; if (llega) this.activo = false; return llega;
  }
}
