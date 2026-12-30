import { notFound } from "next/navigation";
import { getDictionary } from "./dictionary";
import { isLocale } from "./i18n";

export async function loadPage(params: Promise<{ locale: string }>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return { locale, dict: await getDictionary(locale) };
}
