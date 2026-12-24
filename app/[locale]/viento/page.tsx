import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { loadPage } from "@/lib/params";
import { breadcrumbSchema } from "@/lib/schema";
import { SITE } from "@/lib/site";
import { getMeasured } from "@/lib/measured";
import { MEASURED_HOURS } from "@/lib/wind-band";
import { getForecast } from "@/lib/wind";
import { WhatsAppIcon } from "@/components/ui/Icon";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHead } from "@/components/ui/PageHead";
import { WindField } from "@/components/wind/WindField";
import { Forecast } from "@/components/wind/Forecast";
import { MeasuredWind } from "@/components/wind/MeasuredWind";

export const revalidate = 1800;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, dict } = await loadPage(params);
  return pageMetadata({ locale, path: "/viento", title: dict.windPage.seoTitle, description: dict.windPage.seoDesc });
}

const FROM = [225, 315, 90];

export default async function Wind({ params }: Props) {
  const { locale, dict } = await loadPage(params);
  const t = dict.windPage;
  const [playa, puerto, measured] = await Promise.all([getForecast("playa", 48), getForecast("puerto", 48), getMeasured(MEASURED_HOURS.page)]);
  const labels = { unavailable: t.unavailable, hour: t.hour, speed: t.speed, direction: t.direction, temp: t.temp, gusts: t.gusts };
  return (
    <>
      <PageHead title={t.h1} lead={t.lead} backdrop={<WindField knots={playa[0]?.knots ?? 14} deg={playa[0]?.deg ?? 220} />} />
      <div className="marco grid gap-14 py-16 lg:grid-cols-2 lg:gap-16 lg:py-28">
        {measured && <MeasuredWind measured={measured} locale={locale} dict={dict} />}
        {playa.length || puerto.length ? (
          <>
            <Forecast forecast={playa} locale={locale} w={dict.wind} t={labels} title={dict.places.playa.name} />
            <Forecast forecast={puerto} locale={locale} w={dict.wind} t={labels} title={dict.places.puerto.name} />
            <p className="text-[0.95rem] text-grafit lg:col-span-2">
              <a href="https://api.met.no/" target="_blank" rel="noreferrer" className="inline-block py-1.5 hover:text-negre">{t.source}</a>
            </p>
          </>
        ) : (
          <div className="rounded-3xl bg-arena p-7 sm:p-10 lg:col-span-2">
            <p className="max-w-[52ch] text-xl font-semibold leading-snug">{t.unavailable}</p>
            <a href={SITE.whatsapp} target="_blank" rel="noreferrer" className="boton boton-carpa mt-6"><WhatsAppIcon />WhatsApp</a>
          </div>
        )}
      </div>
      <section className="tela sobre-claro bg-carpa aire">
        <div className="marco">
          <h2 data-m="titulo" className="t-2 mb-8 lg:mb-[calc(var(--u)*3.5)]">{t.guideTitle}</h2>
          <div data-m="sube" className="grid gap-14 md:grid-cols-3 md:gap-10">
            {t.guide.map((g, i) => (
              <article key={g.name}>
                <svg viewBox="0 0 120 120" className="h-32 w-32" aria-hidden="true">
                  <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" strokeWidth="2" />
                  <g style={{ transform: `rotate(${FROM[i]}deg)`, transformOrigin: "60px 60px" }}>
                    <path d="M60 104 38 20q22 14 44 0Z" fill="currentColor" />
                  </g>
                </svg>
                <h3 className="t-3 mt-6">{g.name}</h3>
                <p className="mt-1 font-semibold">{g.dir}</p>
                <p className="mt-3 max-w-[40ch] ">{g.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <JsonLd data={breadcrumbSchema(locale, [{ name: dict.common.home, path: "" }, { name: dict.nav.viento, path: "/viento" }])} />
    </>
  );
}
