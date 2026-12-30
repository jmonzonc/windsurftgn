import type { Dictionary } from "./dictionary";
import type { PlaceRef } from "./site";
import { intlLocale, type Locale } from "./i18n";

export const COURSES = ["windsurf", "wing-foil", "esqui-wake"] as const;
export const ACTIVITIES = ["banana-boat", "kayak", "alquiler-surf", "big-paddle-surf", "paseos-barco", "alquiler-windsurf"] as const;
export type CourseSlug = (typeof COURSES)[number];
export type ActivitySlug = (typeof ACTIVITIES)[number];
export type Slug = CourseSlug | ActivitySlug;
export const ALL_SLUGS: Slug[] = [...COURSES, ...ACTIVITIES];

export type Rate = { amount: number; unit: Exclude<keyof Dictionary["units"], "perKayak">; per?: "perKayak" };
export type Photo = { src: string; w: number; h: number; focus?: string; /** Nombre en images/fondo e images/recorte si la foto está separada en capas. */ depth?: string; /** Acercamiento sobre el deportista cuando sale pequeño. */ zoom?: number };

type Item = {
  kind: "escuela" | "actividades";
  place: PlaceRef;
  rates: Rate[];
  max?: number;
  experienced?: boolean;
  photo: Photo;
  extra?: Photo[];
};

const img = (name: string, w: number, h: number, focus?: string): Photo => ({ src: `/images/${name}.jpg`, w, h, focus });
const deep = (name: string, w: number, h: number, focus?: string): Photo => ({ ...img(name, w, h, focus), depth: name });

export const CATALOG: Record<Slug, Item> = {
  windsurf: {
    kind: "escuela",
    place: "playa",
    rates: [{ amount: 90, unit: "soloH" }, { amount: 50, unit: "pack3H" }],
    photo: deep("curso-windsurf", 1400, 1400, "50% 58%"),
    extra: [img("windsurf-salto", 1400, 933, "50% 40%"), img("windsurf-dos-velas", 1024, 768, "50% 45%")],
  },
  "wing-foil": {
    kind: "escuela",
    place: "ambas",
    rates: [],
    photo: deep("curso-wing-foil", 1200, 1600, "50% 38%"),
    extra: [img("wing-foil-2", 1200, 1600, "60% 45%")],
  },
  "esqui-wake": {
    kind: "escuela",
    place: "puerto",
    rates: [{ amount: 75, unit: "pull12" }, { amount: 150, unit: "micro" }],
    photo: deep("actividad-paseos-barco", 1400, 933, "50% 60%"),
  },
  "banana-boat": {
    kind: "actividades",
    place: "puerto",
    rates: [{ amount: 20, unit: "person12" }],
    max: 10,
    photo: deep("actividad-banana", 1400, 933, "40% 62%"),
    extra: [img("banana-playa-larga", 1400, 1050, "60% 50%"), img("header-banana-boat", 1400, 934, "45% 60%")],
  },
  kayak: {
    kind: "actividades",
    place: "playa",
    rates: [{ amount: 25, unit: "h", per: "perKayak" }, { amount: 70, unit: "half", per: "perKayak" }, { amount: 100, unit: "day", per: "perKayak" }],
    max: 4,
    photo: { ...deep("actividad-kayak", 1400, 933, "45% 58%"), zoom: 1.45 },
    extra: [img("banana-kayak-agua", 1400, 1050, "50% 66%")],
  },
  "alquiler-windsurf": {
    kind: "actividades",
    place: "playa",
    rates: [{ amount: 25, unit: "h" }],
    experienced: true,
    photo: deep("actividad-alquiler-windsurf", 828, 652, "50% 60%"),
    extra: [img("windsurf-salto", 1400, 933)],
  },
  "alquiler-surf": {
    kind: "actividades",
    place: "playa",
    rates: [{ amount: 25, unit: "h" }, { amount: 70, unit: "half" }, { amount: 100, unit: "day" }],
    photo: deep("actividad-alquiler-surf", 1400, 933, "50% 60%"),
    extra: [img("sup-ola", 1080, 1348, "50% 55%")],
  },
  "paseos-barco": {
    kind: "actividades",
    place: "puerto",
    rates: [{ amount: 200, unit: "h" }],
    max: 6,
    photo: deep("actividad-paseos-barco", 1400, 933, "50% 55%"),
  },
  "big-paddle-surf": {
    kind: "actividades",
    place: "playa",
    rates: [{ amount: 100, unit: "h" }],
    max: 12,
    photo: { ...deep("actividad-big-paddle-surf", 1400, 934, "45% 50%"), zoom: 1.35 },
  },
};

export const itemPath = (slug: Slug) => `/${CATALOG[slug].kind}/${slug}`;

export const formatPrice = (amount: number, locale: Locale) =>
  new Intl.NumberFormat(intlLocale[locale], { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(amount);

export const minRate = (slug: Slug) => {
  const { rates } = CATALOG[slug];
  return rates.length ? rates.reduce((a, b) => (b.amount < a.amount ? b : a)) : null;
};

export const atPlace = (place: PlaceRef, filter: PlaceRef) => filter === "ambas" || place === "ambas" || place === filter;

/** Importe total solo cuando la tarifa publicada lo permite sin suposiciones. */
export function estimate(slug: Slug, people: number): number | null {
  switch (slug) {
    case "banana-boat":
      return people * 20;
    case "windsurf":
      return people === 1 ? 90 : people === 3 ? 150 : null;
    case "paseos-barco":
      return people <= 6 ? 200 : null;
    case "big-paddle-surf":
      return people <= 12 ? 100 : null;
    default:
      return null;
  }
}

export const rateLabel = (r: Rate, units: Dictionary["units"]) => (r.per ? `${units[r.unit]}, ${units[r.per]}` : units[r.unit]);
