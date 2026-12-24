import type { CSSProperties } from "react";

/**
 * Marca en un solo sitio. Cambiar aquí los colores o los archivos del logo cambia toda la web:
 * CSS, vídeos de viento, visor 3D, manifest y barra del navegador. Pasos en docs/marca.md.
 */
export const BRAND = {
  carpa: "#FFD400",
  carpaHover: "#FFE04D",
  carpaActivo: "#EBC300",
  negre: "#000000",
  arena: "#F4EEE0",
  logo: "/marca/logo-horizontal-amarillo.svg",
  simbolo: "/marca/simbolo-negro.svg",
  simboloAnimado: "/marca/simbolo-animado-negro.svg",
} as const;

export const brandVars = {
  "--color-carpa": BRAND.carpa,
  "--color-carpa-hover": BRAND.carpaHover,
  "--color-carpa-activo": BRAND.carpaActivo,
  "--color-negre": BRAND.negre,
  "--color-arena": BRAND.arena,
} as CSSProperties;
