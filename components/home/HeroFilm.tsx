"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { itemPath, type Slug } from "@/lib/catalog";
import type { Locale } from "@/lib/i18n";
import { FILM, FILM_LENGTH } from "@/lib/media";
import { MotionToggle } from "@/components/motion/MotionToggle";
import { Rise } from "@/components/motion/Rise";
import { Icon } from "@/components/ui/Icon";

type Props = {
  locale: Locale;
  slogan: string;
  title: string;
  lead: string;
  alt: string;
  ctaPlan: string;
  ctaActivities: string;
  names: Partial<Record<Slug, string>>;
  wind: { text: string; label: string } | null;
  labels: { pause: string; play: string; motionOn: string; motionOff: string };
};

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
    let id = 0;
    let last = "";
    const loop = () => {
      id = requestAnimationFrame(loop);
      const el = box.current;
      const v = film.current;
      if (!el || !v || !frame.current || !copy.current) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0) return;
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
      if (document.documentElement.dataset.mov !== "todo") return;
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      frame.current.style.clipPath = p ? `inset(${p * 9}% ${p * 7}% ${p * 9}% ${p * 7}% round ${p * 44}px)` : "";
      v.style.transform = `scale(${1.02 + p * 0.22})`;
      if (shade.current) shade.current.style.opacity = String(1 - p * 0.9);
      copy.current.style.transform = `translate3d(0,${p * -16}vh,0)`;
      copy.current.style.opacity = String(Math.max(0, 1 - Math.max(0, p - 0.06) * 3.2));
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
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
      <div className="sticky top-0 h-svh min-h-[560px] overflow-clip">
        <div ref={frame} className="absolute inset-0 overflow-hidden bg-negre">
          <video ref={film} autoPlay muted loop playsInline preload="auto" aria-label={alt} onPlay={() => setPaused(false)} onPause={() => setPaused(true)} className="absolute inset-0 h-full w-full object-cover">
            <source media="(max-width: 767px)" src="/video/portada-movil.mp4" type="video/mp4" />
            <source src="/video/portada-av1.mp4" type='video/mp4; codecs="av01.0.08M.08"' />
            <source src="/video/portada.mp4" type="video/mp4" />
          </video>
          <div ref={shade} className="absolute inset-0 bg-linear-to-t from-negre/85 via-negre/25 via-55% to-negre/45" />
        </div>

        <div ref={copy} className="marco relative flex h-full flex-col justify-end pb-6 pt-24 lg:pb-9">
          <h1>
            <span className="t-0 inclina block max-w-[8.6ch] text-carpa"><Rise text={slogan} /></span>
            <span className="luego mt-4 block max-w-[30ch] text-[clamp(1.3rem,1rem+1.3vw,2.3rem)] tracking-tight lg:mt-6" style={{ "--d": "420ms" } as React.CSSProperties}>{title}</span>
          </h1>
          <div className="luego mt-3 flex flex-col gap-6 lg:mt-4 lg:flex-row lg:items-end lg:justify-between" style={{ "--d": "560ms" } as React.CSSProperties}>
            <p className="entrada max-w-[44ch] text-white/90 max-sm:hidden">{lead}</p>
            <div className="flex flex-wrap gap-3">
              <a href="#reserva" className="boton boton-carpa">{ctaPlan}</a>
              <Link href={`/${locale}/actividades`} className="boton boton-linea max-sm:hidden">{ctaActivities}</Link>
              <MotionToggle on={labels.motionOn} off={labels.motionOff} onlyWhenReduced className="boton boton-linea" />
            </div>
          </div>

          <div className="luego mt-6 flex items-end gap-6 lg:mt-9" style={{ "--d": "700ms" } as React.CSSProperties}>
            <ul className="grid flex-1 grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-4 lg:gap-x-7">
              {CHAPTERS.map((s) => (
                <li key={s}>
                  <Link href={`/${locale}${itemPath(s)}`} onPointerEnter={(e) => e.pointerType === "mouse" && seek(s)} onFocus={(e) => e.currentTarget.matches(":focus-visible") && seek(s)} className={`block py-2.5 text-[0.98rem] font-semibold leading-tight no-underline transition-colors duration-300 lg:text-lg ${on === s ? "text-white" : "text-white/70"}`}>
                    <span className="relative mb-2.5 block h-[3px] overflow-hidden rounded bg-white/30">
                      <span ref={(el) => { bars.current[s] = el; }} className="absolute inset-0 origin-left bg-carpa" style={{ transform: "scaleX(0)" }} />
                    </span>
                    <span className="block truncate">{names[s]}</span>
                  </Link>
                </li>
              ))}
            </ul>
            {wind && (
              <a href="#viento" className="hidden shrink-0 pb-2.5 text-right leading-tight no-underline xl:block">
                <span className="block text-sm text-white/80">{wind.label}</span>
                <span className="text-lg font-bold text-celeste">{wind.text}</span>
              </a>
            )}
            <button type="button" onClick={toggle} aria-label={paused ? labels.play : labels.pause} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-white/60 transition-colors hover:border-carpa hover:bg-carpa hover:text-negre">
              <Icon name={paused ? "play" : "pause"} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
