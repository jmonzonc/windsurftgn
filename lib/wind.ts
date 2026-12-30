import type { WindPoint } from "./wind-band";
import { PLACES, type PlaceKey } from "./site";
import { toDir } from "./wind-band";

export type { WindDir, WindPoint } from "./wind-band";

type MetSeries = {
  time: string;
  data: { instant: { details: { air_temperature: number; wind_speed: number; wind_from_direction: number; wind_speed_of_gust?: number } } };
};

/** Previsión horaria de MET Norway. Devuelve [] si el servicio no responde: la web sigue funcionando sin ella. */
export async function getForecast(place: PlaceKey, hours = 24): Promise<WindPoint[]> {
  const { lat, lng } = PLACES[place];
  try {
    const res = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=${lat.toFixed(3)}&lon=${lng.toFixed(3)}`, {
      headers: { "User-Agent": process.env.MET_USER_AGENT || "nextjs-website/1.0" },
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { properties: { timeseries: MetSeries[] } };
    return json.properties.timeseries.slice(0, hours).map(({ time, data }) => {
      const d = data.instant.details;
      return {
        time,
        knots: Math.round(d.wind_speed * 1.94384),
        gust: d.wind_speed_of_gust != null ? Math.round(d.wind_speed_of_gust * 1.94384) : null,
        deg: d.wind_from_direction,
        dir: toDir(d.wind_from_direction),
        temp: Math.round(d.air_temperature),
      };
    });
  } catch {
    return [];
  }
}
