import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Geologica } from "next/font/google";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/dictionary";
import { isLocale, locales } from "@/lib/i18n";
import { businessGraph } from "@/lib/schema";
import { SITE } from "@/lib/site";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MobileBar } from "@/components/layout/MobileBar";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { slugNames } from "@/components/planner/PlannerSection";
import { JsonLd } from "@/components/ui/JsonLd";
import "../globals.css";

const geologica = Geologica({ subsets: ["latin", "latin-ext", "cyrillic"], axes: ["slnt"], variable: "--font-geologica", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  applicationName: SITE.name,
  formatDetection: { telephone: false },
};
export const viewport: Viewport = { themeColor: "#062F45", width: "device-width", initialScale: 1, viewportFit: "cover" };

export const generateStaticParams = () => locales.map((locale) => ({ locale }));

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);
  return (
    <html lang={locale} className={geologica.variable} data-scroll-behavior="smooth">
      <body>
        <SmoothScroll />
        <a href="#contenido" className="boton boton-carpa fixed left-4 top-3 z-[60] -translate-y-24 focus:translate-y-0">{dict.common.skip}</a>
        <Header locale={locale} nav={dict.nav} common={dict.common} names={slugNames(dict)} />
        <main id="contenido" tabIndex={-1} className="outline-hidden">{children}</main>
        <Footer locale={locale} dict={dict} />
        <MobileBar book={dict.common.book} call={dict.common.call} />
        <JsonLd data={businessGraph(locale, dict)} />
      </body>
    </html>
  );
}
