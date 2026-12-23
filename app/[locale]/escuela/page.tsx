import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { CATALOG, COURSES, itemPath } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { loadPage } from "@/lib/params";
import { breadcrumbSchema } from "@/lib/schema";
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
      <PageHead title={dict.school.h1} lead={dict.school.lead} />
      <div className="marco grid gap-20 pb-20 lg:gap-28 lg:pb-32">
        {COURSES.map((slug, i) => {
          const t = dict.items[slug];
          const href = `/${locale}${itemPath(slug)}`;
          return (
            <article key={slug} className={`grid gap-8 md:items-center md:gap-12 lg:gap-20 ${i % 2 ? "md:grid-cols-[1fr_1.25fr]" : "md:grid-cols-[1.25fr_1fr]"}`}>
              <Link href={href} tabIndex={-1} aria-hidden="true" className={`grupo-foto relative block aspect-[4/3] rounded-3xl bg-petroli ${i % 2 ? "md:order-2" : ""}`}>
                <ViewTransition name={`foto-${slug}`} share="foto" default="none">
                  <div className="absolute inset-0 overflow-hidden rounded-3xl"><Photo photo={CATALOG[slug].photo} alt={t.alt} priority={i === 0} sizes="(min-width: 768px) 55vw, 100vw" /></div>
                </ViewTransition>
              </Link>
              <div>
                <h2 className="t-2"><Link href={href} className="no-underline"><span className="escora inline-block origin-left">{t.name}</span></Link></h2>
                <p className="mt-4 max-w-[44ch] text-lg text-tinta-2">{t.short}</p>
                <p className="mb-6 mt-3 font-semibold">{dict.places[CATALOG[slug].place].name}</p>
                <RateList slug={slug} dict={dict} locale={locale} />
                <Link href={href} className="boton boton-linea mt-8">{t.h1}</Link>
              </div>
            </article>
          );
        })}
      </div>
      <PlannerSection locale={locale} dict={dict} initial="windsurf" />
      <section className="marco grid gap-8 py-20 lg:grid-cols-[1fr_1.7fr] lg:gap-16 lg:py-28">
        <h2 className="t-2 titular">{dict.home.faqTitle}</h2>
        <Faq items={dict.faq} />
      </section>
      <JsonLd data={breadcrumbSchema(locale, [{ name: dict.common.home, path: "" }, { name: dict.nav.escuela, path: "/escuela" }])} />
    </>
  );
}
