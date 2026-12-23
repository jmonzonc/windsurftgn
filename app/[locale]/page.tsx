import type { Metadata } from "next";
import Link from "next/link";
import type { CourseSlug } from "@/lib/catalog";
import { ACTIVITIES, COURSES } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { loadPage } from "@/lib/params";
import { faqSchema } from "@/lib/schema";
import { PLACES } from "@/lib/site";
import { getForecast } from "@/lib/wind";
import { Courses } from "@/components/home/Courses";
import { HeroSea } from "@/components/home/HeroSea";
import { PlannerSection } from "@/components/planner/PlannerSection";
import { Clamp } from "@/components/ui/Clamp";
import { Faq } from "@/components/ui/Faq";
import { ItemCard } from "@/components/ui/ItemCard";
import { JsonLd } from "@/components/ui/JsonLd";
import { Photo } from "@/components/ui/Photo";
import { Places } from "@/components/ui/Places";
import { Wave } from "@/components/ui/Wave";

type Props = { params: Promise<{ locale: string }> };

export const revalidate = 1800;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, dict } = await loadPage(params);
  return pageMetadata({ locale, path: "", title: dict.home.seoTitle, description: dict.home.seoDesc });
}

const MOSAIC = [
  "col-span-2 lg:col-span-7 lg:row-span-2 aspect-[4/5] sm:aspect-[16/10] lg:aspect-auto",
  "lg:col-span-5 aspect-[3/4] sm:aspect-[4/3] lg:aspect-auto",
  "lg:col-span-5 aspect-[3/4] sm:aspect-[4/3] lg:aspect-auto",
  "lg:col-span-4 aspect-[3/4] sm:aspect-[4/3] lg:aspect-auto",
  "lg:col-span-4 aspect-[3/4] sm:aspect-[4/3] lg:aspect-auto",
  "col-span-2 lg:col-span-4 aspect-[4/3] sm:aspect-[16/8] lg:aspect-auto",
];

export default async function Home({ params }: Props) {
  const { locale, dict } = await loadPage(params);
  const h = dict.home;
  const [now] = await getForecast("playa", 1);
  const courses = Object.fromEntries(COURSES.map((s) => [s, { name: dict.items[s].name, short: dict.items[s].short, alt: dict.items[s].alt }])) as Record<CourseSlug, { name: string; short: string; alt: string }>;

  return (
    <>
      <HeroSea t={dict.wind} alt={h.sceneAlt} live={now ? { knots: now.knots, dir: now.dir } : null}>
        <h1 className="t-1 entra max-w-[14ch] origin-left text-[clamp(2.1rem,1.15rem+4.1vw,min(4.9rem,9.6svh))]! lg:max-w-[15ch]">{h.h1}</h1>
        <p className="entrada mt-4 max-w-[36ch] font-medium lg:mt-6">{h.lead}</p>
        <div className="mt-5 flex flex-wrap gap-3 lg:mt-8">
          <a href="#reserva" className="boton boton-carpa">{h.ctaPlan}</a>
          <Link href={`/${locale}/actividades`} className="boton boton-petroli hidden sm:inline-flex">{h.ctaActivities}</Link>
        </div>
      </HeroSea>

      <section aria-labelledby="t-escuela" className="marco py-20 lg:py-32">
        <div className="mb-12 lg:mb-16">
          <h2 id="t-escuela" className="t-2 titular max-w-[18ch]">{h.schoolTitle}</h2>
          <p className="entrada mt-5 max-w-[60ch] text-tinta-2">{h.schoolText}</p>
        </div>
        <Courses locale={locale} common={dict.common} places={dict.places} items={courses} />
        <p className="mt-10"><Link href={`/${locale}/escuela`} className="enlace text-lg">{dict.common.seeSchool}</Link></p>
      </section>

      <section aria-labelledby="t-actividades" className="bg-escuma py-20 lg:py-28">
        <div className="marco">
          <div className="mb-10 grid gap-5 lg:mb-14 lg:grid-cols-[1.2fr_1fr] lg:items-end">
            <h2 id="t-actividades" className="t-2 titular max-w-[16ch]">{h.activitiesTitle}</h2>
            <p className="entrada max-w-[46ch] text-tinta-2">{h.activitiesText}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:auto-rows-[310px] lg:grid-cols-12 lg:gap-5">
            {ACTIVITIES.map((slug, i) => (
              <ItemCard key={slug} slug={slug} locale={locale} dict={dict} big={i === 0} className={MOSAIC[i]} sizes={i === 0 ? "(min-width: 1024px) 58vw, 100vw" : "(min-width: 1024px) 42vw, (min-width: 640px) 50vw, 100vw"} />
            ))}
          </div>
          <p className="mt-10"><Link href={`/${locale}/actividades`} className="enlace text-lg">{dict.common.seeAll}</Link></p>
        </div>
      </section>

      <div className="bg-escuma"><Wave className="text-petroli" /></div>
      <section aria-labelledby="t-grupos" className="sobre-oscuro bg-petroli text-white">
        <div className="marco grid gap-10 pb-20 pt-8 lg:grid-cols-[1fr_1.25fr] lg:items-center lg:gap-16 lg:pb-28">
          <div>
            <h2 id="t-grupos" className="t-2 titular max-w-[14ch]">{h.groupsTitle}</h2>
            <p className="entrada mt-6 max-w-[46ch] text-white/85">{h.groupsText}</p>
            <Link href={`/${locale}/grupos`} className="boton boton-carpa mt-8">{h.groupsCta}</Link>
          </div>
          <div className="deriva relative aspect-[4/3] overflow-hidden rounded-3xl">
            <Photo photo={{ src: "/images/grupo-playa.jpg", w: 1400, h: 1050, focus: "50% 80%" }} alt={dict.groups.photoAlt} sizes="(min-width: 1024px) 55vw, 100vw" />
          </div>
        </div>
      </section>

      <section aria-labelledby="t-opiniones" className="bg-carpa py-20 lg:py-28">
        <div className="marco">
          <h2 id="t-opiniones" className="t-2 titular max-w-[16ch]">{h.reviewsTitle}</h2>
          <div className="mt-10 gap-x-14 md:columns-2 lg:mt-14">
            {dict.reviews.items.map((r) => (
              <figure key={r.name} className="mb-10 break-inside-avoid">
                <blockquote className="text-lg leading-relaxed"><Clamp text={r.text} more={dict.reviews.more} less={dict.reviews.less} /></blockquote>
                <figcaption className="mt-3 font-bold">{r.name}</figcaption>
              </figure>
            ))}
          </div>
          <p className="flex flex-wrap items-center gap-x-8 gap-y-3">
            <a href={PLACES.playa.maps} target="_blank" rel="noreferrer" className="enlace text-petroli!">{h.reviewsLink}</a>
            {dict.reviews.translated && <span>{dict.reviews.translated}</span>}
          </p>
        </div>
      </section>

      <section aria-labelledby="t-sitios" className="marco py-20 lg:py-28">
        <h2 id="t-sitios" className="t-2 titular mb-10 max-w-[16ch] lg:mb-14">{h.placesTitle}</h2>
        <Places dict={dict} />
      </section>

      <PlannerSection locale={locale} dict={dict} />

      <section aria-labelledby="t-faq" className="marco grid gap-8 py-20 lg:grid-cols-[1fr_1.7fr] lg:gap-16 lg:py-28">
        <h2 id="t-faq" className="t-2 titular">{h.faqTitle}</h2>
        <Faq items={dict.faq} />
      </section>
      <JsonLd data={faqSchema(dict, locale)} />
    </>
  );
}
