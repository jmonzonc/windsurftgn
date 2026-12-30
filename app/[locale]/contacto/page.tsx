import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { loadPage } from "@/lib/params";
import { breadcrumbSchema } from "@/lib/schema";
import { SITE } from "@/lib/site";
import { PlannerSection } from "@/components/planner/PlannerSection";
import { Icon, WhatsAppIcon } from "@/components/ui/Icon";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHead } from "@/components/ui/PageHead";
import { Places } from "@/components/ui/Places";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, dict } = await loadPage(params);
  return pageMetadata({ locale, path: "/contacto", title: dict.contact.seoTitle, description: dict.contact.seoDesc });
}

export default async function Contact({ params }: Props) {
  const { locale, dict } = await loadPage(params);
  const c = dict.contact;
  return (
    <>
      <PageHead title={c.h1} lead={c.lead} photo={{ src: "/images/base-playa-larga.jpg", w: 1400, h: 933, focus: "50% 60%" }}>
        <div className="mt-8 grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div className="flex flex-wrap gap-3">
            <a href={SITE.whatsapp} target="_blank" rel="noreferrer" className="boton boton-carpa"><WhatsAppIcon />WhatsApp</a>
            <a href={SITE.phoneHref} className="boton boton-linea tabular-nums"><Icon name="phone" />{SITE.phone}</a>
            <a href={`mailto:${SITE.email}`} className="boton boton-linea"><Icon name="mail" />{SITE.email}</a>
          </div>
          <div>
            <h2 className="text-lg font-bold">{dict.schedule.title}</h2>
            <p className="mt-1 text-white/90">{dict.schedule.week}<br />{dict.schedule.weekend}<br />{dict.schedule.winter}</p>
          </div>
        </div>
      </PageHead>
      <PlannerSection locale={locale} dict={dict} />
      <section className="marco aire">
        <h2 data-m="titulo" className="t-1 mb-8 lg:mb-[calc(var(--u)*4)]">{c.arriveTitle}</h2>
        <Places dict={dict} />
        <p className="mt-12 max-w-[60ch]">
          {c.parking}{" "}
          <a href={SITE.parking} target="_blank" rel="noreferrer" className="enlace">{c.parkingLink}</a>
        </p>
      </section>
      <JsonLd data={breadcrumbSchema(locale, [{ name: dict.common.home, path: "" }, { name: dict.nav.contacto, path: "/contacto" }])} />
    </>
  );
}
