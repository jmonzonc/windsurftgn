import type { Metadata } from "next";
import { CATALOG } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { loadPage } from "@/lib/params";
import { breadcrumbSchema } from "@/lib/schema";
import { Ribbon } from "@/components/motion/Ribbon";
import { PlannerSection } from "@/components/planner/PlannerSection";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHead } from "@/components/ui/PageHead";
import { Panels } from "@/components/ui/Panels";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, dict } = await loadPage(params);
  return pageMetadata({ locale, path: "/grupos", title: dict.groups.seoTitle, description: dict.groups.seoDesc });
}

const PHOTOS = {
  colegios: { src: "/images/grupo-playa.jpg", w: 1400, h: 1050, focus: "50% 80%" },
  "team-building": CATALOG["big-paddle-surf"].photo,
  amigos: CATALOG.kayak.photo,
  despedidas: CATALOG["banana-boat"].photo,
};
const KEYS = Object.keys(PHOTOS) as (keyof typeof PHOTOS)[];

export default async function Groups({ params }: Props) {
  const { locale, dict } = await loadPage(params);
  const g = dict.groups;
  return (
    <>
      <PageHead title={g.h1} lead={g.lead} photo={{ src: "/images/banana-playa-larga.jpg", w: 1400, h: 1050, focus: "55% 45%" }}>
        <a href="#reserva" className="boton boton-carpa mt-8">{g.cta}</a>
      </PageHead>
      <Ribbon items={KEYS.map((k) => g.items[k].title)} className="bg-carpa py-4 lg:py-7" />
      <Panels
        heading="h2"
        cta={() => ({ href: "#reserva", label: g.cta })}
        items={KEYS.map((k) => ({ id: k, title: g.items[k].title, text: g.items[k].text, photo: PHOTOS[k], alt: "", cropped: k === "despedidas" && "corte", body: <p className="font-semibold">{g.items[k].fact}</p> }))}
      />
      <PlannerSection locale={locale} dict={dict} initial="grupo" />
      <JsonLd data={breadcrumbSchema(locale, [{ name: dict.common.home, path: "" }, { name: dict.nav.grupos, path: "/grupos" }])} />
    </>
  );
}
