import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { CATALOG, COURSES, itemPath } from "@/lib/catalog";
import { CLIPS } from "@/lib/media";
import { pageMetadata } from "@/lib/metadata";
import { loadPage } from "@/lib/params";
import { breadcrumbSchema } from "@/lib/schema";
import { Clip } from "@/components/motion/Clip";
import { Ribbon } from "@/components/motion/Ribbon";
import { PlannerSection } from "@/components/planner/PlannerSection";
import { Faq } from "@/components/ui/Faq";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHead } from "@/components/ui/PageHead";
import { Photo } from "@/components/ui/Photo";
import { RateList } from "@/components/ui/Price";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, dict } = await loadPage(params);
  return pageMetadata({ locale, path: "/escuela", title: dict.school.seoTitle, description: dict.school.seoDesc });
}

export default async function School({ params }: Props) {
  const { locale, dict } = await loadPage(params);
  return (
    <>
      <PageHead title={dict.school.h1} lead={dict.school.lead} photo={{ src: "/images/curso-windsurf.jpg", w: 1400, h: 1400, focus: "50% 45%" }} />
      <Ribbon items={COURSES.map((s) => dict.items[s].name)} className="bg-carpa py-4 lg:py-7" />
      <div className="marco grid gap-24 py-20 lg:gap-40 lg:py-36">
        {COURSES.map((slug, i) => {
          const t = dict.items[slug];
          const href = `/${locale}${itemPath(slug)}`;
          return (
            <article key={slug} className={`grid gap-8 md:items-center md:gap-12 lg:gap-20 ${i % 2 ? "md:grid-cols-[1fr_1.25fr]" : "md:grid-cols-[1.25fr_1fr]"}`}>
              <Link href={href} data-m="foto" data-morfo data-cursor={dict.common.view} tabIndex={-1} aria-hidden="true" className={`grupo-foto relative block aspect-[4/5] rounded-[32px] bg-negre lg:aspect-square ${i % 2 ? "md:order-2" : ""}`}>
                <ViewTransition name={`foto-${slug}`} share="foto" default="none">
                  <div className="absolute inset-0 overflow-hidden rounded-[32px]">{slug === "esqui-wake" ? <Clip {...CLIPS.wake} /> : <Photo photo={slug === "windsurf" ? CATALOG["alquiler-windsurf"].extra![0] : CATALOG[slug].photo} alt={t.alt} sizes="(min-width: 768px) 55vw, 100vw" />}</div>
                </ViewTransition>
              </Link>
              <div data-m="sube">
                <h2 className="t-1"><Link href={href} data-morfo className="no-underline"><span className="escora">{t.name}</span></Link></h2>
                <p className="mt-4 max-w-[44ch] text-lg text-grafit">{t.short}</p>
                <p className="mb-6 mt-3 font-semibold">{dict.places[CATALOG[slug].place].name}</p>
                <RateList slug={slug} dict={dict} locale={locale} />
                <Link href={href} data-morfo className="boton boton-negre mt-8">{t.h1}</Link>
              </div>
            </article>
          );
        })}
      </div>
      <PlannerSection locale={locale} dict={dict} initial="windsurf" />
      <section className="marco grid gap-8 py-20 lg:grid-cols-[1fr_1.7fr] lg:gap-16 lg:py-28">
        <h2 data-m="titulo" className="t-2 self-start lg:sticky lg:top-28">{dict.home.faqTitle}</h2>
        <Faq items={dict.faq} />
      </section>
      <JsonLd data={breadcrumbSchema(locale, [{ name: dict.common.home, path: "" }, { name: dict.nav.escuela, path: "/escuela" }])} />
    </>
  );
}
