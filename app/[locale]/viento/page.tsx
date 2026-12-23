import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { loadPage } from "@/lib/params";
import { breadcrumbSchema } from "@/lib/schema";
import { SITE } from "@/lib/site";
import { getForecast } from "@/lib/wind";
import { WhatsAppIcon } from "@/components/ui/Icon";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHead } from "@/components/ui/PageHead";
import { Forecast } from "@/components/wind/Forecast";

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
  const [playa, puerto] = await Promise.all([getForecast("playa"), getForecast("puerto")]);
  return (
    <>
      <PageHead title={t.h1} lead={t.lead} />
      <div className="marco grid gap-14 pb-16 lg:grid-cols-2 lg:gap-16">
        {playa.length || puerto.length ? (
          <>
            <Forecast points={playa} locale={locale} dict={dict} title={dict.places.playa.name} />
            <Forecast points={puerto} locale={locale} dict={dict} title={dict.places.puerto.name} />
            <p className="text-[0.95rem] text-tinta-2 lg:col-span-2">
              <a href="https://api.met.no/" target="_blank" rel="noreferrer" className="hover:text-petroli">{t.source}</a>
            </p>
          </>
        ) : (
          <div className="rounded-3xl bg-escuma p-7 sm:p-10 lg:col-span-2">
            <p className="max-w-[52ch] text-xl font-semibold leading-snug">{t.unavailable}</p>
            <a href={SITE.whatsapp} target="_blank" rel="noreferrer" className="boton boton-carpa mt-6"><WhatsAppIcon />WhatsApp</a>
          </div>
        )}
      </div>
      <section className="sobre-oscuro bg-petroli py-20 text-white lg:py-28">
        <div className="marco">
          <h2 className="t-2 titular mb-12 lg:mb-16">{t.guideTitle}</h2>
          <div className="grid gap-12 md:grid-cols-3 md:gap-10">
            {t.guide.map((g, i) => (
              <article key={g.name}>
                <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden="true">
                  <circle cx="60" cy="60" r="56" fill="none" stroke="#6A8CA0" strokeWidth="2" />
                  <g style={{ transform: `rotate(${FROM[i]}deg)`, transformOrigin: "60px 60px" }}>
                    <path d="M60 104 38 20q22 14 44 0Z" fill="#FFDD00" />
                  </g>
                </svg>
                <h3 className="t-3 mt-6">{g.name}</h3>
                <p className="mt-1 text-celeste">{g.dir}</p>
                <p className="mt-3 max-w-[40ch] text-white/85">{g.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <JsonLd data={breadcrumbSchema(locale, [{ name: dict.common.home, path: "" }, { name: dict.nav.viento, path: "/viento" }])} />
    </>
  );
}
