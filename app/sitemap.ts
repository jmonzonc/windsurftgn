import type { MetadataRoute } from "next";
import { ALL_SLUGS, CATALOG, itemPath } from "@/lib/catalog";
import { locales } from "@/lib/i18n";
import { languageAlternates } from "@/lib/metadata";
import { SITE } from "@/lib/site";

/** Fecha del último cambio de contenido. Se actualiza a mano al cambiar textos, precios o fotos. */
const UPDATED = "2026-12-23";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: "", images: ["/images/base-playa-larga.jpg"] },
    { path: "/escuela", images: [] },
    { path: "/actividades", images: [] },
    ...ALL_SLUGS.map((s) => ({ path: itemPath(s), images: [CATALOG[s].photo, ...(CATALOG[s].extra ?? [])].map((p) => p.src) })),
    { path: "/grupos", images: ["/images/grupo-playa.jpg"] },
    { path: "/viento", images: [] },
    { path: "/contacto", images: [] },
  ];
  return pages.flatMap(({ path, images }) =>
    locales.map((l) => ({
      url: `${SITE.url}/${l}${path}`,
      lastModified: UPDATED,
      alternates: { languages: languageAlternates(path) },
      ...(images.length ? { images: images.map((i) => SITE.url + i) } : {}),
    }))
  );
}
