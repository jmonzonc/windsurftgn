import Link from "next/link";
import { ViewTransition } from "react";
import type { Dictionary } from "@/lib/dictionary";
import type { Locale } from "@/lib/i18n";
import { ACTIVITIES, CATALOG, COURSES, itemPath, type Slug } from "@/lib/catalog";
import { postsFor } from "@/lib/posts";
import { breadcrumbSchema, itemSchema } from "@/lib/schema";
import { SITE } from "@/lib/site";
import { PostRow } from "@/components/blog/PostRow";
import { Ribbon } from "@/components/motion/Ribbon";
import { Rise } from "@/components/motion/Rise";
import { PlannerSection } from "@/components/planner/PlannerSection";
import { Depth } from "@/components/ui/Depth";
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
      <section data-barra="negra-lg" data-tilt="0" className="tela hondo sobre-claro relative grid overflow-hidden bg-carpa lg:h-svh lg:min-h-[min(100svh,560px)] lg:max-h-[1000px] lg:grid-cols-[1fr_1.15fr]">
        <div className="relative z-20 flex flex-col justify-center px-5 pb-12 pt-8 sm:px-8 lg:pb-8 lg:pl-[max(3.5rem,calc((100vw-1560px)/2+3.5rem))] lg:pr-0 lg:pt-[calc(var(--cabecera)+8px)]">
          <nav aria-label="Breadcrumb" className="mb-4 text-[0.95rem] lg:mb-[calc(var(--u)*1.4)]">
            <ol className="flex flex-wrap items-center gap-x-2">
              <li><Link href={`/${locale}`} className="inline-block py-2 underline-offset-4 hover:underline">{dict.common.home}</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link href={`/${locale}/${item.kind}`} className="inline-block py-2 underline-offset-4 hover:underline">{section}</Link></li>
            </ol>
          </nav>
          <h1 className="t-1 lg:text-[calc(var(--u)*5.6)]!"><Rise text={t.h1} /></h1>
          <p className="entrada luego mt-4 max-w-[36ch]">{t.short}</p>
          <div className="luego mt-5"><RateList slug={slug} dict={dict} locale={locale} /></div>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={`${SITE.whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" className="boton boton-negre"><WhatsAppIcon />{dict.common.bookWhatsapp}</a>
            <a href="#reserva" className="boton boton-linea">{dict.home.ctaPlan}</a>
          </div>
        </div>
        <ViewTransition name={`foto-${slug}`} share="foto" default="none">
          <div data-agua className="relative z-10 order-first min-h-[62svh] lg:order-none lg:min-h-0">
            <Depth photo={item.photo} alt={t.alt} priority frame="corte-izq" spill={slug === "banana-boat" ? "corte-izq" : slug === "wing-foil" ? "lg:[clip-path:polygon(8.5%_0,100%_0,100%_100%,-8.5%_100%)]" : ""} sizes="(min-width: 1024px) max(56vw, 150vh), 180vw" />
          </div>
        </ViewTransition>
      </section>

      <section className="aire">
        <div className="marco grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-20">
          <div className="max-w-[62ch] space-y-6 text-[1.15rem] leading-relaxed">
            {t.body.map((p, i) => <p key={p} data-m={i ? undefined : "palabras"} className={i ? "" : "t-3 font-bold leading-[1.22] tracking-tight"}>{p}</p>)}
            <ul data-m="sube" className="space-y-4 pt-4 text-[1.1rem] font-medium">
              {t.tips.map((x) => (
                <li key={x} className="flex gap-4">
                  <svg viewBox="0 0 24 12" className="mt-2 h-3 w-6 shrink-0 text-negre" aria-hidden="true"><path d="M1 4c5 6 9 6 13 2s6-3 9 0" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg>
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <dl data-m="sube" className="self-start rounded-[32px] bg-arena p-6 sm:p-8 lg:sticky lg:top-28">
            {[
              [f.where, dict.places[item.place].name],
              ...(item.max ? [[f.capacity, `${item.max}`]] : []),
              [f.level, item.experienced ? f.levelKnow : f.levelAll],
              [f.schedule, `${dict.schedule.week}\n${dict.schedule.weekend}\n${dict.schedule.winter}`],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[110px_1fr] gap-4 border-b-2 border-negre/10 py-4 last:border-0">
                <dt className="text-grafit">{k}</dt>
                <dd className="whitespace-pre-line font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {slug === "wing-foil" && (
        <section className="marco aire">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-20">
            <div data-m="foto" className="relative aspect-[3/4] overflow-hidden rounded-[32px] bg-negre max-lg:order-last lg:aspect-auto lg:h-[min(82svh,860px)]">
              <Photo photo={{ src: "/images/wing-foil-2.jpg", w: 1200, h: 1600, focus: "50% 45%" }} alt="" sizes="(min-width: 1024px) 48vw, 100vw" />
            </div>
            <div>
              <h2 data-m="titulo" className="t-2 mb-8 lg:mb-10">{dict.phases.title}</h2>
              <ol data-m="sube">
                {dict.phases.items.map((p, i) => (
                  <li key={p.title} className="grid grid-cols-[auto_1fr] gap-x-6 border-t-2 border-negre py-5 sm:gap-x-9">
                    <span className="w-[1ch] inclina text-6xl font-black leading-none tabular-nums tracking-tight text-negre">{i + 1}</span>
                    <div>
                      <h3 className="t-3">{p.title}</h3>
                      <p className="mt-2 max-w-[40ch] text-grafit">{p.text}</p>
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
        <section className="marco aire">
          <h2 data-m="titulo" className="t-1 max-w-[12ch]">{dict.gear.title}</h2>
          <p className="entrada mb-8 mt-5 max-w-[52ch] text-grafit">{dict.gear.text}</p>
          <GearViewer t={dict.gear} />
        </section>
      )}

      {item.extra && slug !== "wing-foil" && (
        <div className={`marco grid gap-5 ${item.extra.length > 1 ? "md:grid-cols-2" : ""} ${slug.includes("windsurf") ? "pb-20 lg:pb-28" : "py-16 lg:py-24"}`}>
          {item.extra.map((p) => (
            <div key={p.src} data-agua data-m="foto" className={`relative overflow-hidden rounded-[32px] bg-negre ${item.extra!.length > 1 ? "aspect-[4/3] lg:aspect-auto lg:h-[min(64svh,620px)]" : "aspect-[4/3] md:aspect-auto md:h-[min(76svh,760px)]"}`}>
              <Photo photo={p} alt="" sizes={item.extra!.length > 1 ? "(min-width: 768px) 48vw, 100vw" : "100vw"} />
            </div>
          ))}
        </div>
      )}

      <Ribbon items={[t.name]} className="sobre-oscuro bg-negre py-6 text-carpa lg:py-10" textClass="t-1" />
      <PlannerSection locale={locale} dict={dict} initial={slug} wave={false} />

      <section className="marco aire">
        <h2 data-m="titulo" className="t-1 mb-8 lg:mb-[calc(var(--u)*4)]">{f.where}</h2>
        <Places dict={dict} keys={item.place === "ambas" ? ["playa", "puerto"] : [item.place]} />
      </section>

      <PostRow slugs={postsFor(slug)} title={dict.blog.more} locale={locale} dict={dict} />

      <section className="marco pb-20 lg:pb-28">
        <h2 data-m="titulo" className="t-1 mb-8 lg:mb-[calc(var(--u)*4)]">{dict.common.others}</h2>
        <div data-m="sube" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((s, i) => <ItemCard key={s} slug={s} locale={locale} dict={dict} className={`aspect-[4/5] lg:aspect-auto lg:h-[min(66svh,620px)] ${i === 2 ? "sm:max-lg:col-span-2 sm:max-lg:aspect-[4/3]" : ""}`} sizes="(min-width: 1024px) max(48vw, 100vh), 150vw" />)}
        </div>
      </section>

      <JsonLd data={itemSchema(slug, locale, dict)} />
      <JsonLd data={breadcrumbSchema(locale, [{ name: dict.common.home, path: "" }, { name: section, path: `/${item.kind}` }, { name: t.name, path: itemPath(slug) }])} />
    </>
  );
}
