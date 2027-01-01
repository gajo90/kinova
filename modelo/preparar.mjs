// Deja calculado en los modelos lo que antes se calculaba en el teléfono: peso de la cadera (_H), sentido de la fibra y nervios de la mano.
// Uso, después de generar.mjs: node preparar.mjs && node ligero.mjs
import fs from "node:fs";
import { NodeIO } from "@gltf-transform/core"; import { ALL_EXTENSIONS } from "@gltf-transform/extensions"; import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]); const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const ORIGEN = [[/^(Esternocleido|Esplenio|Iliocostal|Longísimo|Cuadrado lumbar|Recto del abdomen)/, "abajo"], [/^(Escaleno|Elevador de la escápula|Trapecio superior|Oblicuo externo)/, "arriba"], [/^Trapecio (medio|inferior)/, "centro"]];
for (const f of ["kinova.glb", "piel.glb"]) { const ruta = `../public/modelos/${f}`, doc = await io.read(ruta), buf = doc.getRoot().listBuffers()[0]; let giradas = 0;
  for (const n of doc.getRoot().listNodes()) { const m = n.getMesh(); if (!m) continue; const [tipo, nombre] = String(n.getExtras().k).split("|"), s = n.getScale(), t = n.getTranslation();
    for (const p of m.listPrimitives()) { if (p.getAttribute("_H")) continue; const P = p.getAttribute("POSITION"), K = p.getAttribute("_K"), W = p.getAttribute("_P"), N = P.getCount(), H = new Uint8Array(N), e = [], v = (i) => { P.getElement(i, e); return [e[0] * s[0] + t[0], e[1] * s[1] + t[1], e[2] * s[2] + t[2]]; };
      const lo = P.getMinNormalized([]), hi = P.getMaxNormalized([]), cy = ((lo[1] + hi[1]) / 2) * s[1] + t[1];
      for (let i = 0; i < N; i++) { if (tipo === "h") { H[i] = cy < 0.8 ? 255 : 0; continue; } const [x, y] = v(i); if (y > 1.02) continue; H[i] = ss(-0.055, 0.07, (-Math.abs(x) + 0.09) * -0.45 + (y - 0.862) * -0.89) * 255; }
      p.setAttribute("_H", doc.createAccessor().setArray(H).setType("SCALAR").setNormalized(true).setBuffer(buf));
      if (tipo === "n") { const q = []; for (let i = 0; i < N; i++) { const [x, y] = v(i); if (Math.abs(x) >= 0.2 && y <= 0.845 && y >= 0.6) W.setElement(i, [1, 1, 1, 1]); } void q; }
      const o = ORIGEN.find(([r]) => r.test(nombre)); if (o) { const a = [0, 0], c = [0, 0], k = []; for (let i = 0; i < N; i++) { K.getElement(i, k); const g = k[2] < 0.12 ? 0 : k[2] > 0.88 ? 1 : -1; if (g < 0) continue; const [x, y] = v(i); a[g] += o[1] === "centro" ? -Math.abs(x) : o[1] === "arriba" ? y : -y; c[g]++; } if (c[0] && c[1] && a[0] / c[0] < a[1] / c[1]) { giradas++; for (let i = 0; i < N; i++) { K.getElement(i, k); k[2] = 1 - k[2]; K.setElement(i, k); } } } } }
  await io.write(ruta, doc); console.log(f, "fibras giradas", giradas, "MB", fs.statSync(ruta).size / 1e6); }
