import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { loadPage } from "@/lib/params";
import { breadcrumbSchema } from "@/lib/schema";
import { Ribbon } from "@/components/motion/Ribbon";
import { PlannerSection } from "@/components/planner/PlannerSection";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHead } from "@/components/ui/PageHead";
import { Photo } from "@/components/ui/Photo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, dict } = await loadPage(params);
  return pageMetadata({ locale, path: "/grupos", title: dict.groups.seoTitle, description: dict.groups.seoDesc });
}

const PHOTOS = {
  colegios: { src: "/images/grupo-playa.jpg", w: 1400, h: 1050, focus: "50% 80%" },
  "team-building": { src: "/images/actividad-big-paddle-surf.jpg", w: 1400, h: 934, focus: "45% 55%" },
  amigos: { src: "/images/actividad-kayak.jpg", w: 1400, h: 933, focus: "45% 58%" },
  despedidas: { src: "/images/actividad-banana.jpg", w: 1400, h: 933, focus: "40% 62%" },
} as const;

export default async function Groups({ params }: Props) {
  const { locale, dict } = await loadPage(params);
  const g = dict.groups;
  return (
    <>
      <PageHead title={g.h1} lead={g.lead} photo={{ src: "/images/banana-playa-larga.jpg", w: 1400, h: 1050, focus: "55% 45%" }}>
        <a href="#reserva" className="boton boton-carpa mt-8">{g.cta}</a>
      </PageHead>
      <Ribbon items={(Object.keys(PHOTOS) as (keyof typeof PHOTOS)[]).map((k) => g.items[k].title)} className="bg-carpa py-4 lg:py-7" />
      <div className="marco grid gap-20 py-20 lg:gap-36 lg:py-36">
        {(Object.keys(PHOTOS) as (keyof typeof PHOTOS)[]).map((k, i) => (
          <section key={k} id={k} className={`grid gap-7 md:items-center md:gap-12 lg:gap-20 ${i % 2 ? "md:grid-cols-[1fr_1.3fr]" : "md:grid-cols-[1.3fr_1fr]"}`}>
            <div data-m="foto" className={`relative aspect-[4/5] overflow-hidden rounded-[32px] bg-negre lg:aspect-[5/4] ${i % 2 ? "md:order-2" : ""}`}>
              <Photo photo={PHOTOS[k]} alt="" sizes="(min-width: 768px) 56vw, 100vw" />
            </div>
            <div data-m="sube">
              <h2 className="t-1">{g.items[k].title}</h2>
              <p className="mt-4 max-w-[46ch] text-lg text-grafit">{g.items[k].text}</p>
              <p className="mt-4 max-w-[46ch] font-semibold">{g.items[k].fact}</p>
            </div>
          </section>
        ))}
      </div>
      <PlannerSection locale={locale} dict={dict} initial="grupo" />
      <JsonLd data={breadcrumbSchema(locale, [{ name: dict.common.home, path: "" }, { name: dict.nav.grupos, path: "/grupos" }])} />
    </>
  );
}
