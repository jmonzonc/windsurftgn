import { unstable_cache } from "next/cache";
import type { WindDir } from "./wind-band";
import { toDir } from "./wind-band";

export type Measured = { time: string; published: string; knots: number; gust: number | null; dir: WindDir | null };

type Observation = { fint?: string; vv?: number; vmax?: number; dv?: number };

const ORIGIN = "https://opendata.aemet.es";
/** Tarragona ciudad: la estación oficial con viento más cercana, a unos 6 km de Playa Larga. */
const STATION = "0042Y";
const KNOTS = 1.94384;

const request = async (url: string, key?: string) => {
  const res = await fetch(url, { headers: key ? { api_key: key } : {}, cache: "no-store", signal: AbortSignal.timeout(5000) });
  if (!res.ok) throw new Error(`AEMET ${res.status}`);
  return res.json() as Promise<unknown>;
};

/** `fint` llega en UTC, a veces sin zona y a veces como +0000. */
const toIso = (fint: string) => {
  const ms = Date.parse(fint.replace(/(Z|UTC|[+-]00:?00)?$/, "Z"));
  return Number.isNaN(ms) ? null : new Date(ms).toISOString();
};

const isNumber = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n);

/** AEMET responde en dos pasos: primero una dirección temporal y luego los datos. Si algo falla lanza, para no guardar el fallo. */
const read = unstable_cache(
  // La franja solo distingue la entrada de caché: sin ella, tras horas sin visitas se serviría primero el dato viejo
  async (_slot: number): Promise<Measured> => {
    const first = (await request(`${ORIGIN}/opendata/api/observacion/convencional/datos/estacion/${STATION}`, process.env.AEMET_API_KEY?.trim())) as { datos?: string };
    if (!first.datos || new URL(first.datos).origin !== ORIGIN) throw new Error("AEMET sin datos");
    const rows = await request(first.datos);
    if (!Array.isArray(rows)) throw new Error("AEMET sin datos");
    let last: Omit<Measured, "published"> | null = null;
    let published = "";
    for (const { fint, vv, vmax, dv } of rows as Observation[]) {
      const time = fint ? toIso(fint) : null;
      if (time && time > published) published = time;
      if (!time || !isNumber(vv) || (last && last.time >= time)) continue;
      const knots = Math.round(vv * KNOTS);
      // En calma AEMET manda dirección 0, que no es tramontana
      last = { time, knots, gust: isNumber(vmax) ? Math.round(vmax * KNOTS) : null, dir: knots && isNumber(dv) ? toDir(dv) : null };
    }
    if (!last) throw new Error("AEMET sin viento");
    return { ...last, published };
  },
  ["aemet", "2", STATION],
  { revalidate: 600 }
);

/** Último viento medido por AEMET, con `maxHours` de antigüedad como mucho. Devuelve null sin clave, si AEMET falla o si el dato es más viejo: entonces queda la previsión. */
export async function getMeasured(maxHours: number): Promise<Measured | null> {
  try {
    if (!process.env.AEMET_API_KEY) throw new Error("falta AEMET_API_KEY");
    const m = await read(Math.floor(Date.now() / 600_000));
    const age = Date.now() - Date.parse(m.time);
    if (age < -600_000 || age > maxHours * 3600_000) throw new Error(`último viento de ${m.time}, última observación de ${m.published}`);
    return m;
  } catch (error) {
    console.error("Viento medido no disponible:", error instanceof Error ? error.message : "error desconocido");
    return null;
  }
}
