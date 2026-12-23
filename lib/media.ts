import type { Slug } from "./catalog";

const clip = (n: string) => ({ src: `/video/${n}.mp4`, poster: `/video/${n}.webp` });

/** Vídeos de archivo (Pexels, uso comercial permitido). Procedencia en docs/videos.md. */
export const CLIPS = { windsurf: clip("windsurf"), surf: clip("surf"), wake: clip("wake"), paddle: clip("paddle"), barco: clip("barco"), espuma: clip("espuma") };

export const ITEM_CLIP: Partial<Record<Slug, (typeof CLIPS)[keyof typeof CLIPS]>> = {
  windsurf: CLIPS.windsurf,
  "alquiler-windsurf": CLIPS.windsurf,
  "esqui-wake": CLIPS.wake,
  "alquiler-surf": CLIPS.paddle,
  "paseos-barco": CLIPS.barco,
};

/** Cortes del vídeo de portada: segundo en que empieza cada uno y a qué ficha lleva. */
export const FILM: { at: number; slug: Slug }[] = [
  { at: 0, slug: "alquiler-surf" },
  { at: 3.2, slug: "windsurf" },
  { at: 6.6, slug: "esqui-wake" },
  { at: 9.8, slug: "paseos-barco" },
  { at: 13, slug: "alquiler-surf" },
];
export const FILM_LENGTH = 19.4;
