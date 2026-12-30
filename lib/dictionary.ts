import type { Locale } from "./i18n";
import type es from "@/messages/es.json";
import type legalEs from "@/messages/legal/es.json";

export type Dictionary = typeof es;
export type LegalDictionary = typeof legalEs;

const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  es: () => import("@/messages/es.json").then((m) => m.default),
  ca: () => import("@/messages/ca.json").then((m) => m.default),
  en: () => import("@/messages/en.json").then((m) => m.default),
  de: () => import("@/messages/de.json").then((m) => m.default),
  fr: () => import("@/messages/fr.json").then((m) => m.default),
  ru: () => import("@/messages/ru.json").then((m) => m.default),
};

const legal: Record<Locale, () => Promise<LegalDictionary>> = {
  es: () => import("@/messages/legal/es.json").then((m) => m.default),
  ca: () => import("@/messages/legal/ca.json").then((m) => m.default),
  en: () => import("@/messages/legal/en.json").then((m) => m.default),
  de: () => import("@/messages/legal/de.json").then((m) => m.default),
  fr: () => import("@/messages/legal/fr.json").then((m) => m.default),
  ru: () => import("@/messages/legal/ru.json").then((m) => m.default),
};

export const getDictionary = (locale: Locale) => dictionaries[locale]();
export const getLegal = (locale: Locale) => legal[locale]();
