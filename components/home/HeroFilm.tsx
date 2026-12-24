"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { itemPath, type Slug } from "@/lib/catalog";
import type { Locale } from "@/lib/i18n";
import { FILM, FILM_LENGTH } from "@/lib/media";
import { MotionToggle } from "@/components/motion/MotionToggle";
import { Rise } from "@/components/motion/Rise";
import { Icon } from "@/components/ui/Icon";
import { Fresh } from "@/components/wind/Fresh";
import { MEASURED_HOURS } from "@/lib/wind-band";

type Props = {
  locale: Locale;
  slogan: string;
  title: string;
  lead: string;
  alt: string;
  ctaPlan: string;
  ctaActivities: string;
  names: Partial<Record<Slug, string>>;
  wind: { time: string; text: string; label: string } | null;
  labels: { pause: string; play: string; motionOn: string; motionOff: string };
};

/** La palabra más larga del lema decide su cuerpo en móvil. */
const longest = (s: string) => Math.max(...s.split(" ").map((w) => w.length));
const CHAPTERS = [...new Set(FILM.map((f) => f.slug))];

export function HeroFilm({ locale, slogan, title, lead, alt, ctaPlan, ctaActivities, names, wind, labels }: Props) {
  const box = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const bars = useRef<Partial<Record<Slug, HTMLSpanElement | null>>>({});
  const [on, setOn] = useState<Slug>(FILM[0].slug);
  const [paused, setPaused] = useState(false);
  const byUser = useRef(false);

  // Arranque del vídeo: iOS a veces ignora autoplay, así que se insiste con el primer toque
  useEffect(() => {
    const v = film.current;
    if (!v) return;
    v.muted = true;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) {
      setPaused(true);
      byUser.current = true;
      return;
    }
    const play = () => {
      if (!byUser.current) v.play().catch(() => {});
    };
    play();
    window.addEventListener("pointerdown", play, { once: true, passive: true });
    window.addEventListener("touchstart", play, { once: true, passive: true });
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : v.pause()));
    io.observe(v);
    return () => {
      io.disconnect();
      window.removeEventListener("pointerdown", play);
      window.removeEventListener("touchstart", play);
    };
  }, []);

  // El vídeo marca qué deporte suena; el scroll lo recoge dentro de un marco amarillo
  useEffect(() => {
    const el = box.current;
    const v = film.current;
    if (!el || !v) return;
    let id = 0;
    let last = "";
    let shown = -1;
    let moved = true;
    const loop = () => {
      id = requestAnimationFrame(loop);
      const i = FILM.findLastIndex((f) => v.currentTime >= f.at - 0.02);
      const cut = FILM[Math.max(0, i)];
      const end = FILM[i + 1]?.at ?? FILM_LENGTH;
      if (cut.slug !== last) {
        last = cut.slug;
        setOn(cut.slug);
      }
      for (const s of CHAPTERS) {
        const b = bars.current[s];
        if (b) b.style.transform = `scaleX(${s === cut.slug ? Math.min(1, (v.currentTime - cut.at) / (end - cut.at)) : 0})`;
      }
      // Solo se mide tras un scroll: leer la posición en cada fotograma obliga a recalcular la página
      if (!moved || !frame.current || !copy.current || document.documentElement.dataset.mov !== "todo") return;
      moved = false;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      if (p === shown) return;
      shown = p;
      frame.current.style.clipPath = p ? `inset(${p * 9}% ${p * 7}% ${p * 9}% ${p * 7}% round ${p * 44}px)` : "";
      v.style.transform = `scale(${1.02 + p * 0.22})`;
      if (shade.current) shade.current.style.opacity = String(1 - p * 0.9);
      copy.current.style.transform = `translate3d(0,${p * -16}vh,0)`;
      copy.current.style.opacity = String(Math.max(0, 1 - Math.max(0, p - 0.06) * 3.2));
    };
    const onScroll = () => { moved = true; };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(id);
      moved = true;
      if (e.isIntersecting) id = requestAnimationFrame(loop);
    });
    io.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("mov", onScroll);
    return () => {
      cancelAnimationFrame(id);
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("mov", onScroll);
    };
  }, []);

  const seek = (slug: Slug) => {
    const v = film.current;
    const cut = FILM.find((f) => f.slug === slug);
    if (v && cut && on !== slug) v.currentTime = cut.at + 0.04;
  };
  const toggle = () => {
    const v = film.current;
    if (!v) return;
    byUser.current = !v.paused;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  return (
    <section ref={box} className="sobre-oscuro relative h-[165svh] bg-carpa text-white">
      <div data-agua className="sticky top-0 h-svh min-h-[520px] overflow-clip short:min-h-[340px]">
        <div ref={frame} className="absolute inset-0 overflow-hidden bg-negre">
          <video ref={film} data-capa="portada" data-cuadros="8,8,4" autoPlay muted loop playsInline preload="auto" poster="/video/portada.webp" aria-label={alt} onPlay={() => setPaused(false)} onPause={() => setPaused(true)} className="absolute inset-0 h-full w-full object-cover">
            <source media="(max-width: 767px)" src="/video/portada-movil.mp4" type="video/mp4" />
            <source src="/video/portada-av1.mp4" type='video/mp4; codecs="av01.0.08M.08"' />
            <source src="/video/portada.mp4" type="video/mp4" />
          </video>
          <div ref={shade} className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgb(0_0_0/.88),rgb(0_0_0/.42)_34%,transparent_66%),linear-gradient(100deg,rgb(0_0_0/.62),rgb(0_0_0/.34)_42%,transparent_72%),linear-gradient(to_bottom,rgb(0_0_0/.5),transparent_22%)]" />
        </div>

        <div ref={copy} className="marco relative flex h-full flex-col justify-end pb-5 pt-[calc(var(--cabecera)+12px)] lg:pb-7">
          <h1>
            <span className="t-0 inclina block text-balance text-carpa lg:max-w-[13ch]" style={{ "--larga": longest(slogan) } as CSSProperties}><Rise text={slogan} /></span>
            <span className="luego mt-3 block max-w-[34ch] short:mt-1 short:max-w-none text-[clamp(1.25rem,1rem+1vw,1.7rem)] leading-[1.12] tracking-tight lg:mt-[calc(var(--u)*2.3)] lg:max-w-none lg:text-[clamp(1.4rem,calc(var(--u)*2.1),2.3rem)]" style={{ "--d": "420ms" } as CSSProperties}>{title}</span>
          </h1>
          <div className="luego mt-4 flex flex-col gap-6 lg:mt-[calc(var(--u)*.9)] lg:flex-row lg:items-end lg:justify-between" style={{ "--d": "560ms" } as CSSProperties}>
            <p className="entrada max-w-[52ch] text-white/90 max-sm:hidden short:hidden">{lead}</p>
            <div className="flex flex-wrap gap-3">
              <a href="#reserva" className="boton boton-carpa">{ctaPlan}</a>
              <Link href={`/${locale}/actividades`} className="boton boton-linea max-sm:hidden">{ctaActivities}</Link>
              <MotionToggle on={labels.motionOn} off={labels.motionOff} onlyWhenReduced className="boton boton-linea" />
            </div>
          </div>

          <div className="luego mt-5 flex items-start short:mt-3 gap-6 lg:mt-[calc(var(--u)*2.4)]" style={{ "--d": "700ms" } as CSSProperties}>
            <ul className="grid flex-1 grid-cols-3 gap-x-3 gap-y-1  lg:gap-x-7">
              {CHAPTERS.map((s) => (
                <li key={s}>
                  <Link href={`/${locale}${itemPath(s)}`} onPointerEnter={(e) => e.pointerType === "mouse" && seek(s)} onFocus={(e) => e.currentTarget.matches(":focus-visible") && seek(s)} className={`group block py-2 text-[0.86rem] sm:text-[0.98rem] font-semibold leading-tight no-underline transition-colors duration-300 lg:text-[clamp(0.98rem,calc(var(--u)*1.25),1.2rem)] ${on === s ? "text-white" : "text-white/70"}`}>
                    <span className="relative mb-2.5 block h-[3px] overflow-hidden rounded bg-white/30">
                      <span ref={(el) => { bars.current[s] = el; }} className="absolute inset-0 origin-left bg-carpa" style={{ transform: "scaleX(0)" }} />
                    </span>
                    <span className="escora block hyphens-auto break-words">{names[s]}</span>
                  </Link>
                </li>
              ))}
            </ul>
            {wind && <Fresh time={wind.time} hours={MEASURED_HOURS.hero}>
              <Link href={`/${locale}/viento`} className="group hidden shrink-0 pt-3 text-right leading-tight no-underline nav:block">
                <span className="block text-sm text-white/80">{wind.label}</span>
                <span className="text-lg font-bold text-celeste underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-current">{wind.text}<Icon name="arrow" className="ml-1.5 inline h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
              </Link>
            </Fresh>}
            <button type="button" onClick={toggle} aria-label={paused ? labels.play : labels.pause} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-white/60 transition-colors hover:border-carpa hover:bg-carpa hover:text-negre">
              <Icon name={paused ? "play" : "pause"} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
