// Comprueba que todos los diccionarios tienen la misma forma que es.json y ningún texto vacío.
import { readFileSync, readdirSync } from "node:fs";

const shape = (v, path, out) => {
  if (Array.isArray(v)) v.forEach((x, i) => shape(x, `${path}[${i}]`, out));
  else if (v && typeof v === "object") for (const k of Object.keys(v)) shape(v[k], path ? `${path}.${k}` : k, out);
  else out.set(path, v);
  return out;
};
let bad = 0;
for (const dir of ["messages", "messages/legal"]) {
  const load = (f) => shape(JSON.parse(readFileSync(`${dir}/${f}`, "utf8")), "", new Map());
  const base = load("es.json");
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".json"))) {
    const m = load(f);
    const issues = [
      ...[...base.keys()].filter((k) => !m.has(k)).map((k) => `falta ${k}`),
      ...[...m.keys()].filter((k) => !base.has(k)).map((k) => `sobra ${k}`),
      ...[...m].filter(([k, v]) => v === "" && base.get(k) !== "").map(([k]) => `vacío ${k}`),
    ];
    bad += issues.length;
    console.log(`${dir}/${f}: ${issues.length ? issues.join(", ") : `${m.size} claves, correcto`}`);
  }
}
process.exit(bad ? 1 : 0);
