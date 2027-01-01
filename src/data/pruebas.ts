// Prueba de cada lesión en el cuerpo 3D y con qué se confunde. PENDIENTE de revisión clínica.
// Los grados del lado lesionado son una ilustración, no una medida.
import type { Vista } from "../escena/visor";
import { GESTO } from "./raices";
type Mov = [pose: string, de: number, a: number];
export type Prueba = { texto: string; falla: string; sano: Mov; lesion: Mov; vista: Vista; giro: number };
const p = (texto: string, falla: string, sano: Mov, lesion: Mov, vista: Vista, giro: number): Prueba => ({ texto, falla, sano, lesion, vista, giro });
const MUNECA = p("Levante la muñeca", "La muñeca queda caída", ["muneca", 0, 50], ["muneca", -60, -55], "mano", 0.9), PIE = p("Levante el pie", "El pie queda caído", ["dorsi", 0, 18], ["tobillo", 38, 35], "pie", 1.2), DEDOS = p("Separe los dedos", "Los dedos casi no se separan", ["abanico", 0, 100], ["abanico", 0, 8], "mano", 0.1);
export const PRUEBA: Record<string, Prueba> = {
  "me-m": p("Separe el pulgar de la palma", "El pulgar casi no se separa", ["pulgar", 0, 100], ["pulgar", 0, 15], "mano", 0.9),
  "me-c": p("Cierre la mano", "El índice y el medio quedan estirados", ["puno", 0, 100], ["bendicion", 0, 100], "mano", 0.4), "cu-m": DEDOS, "cu-c": DEDOS, "ra-a": MUNECA, "ra-h": MUNECA,
  "ra-i": p("Estire los dedos", "Los dedos siguen doblados", ["puno", 65, 0], ["puno", 65, 58], "mano", 0.9), ax: p("Separe los brazos del cuerpo", "El brazo apenas se separa", ["abduccion", 0, 90], ["abduccion", 0, 15], "torso", 0.35),
  mc: p("Doble el codo", "El codo se dobla con poca fuerza y a medias", ["codo", 0, 125], ["codo", 0, 45], "torso", 0.95), "su-e": p("Gire el brazo hacia afuera", "El giro casi no aparece", ["rotacion", -35, 35], ["rotacion", -35, -24], "torso", 0.5), "su-g": p("Gire el brazo hacia afuera", "El giro se queda corto", ["rotacion", -35, 35], ["rotacion", -35, -5], "torso", 0.5),
  tl: p("Levante el brazo al frente", "El brazo no pasa del hombro", ["flexion", 0, 120], ["flexion", 0, 78], "torso", 1), ac: p("Encoja los hombros", "El hombro no sube", ["encoger", 0, 100], ["encoger", 0, 10], "torso", Math.PI),
  fe: p("Estire la rodilla", "La pierna no se levanta", ["sentado", 0, 85], ["sentado", 0, 6], "pierna", 1.2), ob: p("Junte las piernas", "La pierna no vuelve al centro", ["separar", 32, 0], ["separar", 32, 27], "pierna", 0.2), gs: p("Separe la pierna", "La pierna apenas se separa", ["separar", 0, 32], ["separar", 0, 6], "pierna", 0.2),
  ci: PIE, pe: PIE, "ti-r": p("Póngase de puntillas", "El talón no se levanta", ["puntillas", 0, 40], ["puntillas", 0, 5], "pie", 1.3),
};
for (const [r, g] of Object.entries(GESTO)) PRUEBA[r] = { texto: g.texto, falla: "El movimiento sale más débil y corto: no es parálisis", sano: [g.pose, g.de, g.a], lesion: [g.pose, g.de, g.de + (g.a - g.de) * 0.5], vista: g.vista, giro: g.giro };
/** Con qué se confunde y qué lo separa. `ir`: nervio o raíz, y nivel. */
export type Parecida = { con: string; clave: string; ir?: [string, number] };
export const PARECIDAS: Record<string, Parecida[]> = {
  "me-m": [{ con: "Mediano en el codo", clave: "Ahí también se duerme la base del pulgar. En el túnel carpiano se conserva.", ir: ["Mediano", 1] }, { con: "Raíz C6", clave: "Se debilita la muñeca, baja el reflejo braquiorradial y suele doler el cuello.", ir: ["C6", 0] }],
  "me-c": [{ con: "Túnel carpiano", clave: "Conserva la sensibilidad en la base del pulgar.", ir: ["Mediano", 0] }], "cu-m": [{ con: "Cubital en el codo", clave: "También pierde la sensibilidad del dorso de la mano.", ir: ["Cubital", 1] }],
  "cu-c": [{ con: "Cubital en la muñeca", clave: "Conserva la sensibilidad del dorso de la mano.", ir: ["Cubital", 0] }, { con: "Raíz C8", clave: "Su dolor baja hacia anular y meñique y se parece mucho. Golpear o doblar el codo provoca los síntomas del cubital.", ir: ["C8", 0] }],
  "ra-a": [{ con: "Radial en el húmero", clave: "El tríceps suele conservarse.", ir: ["Radial", 1] }], "ra-h": [{ con: "Raíz C7", clave: "Suele afectar al tríceps, que en el húmero se conserva.", ir: ["C7", 0] }, { con: "Interóseo posterior", clave: "No pierde sensibilidad y la muñeca aún sube.", ir: ["Radial", 2] }],
  "ra-i": [{ con: "Radial en el húmero", clave: "Hay muñeca caída y puede perderse sensibilidad.", ir: ["Radial", 1] }], ax: [{ con: "Raíz C5", clave: "También debilita el bíceps y baja su reflejo.", ir: ["C5", 0] }],
  "su-e": [{ con: "Escotadura espinoglenoidea", clave: "Solo falla el infraespinoso.", ir: ["Supraescapular", 1] }], "su-g": [{ con: "Escotadura supraescapular", clave: "Fallan el supraespinoso y el infraespinoso.", ir: ["Supraescapular", 0] }],
  tl: [{ con: "Accesorio", clave: "La escápula se desplaza hacia afuera. Con el torácico largo va hacia la columna.", ir: ["Accesorio", 0] }], ac: [{ con: "Torácico largo", clave: "La escápula se desplaza hacia la columna. Con el accesorio va hacia afuera.", ir: ["Torácico largo", 0] }],
  gs: [{ con: "Raíz L5", clave: "Además debilita los músculos que levantan el pie.", ir: ["L5", 0] }], ci: [{ con: "Peroneo común", clave: "Conserva la fuerza para doblar la rodilla.", ir: ["Peroneo común", 0] }],
  pe: [{ con: "Raíz L5", clave: "También debilita la inversión del pie. Si se conserva, apoya lesión del peroneo.", ir: ["L5", 0] }],
  C5: [{ con: "Nervio axilar", clave: "Conserva el bíceps y su reflejo.", ir: ["Axilar", 0] }], C6: [{ con: "Túnel carpiano", clave: "El dolor no suele llegar al cuello.", ir: ["Mediano", 0] }], C7: [{ con: "Radial en el húmero", clave: "Conserva el tríceps.", ir: ["Radial", 1] }],
  C8: [{ con: "Cubital en el codo", clave: "Golpear o doblar el codo provoca los síntomas.", ir: ["Cubital", 1] }], L5: [{ con: "Peroneo común", clave: "Conserva la inversión del pie.", ir: ["Peroneo común", 0] }],
};
