"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { Dictionary } from "@/lib/dictionary";
import { BRAND } from "@/lib/brand";
import { ACTIVITIES, CATALOG, COURSES, itemPath, type Slug } from "@/lib/catalog";
import { localeNames, locales, type Locale } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { Icon, WhatsAppIcon } from "@/components/ui/Icon";
import { PriceTag } from "@/components/ui/Price";
import { LanguageSwitch, useLocalePath } from "./LanguageSwitch";

type Props = {
  locale: Locale;
  nav: Dictionary["nav"];
  common: Dictionary["common"];
  names: Record<Slug, string>;
};

const PANELS = { escuela: COURSES, actividades: ACTIVITIES } as const;
type PanelKey = keyof typeof PANELS;

export function Header({ locale, nav, common, names }: Props) {
  const pathname = usePathname() ?? "";
  const [solid, setSolid] = useState(false);
  const [away, setAway] = useState(false);
  const [panel, setPanel] = useState<PanelKey | null>(null);
  const [preview, setPreview] = useState<Slug>("windsurf");
  const [menu, setMenu] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const burger = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const to = useLocalePath(locale);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 24);
      if (Math.abs(y - last) < 6) return;
      setAway(y > last && y > 320);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setPanel(null);
    setMenu(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPanel(null);
        if (menu) {
          setMenu(false);
          burger.current?.focus();
        }
      }
      if (e.key === "Tab" && menu && sheet.current) {
        const f = [burger.current!, ...sheet.current.querySelectorAll<HTMLElement>("a,button")];
        const i = f.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && i === f.length - 1) {
          e.preventDefault();
          f[0].focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = menu ? "hidden" : "";
    const wide = window.matchMedia("(min-width: 76rem)");
    const onWide = () => { if (wide.matches) setMenu(false); };
    wide.addEventListener("change", onWide);
    return () => {
      wide.removeEventListener("change", onWide);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menu]);

  const show = (key: PanelKey) => {
    window.clearTimeout(timer.current);
    setPanel(key);
    setPreview(PANELS[key][0]);
  };
  const hide = () => {
    timer.current = window.setTimeout(() => setPanel(null), 160);
  };
  // Con el dedo el panel solo se abre con la flecha: si no, el mismo toque lo abre y lo cierra
  const mouse = (fn: () => void) => (e: PointerEvent) => { if (e.pointerType === "mouse") fn(); };
  const active = (key: string) => pathname.startsWith(`/${locale}/${key}`);
  const filled = solid || panel;
  const roll = (text: string) => <span className="rueda"><span>{text}</span><span aria-hidden="true">{text}</span></span>;

  const links = ["escuela", "actividades", "grupos", "viento", "blog", "contacto"] as const;

  return (
    <header className={`sobre-oscuro fixed inset-x-0 top-0 z-50 text-white transition-transform duration-700 ease-racha focus-within:translate-y-0 ${away && !panel && !menu ? "-translate-y-full" : ""}`} onPointerLeave={mouse(hide)}>
      <div className={`barra transition-[background-color,box-shadow] duration-500 ease-racha ${menu || filled ? "bg-negre" : "bg-linear-to-b from-negre/60 to-transparent"}`}>
        <div className="marco flex h-(--cabecera) items-center justify-between gap-6">
          <Link href={`/${locale}`} className="relative block shrink-0" aria-label={`${SITE.name}, ${common.home}`}>
            <Image src={BRAND.logo} alt="" width={234} height={31} priority unoptimized className="h-[27px] w-auto sm:h-[31px]" />
          </Link>

          <nav aria-label={common.menu} className="hidden items-center gap-1 nav:flex">
            {links.map((key) =>
              key in PANELS ? (
                <div key={key} className="flex items-center" onPointerEnter={mouse(() => show(key as PanelKey))}>
                  <Link href={`/${locale}/${key}`} aria-current={active(key) ? "page" : undefined} className="nav-item flex min-h-[44px] items-center pl-3 text-[1.05rem] font-semibold no-underline">
                    <span className={active(key) ? "escora-activa text-carpa" : ""}>{roll(nav[key])}</span>
                  </Link>
                  <button type="button" aria-expanded={panel === key} aria-controls="panel-nav" aria-label={`${nav[key]}: ${common.menu}`} onClick={() => (panel === key ? setPanel(null) : show(key as PanelKey))} className="flex h-11 w-8 items-center justify-center">
                    <Icon name="chevron" className={`h-4 w-4 transition-transform duration-300 ease-racha ${panel === key ? "rotate-180" : ""}`} />
                  </button>
                </div>
              ) : (
                <Link key={key} href={`/${locale}/${key}`} onPointerEnter={mouse(hide)} aria-current={active(key) ? "page" : undefined} className="flex min-h-[44px] items-center px-3 text-[1.05rem] xl:px-4 font-semibold no-underline">
                  <span className={active(key) ? "escora-activa text-carpa" : ""}>{roll(nav[key])}</span>
                </Link>
              )
            )}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden nav:block">
              <LanguageSwitch locale={locale} label={common.language} />
            </div>
            <Link href={`/${locale}/contacto#reserva`} className="boton boton-carpa hidden min-h-[44px] px-6 py-2 sm:inline-flex">
              {common.book}
            </Link>
            <button ref={burger} type="button" aria-expanded={menu} aria-controls="menu-movil" aria-label={menu ? common.close : common.menu} onClick={() => setMenu(!menu)} className={`flex h-12 w-12 items-center justify-center rounded-full nav:hidden ${menu ? "text-white" : ""}`}>
              <Icon name={menu ? "close" : "menu"} className="h-7 w-7" />
            </button>
          </div>
        </div>
      </div>

      <div id="panel-nav" onPointerEnter={() => window.clearTimeout(timer.current)} className={`absolute inset-x-0 top-full hidden bg-negre transition-[clip-path,visibility] duration-500 ease-racha nav:block ${panel ? "visible [clip-path:inset(0_0_-80px_0)]" : "invisible [clip-path:inset(0_0_100%_0)]"}`}>
        {panel && (
          <div className="marco grid grid-cols-[1fr_minmax(0,420px)] gap-12 pb-10 pt-6">
            <ul className={`grid content-start gap-x-10 ${panel === "actividades" ? "grid-cols-2" : ""}`}>
              {PANELS[panel].map((slug) => (
                <li key={slug}>
                  <Link href={`/${locale}${itemPath(slug)}`} onMouseEnter={() => setPreview(slug)} onFocus={() => setPreview(slug)} className="flex items-baseline justify-between gap-4 border-b border-carbo-linia py-3 no-underline">
                    <span className="escora text-[clamp(1.35rem,calc(var(--u)*2.05),2.3rem)] font-extrabold leading-tight tracking-tight transition-colors duration-300 hover:text-carpa">{names[slug]}</span>
                    <span className="whitespace-nowrap tabular-nums text-grafit-clar">
                      <PriceTag slug={slug} dict={{ common }} locale={locale} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="relative aspect-[16/10] overflow-hidden rounded-3xl bg-carbo">
              {PANELS[panel].map((slug) => (
                <Image key={slug} src={CATALOG[slug].photo.src} alt="" fill sizes="420px" className={`object-cover transition-[opacity,scale] duration-700 ease-racha ${slug === preview ? "scale-100 opacity-100" : "scale-125 opacity-0"}`} style={{ objectPosition: CATALOG[slug].photo.focus }} />
              ))}
            </div>
          </div>
        )}
      </div>

      <div id="menu-movil" ref={sheet} data-lenis-prevent className={`sobre-claro absolute inset-x-0 top-(--cabecera) h-[calc(100dvh-var(--cabecera))] overflow-y-auto overscroll-contain bg-carpa text-negre transition-[clip-path,visibility] duration-500 ease-racha nav:hidden ${menu ? "visible [clip-path:inset(0)]" : "invisible [clip-path:inset(0_0_100%_0)]"}`}>
        <div className="marco flex min-h-full flex-col pb-8 pt-4">
          <ul>
            {links.map((key, i) => (
              <li key={key} className="border-b-2 border-negre">
                <Link href={`/${locale}/${key}`} onClick={() => setMenu(false)} className="flex items-center justify-between py-3 text-[clamp(2.4rem,11vw,4rem)] font-black leading-none tracking-tight no-underline transition-transform duration-700 ease-racha" style={{ transform: menu ? "none" : "translateX(-60px) skewX(12deg)", transitionDelay: menu ? `${120 + i * 60}ms` : "0ms" }}>
                  {nav[key]}
                  <Icon name="arrow" className="h-6 w-6 " />
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-6 grid grid-cols-3 gap-2" aria-label={common.language}>
            {locales.map((l) => (
              <li key={l}>
                <Link href={to(l)} hrefLang={l} lang={l} prefetch={false} onClick={() => setMenu(false)} aria-current={l === locale ? "true" : undefined} className={`flex min-h-[44px] items-center justify-center rounded-full border-2 text-[0.95rem] no-underline ${l === locale ? "border-negre bg-negre font-semibold text-white" : "border-negre"}`}>
                  {localeNames[l]}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-auto grid gap-3 pt-8">
            <a href={SITE.whatsapp} target="_blank" rel="noreferrer" className="boton boton-negre">
              <WhatsAppIcon />
              {common.bookWhatsapp}
            </a>
            <a href={SITE.phoneHref} className="boton boton-linea">
              <Icon name="phone" />
              {SITE.phone}
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
