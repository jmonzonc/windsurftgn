export const locales = ["es", "ca", "en", "de", "fr", "ru"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "es";
/** Idioma para navegadores que piden uno que no tenemos. */
export const fallbackLocale: Locale = "en";

export const localeNames: Record<Locale, string> = {
  es: "Español",
  ca: "Català",
  en: "English",
  de: "Deutsch",
  fr: "Français",
  ru: "Русский",
};

export const intlLocale: Record<Locale, string> = {
  es: "es-ES",
  ca: "ca-ES",
  en: "en-GB",
  de: "de-DE",
  fr: "fr-FR",
  ru: "ru-RU",
};

export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);

/** Primer idioma disponible según las prioridades (q) de Accept-Language. */
export function negotiateLocale(header: string | null): Locale {
  if (!header) return defaultLocale;
  const wanted = header
    .split(",")
    .map((part, i) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      return { lang: tag.toLowerCase().split("-")[0], q: q ? Number(q.slice(2)) || 0 : 1, i };
    })
    .filter((x) => x.q > 0)
    .sort((a, b) => b.q - a.q || a.i - b.i);
  if (wanted.length === 0 || wanted[0].lang === "*") return defaultLocale;
  return wanted.map((x) => x.lang).find(isLocale) ?? fallbackLocale;
}
