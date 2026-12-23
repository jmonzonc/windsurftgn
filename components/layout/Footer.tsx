import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/lib/dictionary";
import { ACTIVITIES, COURSES, itemPath } from "@/lib/catalog";
import { localeNames, locales, type Locale } from "@/lib/i18n";
import { PLACES, SITE } from "@/lib/site";
import { Wave } from "@/components/ui/Wave";

export function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const p = `/${locale}`;
  const link = "inline-block py-1.5 text-white/85 no-underline transition-colors hover:text-carpa";
  return (
    <footer className="sobre-oscuro text-white">
      <Wave className="text-petroli" />
      <div className="bg-petroli pb-28 pt-10 sm:pb-12">
        <div className="marco grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.5fr]">
          <div>
            <Image src="/marca/logo-horizontal-negativo.svg" alt={SITE.name} width={272} height={36} unoptimized className="h-9 w-auto" />
            <p className="mt-5 text-white/85">{dict.footer.since}</p>
            <p className="mt-5 flex flex-col items-start">
              <a href={SITE.phoneHref} className={`${link} text-2xl font-bold tabular-nums text-white`}>{SITE.phone}</a>
              <a href={`mailto:${SITE.email}`} className={link}>{SITE.email}</a>
              <a href={SITE.instagram} target="_blank" rel="noreferrer" className={link}>Instagram</a>
              <a href={SITE.facebook} target="_blank" rel="noreferrer" className={link}>Facebook</a>
            </p>
          </div>
          <nav aria-label={dict.nav.escuela}>
            <h2 className="text-lg font-bold">{dict.nav.escuela}</h2>
            <ul className="mt-3">
              {COURSES.map((s) => <li key={s}><Link href={p + itemPath(s)} className={link}>{dict.items[s].name}</Link></li>)}
              <li><Link href={`${p}/grupos`} className={link}>{dict.nav.grupos}</Link></li>
              <li><Link href={`${p}/viento`} className={link}>{dict.nav.viento}</Link></li>
              <li><Link href={`${p}/contacto`} className={link}>{dict.nav.contacto}</Link></li>
            </ul>
          </nav>
          <nav aria-label={dict.nav.actividades}>
            <h2 className="text-lg font-bold">{dict.nav.actividades}</h2>
            <ul className="mt-3">
              {ACTIVITIES.map((s) => <li key={s}><Link href={p + itemPath(s)} className={link}>{dict.items[s].name}</Link></li>)}
            </ul>
          </nav>
          <div className="space-y-6">
            {(["playa", "puerto"] as const).map((k) => (
              <div key={k}>
                <h2 className="text-lg font-bold">{dict.places[k].name}</h2>
                <address className="mt-1 not-italic text-white/85">{dict.places[k].address}</address>
                <a href={PLACES[k].maps} target="_blank" rel="noreferrer" className="enlace mt-2 inline-block">{dict.common.openMaps}</a>
              </div>
            ))}
            <div>
              <h2 className="text-lg font-bold">{dict.schedule.title}</h2>
              <p className="mt-1 text-white/85">{dict.schedule.week}<br />{dict.schedule.weekend}<br />{dict.schedule.winter}</p>
            </div>
          </div>
        </div>
        <div className="marco mt-12">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/20 pt-6 text-[0.95rem]">
            <span>© {SITE.name}</span>
            <Link href={`${p}/aviso-legal`} className={link}>{dict.footer.legal}</Link>
            <Link href={`${p}/privacidad`} className={link}>{dict.footer.privacy}</Link>
            <Link href={`${p}/cookies`} className={link}>{dict.footer.cookies}</Link>
            <span className="lg:ml-auto">
              {dict.footer.design}: <a href="https://www.undalab.es" target="_blank" rel="noopener" className={`${link} font-semibold`}>undalab</a>
            </span>
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-5 text-[0.95rem]" aria-label={dict.common.language}>
            {locales.map((l) => <li key={l}><Link href={`/${l}`} hrefLang={l} lang={l} prefetch={false} className={link}>{localeNames[l]}</Link></li>)}
          </ul>
        </div>
      </div>
    </footer>
  );
}
