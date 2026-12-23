import type { Slug } from "./catalog";

/** Fotos con mar: images/agua/<nombre>.webp marca en blanco dónde hay agua. Las que no están aquí no ondulan. */
const WATER = new Set(["curso-windsurf", "curso-wing-foil", "actividad-alquiler-surf", "actividad-banana", "actividad-kayak", "actividad-big-paddle-surf", "actividad-paseos-barco", "actividad-alquiler-windsurf", "windsurf-salto", "windsurf-dos-velas", "wing-foil-2", "banana-playa-larga"]);
export const waterOf = (src: string) => {
  const name = src.match(/([\w-]+)\.\w+$/)?.[1] ?? "";
  return WATER.has(name) ? name : undefined;
};

/** frames: columnas, filas y cuadros por segundo de su máscara de agua. */
const clip = (n: string, frames: string) => ({ frames, src: `/video/${n}.mp4`, poster: `/video/${n}.webp` });

/** Vídeos de archivo (Pexels, uso comercial permitido). Procedencia en docs/videos.md. */
export const CLIPS = { surf: clip("surf", "4,4,4"), barco: clip("barco", "5,2,2"), ola: clip("ola", "5,4,4") };

/** Cortes del vídeo de portada: segundo en que empieza cada uno y a qué ficha lleva. */
export const FILM: { at: number; slug: Slug }[] = [
  { at: 0, slug: "alquiler-surf" },
  { at: 4, slug: "windsurf" },
  { at: 7, slug: "esqui-wake" },
  { at: 11.2, slug: "alquiler-surf" },
];
export const FILM_LENGTH = 15.6;
