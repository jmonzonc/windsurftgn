import Link from "next/link";
import type { Dictionary } from "@/lib/dictionary";
import { BRAND } from "@/lib/brand";
import { ACTIVITIES, COURSES, itemPath } from "@/lib/catalog";
import { localeNames, locales, type Locale } from "@/lib/i18n";
import { CLIPS } from "@/lib/media";
import { PLACES, SITE } from "@/lib/site";
import { Clip } from "@/components/motion/Clip";
import { MotionToggle } from "@/components/motion/MotionToggle";
import { Icon, WhatsAppIcon } from "@/components/ui/Icon";
import { Wave } from "@/components/ui/Wave";

export function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const p = `/${locale}`;
  const link = "inline-block py-1.5 text-white/85 no-underline transition-colors hover:text-carpa";
  return (
    <footer className="sobre-oscuro relative z-10 bg-negre text-white">
      <Wave flip className="text-negre" />
      <div data-m="abre" data-agua className="relative isolate overflow-hidden">
        <div data-fondo className="absolute inset-0 -z-10">
          <Clip {...CLIPS.ola} />
          <div className="absolute inset-0 bg-linear-to-r from-negre/75 via-negre/25 to-transparent" />
        </div>
        <div className="marco flex min-h-[80svh] flex-col items-start justify-end gap-8 py-16">
          <p data-m="titulo" className="t-0 inclina text-balance text-carpa lg:max-w-[13ch]">{dict.home.slogan}</p>
          <div className="flex flex-wrap gap-3">
            <a href={SITE.whatsapp} target="_blank" rel="noreferrer" className="boton boton-carpa"><WhatsAppIcon />{dict.common.bookWhatsapp}</a>
            <a href={SITE.phoneHref} className="boton boton-linea tabular-nums"><Icon name="phone" />{SITE.phone}</a>
          </div>
        </div>
      </div>

      <div className="pb-28 pt-16 sm:pb-10 lg:pt-16">
        <div data-m="sube" className="marco grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.5fr]">
          <div>
            <p className="t-3 max-w-[12ch] font-extrabold leading-none">{dict.footer.since}</p>
            <p className="mt-6 flex flex-col items-start">
              <a href={SITE.phoneHref} className={`${link} text-2xl font-bold tabular-nums text-white`}>{SITE.phone}</a>
              <a href={`mailto:${SITE.email}`} className={link}>{SITE.email}</a>
              <a href={SITE.instagram} target="_blank" rel="noreferrer" className={link}>Instagram</a>
              <a href={SITE.facebook} target="_blank" rel="noreferrer" className={link}>Facebook</a>
            </p>
          </div>
          <nav aria-label={dict.nav.escuela}>
            <h2 className="text-lg font-bold text-carpa">{dict.nav.escuela}</h2>
            <ul className="mt-3">
              {COURSES.map((s) => <li key={s}><Link href={p + itemPath(s)} className={link}>{dict.items[s].name}</Link></li>)}
              <li><Link href={`${p}/grupos`} className={link}>{dict.nav.grupos}</Link></li>
              <li><Link href={`${p}/viento`} className={link}>{dict.nav.viento}</Link></li>
              <li><Link href={`${p}/blog`} className={link}>{dict.nav.blog}</Link></li>
              <li><Link href={`${p}/contacto`} className={link}>{dict.nav.contacto}</Link></li>
            </ul>
          </nav>
          <nav aria-label={dict.nav.actividades}>
            <h2 className="text-lg font-bold text-carpa">{dict.nav.actividades}</h2>
            <ul className="mt-3">
              {ACTIVITIES.map((s) => <li key={s}><Link href={p + itemPath(s)} className={link}>{dict.items[s].name}</Link></li>)}
            </ul>
          </nav>
          <div className="space-y-6">
            {(["playa", "puerto"] as const).map((k) => (
              <div key={k}>
                <h2 className="text-lg font-bold text-carpa">{dict.places[k].name}</h2>
                <address className="mt-1 not-italic text-white/85">{dict.places[k].address}</address>
                <a href={PLACES[k].maps} target="_blank" rel="noreferrer" className="enlace mt-2 inline-block text-white!">{dict.common.openMaps}</a>
              </div>
            ))}
            <div>
              <h2 className="text-lg font-bold text-carpa">{dict.schedule.title}</h2>
              <p className="mt-1 text-white/85">{dict.schedule.week}<br />{dict.schedule.weekend}<br />{dict.schedule.winter}</p>
            </div>
          </div>
        </div>
        <div data-m="sube" className="marco mt-14 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={BRAND.logo} alt={SITE.name} width={906} height={120} loading="lazy" className="h-auto w-full" />
        </div>
        <div className="marco mt-10">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.95rem]">
            <span>© {SITE.name}</span>
            <Link href={`${p}/aviso-legal`} className={link}>{dict.footer.legal}</Link>
            <Link href={`${p}/privacidad`} className={link}>{dict.footer.privacy}</Link>
            <Link href={`${p}/cookies`} className={link}>{dict.footer.cookies}</Link>
            <MotionToggle on={dict.common.motionOn} off={dict.common.motionOff} className={link} />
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
