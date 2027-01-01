// Versión ligera de kinova.glb: mismas piezas y mismo espacio cuantizado, con menos triángulos. Uso: node ligero.mjs
import fs from "node:fs";
import { NodeIO } from "@gltf-transform/core"; import { EXTMeshoptCompression, KHRMeshQuantization } from "@gltf-transform/extensions"; import { simplifyPrimitive, prune, reorder } from "@gltf-transform/functions"; import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });
const doc = await io.read("../public/modelos/kinova.glb"); let a = 0, b = 0; const por = {};
for (const n of doc.getRoot().listNodes()) { const m = n.getMesh(); if (!m) continue; const t = String(n.getExtras().k)[0]; for (const p of m.listPrimitives()) { const P = p.getAttribute("POSITION"), lo = P.getMinNormalized([]), hi = P.getMaxNormalized([]), ext = Math.max(...hi.map((v, i) => (v - lo[i]) * n.getScale()[i])), x = p.getIndices().getCount() / 3; simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: x < 300 ? 1 : Math.max(0.17, 260 / x), error: { m: 0.0004, c: 0.0005, h: 0.0011, n: 0.0007 }[t] / ext }); const y = p.getIndices().getCount() / 3; a += x; b += y; (por[t] ??= [0, 0, 0])[0]++; por[t][1] += x; por[t][2] += y; } }
await doc.transform(prune({ keepAttributes: true, keepExtras: true }), reorder({ encoder: MeshoptEncoder }));
await io.write("../public/modelos/kinova-ligero.glb", doc); console.log("triángulos", a, "→", b, por, "MB", fs.statSync("../public/modelos/kinova-ligero.glb").size / 1e6);
