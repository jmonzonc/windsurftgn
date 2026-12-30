import type { Metadata } from "next";
import { COURSES } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { loadPage } from "@/lib/params";
import { breadcrumbSchema } from "@/lib/schema";
import { Courses } from "@/components/home/Courses";
import { Ribbon } from "@/components/motion/Ribbon";
import { PlannerSection } from "@/components/planner/PlannerSection";
import { Faq } from "@/components/ui/Faq";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHead } from "@/components/ui/PageHead";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, dict } = await loadPage(params);
  return pageMetadata({ locale, path: "/escuela", title: dict.school.seoTitle, description: dict.school.seoDesc });
}

export default async function School({ params }: Props) {
  const { locale, dict } = await loadPage(params);
  return (
    <>
      <PageHead title={dict.school.h1} lead={dict.school.lead} photo={{ src: "/images/windsurf-salto.jpg", w: 1400, h: 933, focus: "50% 42%" }} />
      <Ribbon items={COURSES.map((s) => dict.items[s].name)} className="bg-carpa py-4 lg:py-7" />
      <Courses locale={locale} dict={dict} full />
      <PlannerSection locale={locale} dict={dict} initial="windsurf" />
      <section className="marco grid gap-8 aire lg:grid-cols-[1fr_1.7fr] lg:gap-16">
        <h2 data-m="titulo" className="t-2 self-start lg:sticky lg:top-28">{dict.home.faqTitle}</h2>
        <Faq items={dict.faq} />
      </section>
      <JsonLd data={breadcrumbSchema(locale, [{ name: dict.common.home, path: "" }, { name: dict.nav.escuela, path: "/escuela" }])} />
    </>
  );
}
