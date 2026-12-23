import Link from "next/link";
import { ViewTransition } from "react";
import type { Dictionary } from "@/lib/dictionary";
import type { Locale } from "@/lib/i18n";
import { ACTIVITIES, CATALOG, COURSES, itemPath, type Slug } from "@/lib/catalog";
import { breadcrumbSchema, itemSchema } from "@/lib/schema";
import { SITE } from "@/lib/site";
import { PlannerSection } from "@/components/planner/PlannerSection";
import { GearViewer } from "@/components/ui/GearViewer";
import { WhatsAppIcon } from "@/components/ui/Icon";
import { ItemCard } from "@/components/ui/ItemCard";
import { JsonLd } from "@/components/ui/JsonLd";
import { Photo } from "@/components/ui/Photo";
import { Places } from "@/components/ui/Places";
import { RateList } from "@/components/ui/Price";

export function ItemPage({ slug, locale, dict }: { slug: Slug; locale: Locale; dict: Dictionary }) {
  const item = CATALOG[slug];
  const t = dict.items[slug];
  const f = dict.facts;
  const section = dict.nav[item.kind];
  const siblings = (item.kind === "escuela" ? COURSES : ACTIVITIES) as readonly Slug[];
  const others = [...siblings.slice(siblings.indexOf(slug) + 1), ...siblings.slice(0, siblings.indexOf(slug)), ...(item.kind === "escuela" ? (["alquiler-windsurf"] as const) : [])].slice(0, 3);
  const message = `${dict.planner.hello}: ${t.name}.`;

  return (
    <>
      <section className="marco grid gap-10 pb-16 pt-[calc(var(--cabecera)+24px)] lg:grid-cols-[1fr_1.1fr] lg:gap-16 lg:pb-24 lg:pt-[calc(var(--cabecera)+40px)]">
        <div className="flex flex-col lg:py-6">
          <nav aria-label="Breadcrumb" className="mb-6 text-[0.95rem] text-tinta-2 lg:mb-10">
            <ol className="flex flex-wrap items-center gap-x-2">
              <li><Link href={`/${locale}`} className="inline-block py-2 hover:text-petroli">{dict.common.home}</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link href={`/${locale}/${item.kind}`} className="inline-block py-2 hover:text-petroli">{section}</Link></li>
            </ol>
          </nav>
          <h1 className="t-1 entra origin-left text-[clamp(2.2rem,1.3rem+3.6vw,4.4rem)]!">{t.h1}</h1>
          <p className="entrada mt-6 max-w-[44ch] text-tinta-2">{t.short}</p>
          <div className="mt-8"><RateList slug={slug} dict={dict} locale={locale} /></div>
          <div className="mt-8 flex flex-wrap gap-3 lg:mt-auto lg:pt-10">
            <a href={`${SITE.whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" className="boton boton-carpa"><WhatsAppIcon />{dict.common.bookWhatsapp}</a>
            <a href="#reserva" className="boton boton-linea">{dict.home.ctaPlan}</a>
          </div>
        </div>
        <ViewTransition name={`foto-${slug}`} share="foto" default="none">
          <div className="relative order-first aspect-[4/3] overflow-hidden rounded-3xl bg-petroli sm:aspect-[16/10] lg:order-none lg:aspect-auto lg:min-h-[min(72vh,720px)]">
            <Photo photo={item.photo} alt={t.alt} priority sizes="(min-width: 1024px) 52vw, 100vw" />
          </div>
        </ViewTransition>
      </section>

      <section className="bg-escuma py-16 lg:py-24">
        <div className="marco grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-20">
          <div className="max-w-[62ch] space-y-5 text-[1.15rem] leading-relaxed">
            {t.body.map((p) => <p key={p}>{p}</p>)}
            <ul className="space-y-3 pt-4 text-[1.05rem]">
              {t.tips.map((x) => (
                <li key={x} className="flex gap-4">
                  <svg viewBox="0 0 24 12" className="mt-2 h-3 w-6 shrink-0 text-llarga" aria-hidden="true"><path d="M1 4c5 6 9 6 13 2s6-3 9 0" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg>
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <dl className="self-start border-t border-petroli/20">
            {[
              [f.where, dict.places[item.place].name],
              ...(item.max ? [[f.capacity, `${item.max}`]] : []),
              [f.level, item.experienced ? f.levelKnow : f.levelAll],
              [f.schedule, `${dict.schedule.week}. ${dict.schedule.weekend}. ${dict.schedule.winter}`],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[110px_1fr] gap-4 border-b border-petroli/20 py-4">
                <dt className="text-tinta-2">{k}</dt>
                <dd className="font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {slug === "wing-foil" && (
        <section className="marco py-20 lg:py-28">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-20">
            <div className="deriva relative aspect-[3/4] overflow-hidden rounded-3xl max-lg:order-last lg:max-h-[760px]">
              <Photo photo={{ src: "/images/wing-foil-2.jpg", w: 1200, h: 1600, focus: "50% 45%" }} alt="" sizes="(min-width: 1024px) 44vw, 100vw" />
            </div>
            <div>
              <h2 className="t-2 titular mb-8 lg:mb-10">{dict.phases.title}</h2>
              <ol>
                {dict.phases.items.map((p, i) => (
                  <li key={p.title} className="grid grid-cols-[auto_1fr] gap-x-6 border-t border-petroli/20 py-7 sm:gap-x-9">
                    <span className="w-[1ch] text-6xl font-extrabold leading-none tabular-nums tracking-tight text-llarga">{i + 1}</span>
                    <div>
                      <h3 className="t-3">{p.title}</h3>
                      <p className="mt-2 max-w-[40ch] text-tinta-2">{p.text}</p>
                      <p className="mt-2 font-semibold">{p.place}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      )}

      {(slug === "windsurf" || slug === "alquiler-windsurf") && (
        <section className="marco py-20 lg:py-28">
          <h2 className="t-2 titular max-w-[16ch]">{dict.gear.title}</h2>
          <p className="entrada mb-8 mt-5 max-w-[52ch] text-tinta-2">{dict.gear.text}</p>
          <GearViewer t={dict.gear} />
        </section>
      )}

      {item.extra && slug !== "wing-foil" && (
        <div className={`marco grid gap-5 ${item.extra.length > 1 ? "md:grid-cols-2" : ""} ${slug.includes("windsurf") ? "pb-20 lg:pb-28" : "py-16 lg:py-24"}`}>
          {item.extra.map((p) => (
            <div key={p.src} className={`deriva relative overflow-hidden rounded-2xl ${item.extra!.length > 1 ? "aspect-[4/3]" : "aspect-[4/3] md:aspect-[21/9]"}`}>
              <Photo photo={p} alt="" sizes={item.extra!.length > 1 ? "(min-width: 768px) 48vw, 100vw" : "100vw"} />
            </div>
          ))}
        </div>
      )}

      <PlannerSection locale={locale} dict={dict} initial={slug} />

      <section className="marco py-20 lg:py-28">
        <h2 className="t-2 titular mb-10">{f.where}</h2>
        <Places dict={dict} keys={item.place === "ambas" ? ["playa", "puerto"] : [item.place]} />
      </section>

      <section className="marco pb-20 lg:pb-28">
        <h2 className="t-2 titular mb-10">{dict.common.others}</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((s, i) => <ItemCard key={s} slug={s} locale={locale} dict={dict} className={`aspect-[4/3] lg:aspect-[4/5] ${i === 2 ? "sm:col-span-2 lg:col-span-1" : ""}`} sizes="(min-width: 1024px) 32vw, (min-width: 640px) 50vw, 100vw" />)}
        </div>
      </section>

      <JsonLd data={itemSchema(slug, locale, dict)} />
      <JsonLd data={breadcrumbSchema(locale, [{ name: dict.common.home, path: "" }, { name: section, path: `/${item.kind}` }, { name: t.name, path: itemPath(slug) }])} />
    </>
  );
}
