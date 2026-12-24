import type { Metadata } from "next";
import { ACTIVITIES, CATALOG } from "@/lib/catalog";
import { CLIPS } from "@/lib/media";
import { pageMetadata } from "@/lib/metadata";
import { loadPage } from "@/lib/params";
import { breadcrumbSchema } from "@/lib/schema";
import { Ribbon } from "@/components/motion/Ribbon";
import { PlannerSection } from "@/components/planner/PlannerSection";
import { ActivityFilter } from "@/components/ui/ActivityFilter";
import { ItemCard } from "@/components/ui/ItemCard";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHead } from "@/components/ui/PageHead";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, dict } = await loadPage(params);
  return pageMetadata({ locale, path: "/actividades", title: dict.activitiesPage.seoTitle, description: dict.activitiesPage.seoDesc });
}

export default async function Activities({ params }: Props) {
  const { locale, dict } = await loadPage(params);
  const t = dict.activitiesPage;
  return (
    <>
      <PageHead title={t.h1} lead={t.lead} clip={CLIPS.surf} />
      <Ribbon items={ACTIVITIES.map((s) => dict.items[s].name)} className="bg-carpa py-4 lg:py-7" />
      <section className="marco aire">
        <ActivityFilter
          label={t.filterLabel}
          options={[
            { value: "ambas", label: t.filterAll },
            { value: "playa", label: dict.places.playa.name },
            { value: "puerto", label: dict.places.puerto.name },
          ]}
          cards={ACTIVITIES.map((slug) => ({
            key: slug,
            place: CATALOG[slug].place,
            node: <ItemCard slug={slug} locale={locale} dict={dict} heading="h2" className="aspect-[4/5] lg:aspect-auto lg:h-[min(68svh,640px)]" sizes="(min-width: 1024px) max(48vw, 104vh), 150vw" />,
          }))}
        />
      </section>
      <PlannerSection locale={locale} dict={dict} initial="banana-boat" />
      <JsonLd data={breadcrumbSchema(locale, [{ name: dict.common.home, path: "" }, { name: dict.nav.actividades, path: "/actividades" }])} />
    </>
  );
}
