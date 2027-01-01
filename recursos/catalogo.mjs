// Filtra el catálogo abierto de MoveKit (CC BY 4.0): uso en casa, nivel inicial, sin impacto, con texto en español.
// Uso: node recursos/catalogo.mjs <carpeta exercise-database>
import fs from "node:fs";
const R = process.argv[2], lee = (f) => JSON.parse(fs.readFileSync(`${R}/data/${f}`)), d = lee("exercises.json"), es = lee("i18n/es.json"), lista = Array.isArray(d) ? d : d.exercises, t = Array.isArray(es.exercises) ? Object.fromEntries(es.exercises.map((e) => [e.id ?? e.slug, e])) : es.exercises;
const CASA = new Set(["Bodyweight", "Band", "Chair", "Wall", "Towel", "Dumbbell", "Stability Ball", "Dowel"]), NO = /Plyometric|Cardio|Carry/, out = [];
for (const e of lista) { const x = t[e.id] ?? t[e.slug]; if (!x || e.difficulty !== "beginner" || !e.equipment.every((q) => CASA.has(q)) || e.movementPattern.some((p) => NO.test(p))) continue; out.push({ id: `mk${e.id}`, n: x.name, r: x.summary ?? x.description ?? "", m: e.primaryMuscles, s: e.secondaryMuscles ?? [], q: e.equipment.map((q) => es.equipment[q] ?? q), t: e.movementPattern.some((p) => /Stretch/.test(p)) ? "Estiramiento" : e.movementPattern.some((p) => /Mobility/.test(p)) ? "Movilidad" : "Fuerza" }); }
out.sort((a, b) => a.n.localeCompare(b.n, "es")); fs.writeFileSync(new URL("../src/data/catalogo.json", import.meta.url), JSON.stringify(out)); console.log(out.length, "ejercicios", JSON.stringify(out.slice(0, 3)));
