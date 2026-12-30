import type { Metadata } from "next";
import Link from "next/link";
import { ACTIVITIES, COURSES } from "@/lib/catalog";
import { FILM } from "@/lib/media";
import { pageMetadata } from "@/lib/metadata";
import { loadPage } from "@/lib/params";
import { POST_SLUGS } from "@/lib/posts";
import { faqSchema } from "@/lib/schema";
import { PLACES } from "@/lib/site";
import { getMeasured } from "@/lib/measured";
import { MEASURED_HOURS } from "@/lib/wind-band";
import { getForecast } from "@/lib/wind";
import { PostRow } from "@/components/blog/PostRow";
import { ActivityTrack } from "@/components/home/ActivityTrack";
import { Courses } from "@/components/home/Courses";
import { HeroFilm } from "@/components/home/HeroFilm";
import { Ribbon } from "@/components/motion/Ribbon";
import { PlannerSection } from "@/components/planner/PlannerSection";
import { Clamp } from "@/components/ui/Clamp";
import { Faq } from "@/components/ui/Faq";
import { JsonLd } from "@/components/ui/JsonLd";
import { Photo } from "@/components/ui/Photo";
import { Places } from "@/components/ui/Places";
import { Wave } from "@/components/ui/Wave";
import { HeroWind } from "@/components/wind/HeroWind";
import { measuredHour } from "@/components/wind/MeasuredWind";
import { WindLab } from "@/components/wind/WindLab";

type Props = { params: Promise<{ locale: string }> };

export const revalidate = 1800;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, dict } = await loadPage(params);
  return pageMetadata({ locale, path: "", title: dict.home.seoTitle, description: dict.home.seoDesc });
}

export default async function Home({ params }: Props) {
  const { locale, dict } = await loadPage(params);
  const h = dict.home;
  const [forecast, measured] = await Promise.all([getForecast("playa", 36), getMeasured(MEASURED_HOURS.hero)]);
  const [quote, ...others] = [...dict.reviews.items].sort((a, b) => a.text.length - b.text.length);

  return (
    <>
      <HeroFilm
        locale={locale}
        slogan={h.slogan}
        title={h.h1}
        lead={h.lead}
        alt={h.filmAlt}
        ctaPlan={h.ctaPlan}
        ctaActivities={h.ctaActivities}
        names={Object.fromEntries(FILM.map((f) => [f.slug, dict.items[f.slug].name]))}
        wind={<HeroWind measured={measured} measuredLabel={measured ? `${dict.wind.measured.replace("{time}", measuredHour(measured.time, locale))} (AEMET)` : ""} forecast={forecast} t={dict.wind} href={`/${locale}/viento`} />}
        labels={{ pause: dict.wind.pause, play: dict.wind.play, motionOn: dict.common.motionOn, motionOff: dict.common.motionOff }}
      />

      <Ribbon items={[...COURSES, ...ACTIVITIES].map((s) => dict.items[s].name)} className="relative z-10 -mt-px bg-carpa pb-6 pt-2 lg:pb-10" />

      <section aria-labelledby="t-escuela" className="sobre-oscuro bg-negre text-white">
        <div className="marco grid gap-10 py-24 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-20 lg:py-40">
          <h2 id="t-escuela" data-m="titulo" className="t-1 max-w-[11ch] text-carpa">{h.schoolTitle}</h2>
          <div>
            <p data-m="palabras" className="t-3 font-semibold leading-[1.25] tracking-tight">{h.schoolText}</p>
            <p className="mt-8"><Link href={`/${locale}/escuela`} className="enlace text-lg">{dict.common.seeSchool}</Link></p>
          </div>
        </div>
      </section>
      <Courses locale={locale} dict={dict} />

      <ActivityTrack locale={locale} dict={dict} />

      <div className="relative z-10">
        <Wave className="text-negre" />
        <WindLab t={dict.wind} title={h.windTitle} more={h.windLink} href={`/${locale}/viento`} forecast={forecast} />
      </div>

      <section aria-labelledby="t-grupos" className="bg-negre">
        <div data-m="abre" data-agua className="sobre-oscuro relative isolate flex min-h-[78svh] flex-col justify-end overflow-hidden bg-negre lg:min-h-svh text-white">
          <div data-fondo className="absolute inset-0 -z-10">
            <Photo photo={{ src: "/images/grupo-playa.jpg", w: 1400, h: 1050, focus: "50% 76%" }} alt={dict.groups.photoAlt} sizes="100vw" />
            <div className="absolute inset-0 bg-linear-to-t from-negre/90 via-negre/30 via-60% to-negre/20" />
          </div>
          <div className="marco grid gap-8 py-16 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-20 lg:py-16">
            <h2 id="t-grupos" data-m="titulo" className="t-1 max-w-[11ch] text-carpa">{h.groupsTitle}</h2>
            <div>
              <p className="entrada max-w-[42ch]">{h.groupsText}</p>
              <Link href={`/${locale}/grupos`} className="boton boton-carpa mt-8">{h.groupsCta}</Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="t-opiniones" className="tela sobre-claro relative z-10 bg-carpa aire">
        <Wave flip className="text-carpa" />
        <div className="marco">
          <h2 id="t-opiniones" data-m="titulo" className="t-3 font-extrabold">{h.reviewsTitle}</h2>
          <figure className="mt-10 lg:mt-14">
            <blockquote data-m="palabras" className="t-2 font-extrabold leading-[1.04]! tracking-[-0.04em]">{quote.text}</blockquote>
            <figcaption className="mt-8 text-xl font-bold">{quote.name}</figcaption>
          </figure>
          <div data-m="sube" className="mt-14 grid gap-10 border-t-2 border-negre pt-10 md:grid-cols-3 lg:mt-[calc(var(--u)*6)] lg:gap-14">
            {others.map((r) => (
              <figure key={r.name}>
                <blockquote className="text-lg leading-relaxed"><Clamp text={r.text} more={dict.reviews.more} less={dict.reviews.less} /></blockquote>
                <figcaption className="mt-4 font-bold">{r.name}</figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-3">
            <a href={PLACES.playa.maps} target="_blank" rel="noreferrer" className="enlace">{h.reviewsLink}</a>
            {dict.reviews.translated && <span>{dict.reviews.translated}</span>}
          </p>
        </div>
      </section>

      <section aria-labelledby="t-sitios" className="marco aire">
        <h2 id="t-sitios" data-m="titulo" className="t-2 mb-8 lg:mb-[calc(var(--u)*3)]">{h.placesTitle}</h2>
        <Places dict={dict} />
      </section>

      <PlannerSection locale={locale} dict={dict} />

      <PostRow slugs={POST_SLUGS} title={dict.blog.home} locale={locale} dict={dict} />

      <section aria-labelledby="t-faq" className="marco grid gap-10 pb-24 lg:grid-cols-[1fr_1.7fr] lg:gap-16 lg:pb-40">
        <h2 id="t-faq" data-m="titulo" className="t-2 self-start lg:sticky lg:top-28">{h.faqTitle}</h2>
        <Faq items={dict.faq} />
      </section>
      <JsonLd data={faqSchema(dict, locale)} />
    </>
  );
}
