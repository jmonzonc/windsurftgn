import type { Slug } from "./catalog";

const clip = (n: string) => ({ src: `/video/${n}.mp4`, poster: `/video/${n}.webp` });

/** Vídeos de archivo (Pexels, uso comercial permitido). Procedencia en docs/videos.md. */
export const CLIPS = { surf: clip("surf"), barco: clip("barco"), ola: clip("ola") };

/** Cortes del vídeo de portada: segundo en que empieza cada uno y a qué ficha lleva. */
export const FILM: { at: number; slug: Slug }[] = [
  { at: 0, slug: "alquiler-surf" },
  { at: 4, slug: "windsurf" },
  { at: 7, slug: "esqui-wake" },
  { at: 11.2, slug: "alquiler-surf" },
];
export const FILM_LENGTH = 15.6;
