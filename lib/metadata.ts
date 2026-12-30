import type { Metadata } from "next";
import type { Photo } from "./catalog";
import { SITE } from "./site";
import { fallbackLocale, locales, type Locale } from "./i18n";

const OG_LOCALE: Record<Locale, string> = { es: "es_ES", ca: "ca_ES", en: "en_GB", de: "de_DE", fr: "fr_FR", ru: "ru_RU" };

export const languageAlternates = (path: string) => ({
  ...Object.fromEntries(locales.map((l) => [l, `${SITE.url}/${l}${path}`])),
  "x-default": `${SITE.url}/${fallbackLocale}${path}`,
});

type ArticleMeta = { published: string; updated: string; photo: Photo; alt: string };

/** Metadatos de una ruta: canónica propia, hreflang de los seis idiomas y tarjeta social. */
export function pageMetadata(opts: { locale: Locale; path: string; title: string; description: string; index?: boolean; article?: ArticleMeta }): Metadata {
  const { locale, path, title, description, index = true, article } = opts;
  const url = `${SITE.url}/${locale}${path}`;
  const image = article
    ? { url: SITE.url + article.photo.src, width: article.photo.w, height: article.photo.h, alt: article.alt }
    : { url: `${SITE.url}/og/${locale}.jpg`, width: 1200, height: 630, alt: SITE.name };
  const kind = article ? { type: "article" as const, publishedTime: article.published, modifiedTime: article.updated } : { type: "website" as const };
  return {
    title,
    description,
    alternates: { canonical: url, languages: languageAlternates(path) },
    robots: index ? { index: true, follow: true, "max-image-preview": "large" } : { index: false, follow: true },
    openGraph: { title, description, url, siteName: SITE.name, locale: OG_LOCALE[locale], ...kind, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}
