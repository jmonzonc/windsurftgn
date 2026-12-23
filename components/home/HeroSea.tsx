"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { Dictionary } from "@/lib/dictionary";
import type { Sea } from "@/components/three/sea";
import { windAdvice, windBand, type WindDir } from "@/lib/wind-band";
import { Icon } from "@/components/ui/Icon";

type Live = { knots: number; dir: WindDir } | null;
type Props = { t: Dictionary["wind"]; alt: string; live: Live; children: ReactNode };

const MAX = 36;
const FALLBACK = 16;

export function HeroSea({ t, alt, live, children }: Props) {
  const start = live ? Math.min(MAX, live.knots) : FALLBACK;
  const [knots, setKnots] = useState(start);
  const [touched, setTouched] = useState(false);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);
  const box = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const sea = useRef<Sea | null>(null);
  const booting = useRef(false);
  const knotsRef = useRef(start);
  const state = useRef({ visible: true, paused: false, still: false });

  const sync = useCallback(() => {
    const s = state.current;
    sea.current?.setRunning(s.visible && !s.paused && !s.still && !document.hidden);
  }, []);

  const boot = useCallback(async () => {
    if (booting.current || !canvas.current) return;
    booting.current = true;
    try {
      const { createSea } = await import("@/components/three/sea");
      if (!canvas.current) return;
      sea.current = await createSea({ canvas: canvas.current, wind: knotsRef.current, frozen: state.current.still });
      setReady(true);
      sync();
    } catch {
      // Sin WebGL se queda la imagen fija
    }
  }, [sync]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    state.current.still = reduce || !!conn?.saveData;
    setStill(state.current.still);

    let idle = 0;
    const later = () => {
      idle = window.setTimeout(boot, 350);
    };
    if (!state.current.still) {
      if (document.readyState === "complete") later();
      else window.addEventListener("load", later, { once: true });
    }

    const io = new IntersectionObserver(([e]) => {
      state.current.visible = e.isIntersecting;
      sync();
    });
    io.observe(el);
    const ro = new ResizeObserver(() => sea.current?.resize());
    ro.observe(el);
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      sea.current?.setPointer(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    };
    el.addEventListener("pointermove", onMove);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearTimeout(idle);
      window.removeEventListener("load", later);
      io.disconnect();
      ro.disconnect();
      el.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", sync);
      sea.current?.dispose();
      sea.current = null;
      booting.current = false;
    };
  }, [boot, sync]);

  const change = async (v: number, byUser = true) => {
    setKnots(v);
    knotsRef.current = v;
    setTouched(byUser);
    if (!sea.current) await boot();
    sea.current?.setWind(v);
    if (state.current.still) sea.current?.renderAt(3.2);
  };

  const toggle = () => {
    state.current.paused = !paused;
    setPaused(!paused);
    sync();
  };

  const showLive = live && !touched;

  return (
    <section ref={box} className="relative isolate flex min-h-[max(100svh,720px)] flex-col overflow-hidden bg-[#a9dcf4] lg:min-h-[max(100svh,640px)]">
      <div className="absolute inset-0 -z-20" role="img" aria-label={alt}>
        <Image src="/images/hero-mar-movil.webp" alt="" fill sizes="100vw" preload quality={75} className="object-cover object-bottom md:hidden" />
        <Image src="/images/hero-mar.webp" alt="" fill sizes="100vw" loading="lazy" quality={75} className="hidden object-cover md:block" />
      </div>
      <canvas ref={canvas} aria-hidden="true" className={`absolute inset-0 -z-10 h-full w-full transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`} />

      <div className="marco pt-[calc(var(--cabecera)+clamp(8px,5vh,64px))]">{children}</div>

      <div className="marco mt-auto pb-4 lg:pb-8">
        <div className="sobre-oscuro grid gap-x-8 rounded-2xl bg-petroli px-4 py-3 text-white sm:px-6 lg:grid-cols-[auto_minmax(0,1fr)_minmax(0,1.3fr)_auto] lg:items-center lg:py-4">
          <p className="flex items-baseline gap-2 pr-24 lg:pr-0">
            <output htmlFor="viento" className="min-w-[1.25em] text-4xl font-extrabold leading-none tabular-nums tracking-tight text-carpa lg:text-5xl">{knots}</output>
            <span className="leading-tight">
              {t.knots}
              {showLive && <> {t.from} {t.dirs[live.dir]}</>}
            </span>
          </p>
          <p className="mt-1 text-[0.98rem] leading-snug lg:mt-0 lg:text-base" aria-live="polite">{t[showLive ? windAdvice(live.knots, live.dir) : windBand(knots)]}</p>
          <div className="lg:-mb-1">
            <label htmlFor="viento" className="mt-1 block text-sm text-white/80 lg:-mb-2 lg:mt-0">
              {showLive ? `${t.now} (${t.forecast}). ${t.label}` : t.label}
            </label>
            <input id="viento" type="range" min={0} max={MAX} value={knots} onChange={(e) => change(Number(e.target.value))} aria-valuetext={`${knots} ${t.knots}`} className="viento block" style={{ "--v": `${(knots / MAX) * 100}%` } as React.CSSProperties} />
          </div>
          <div className="absolute right-7 flex min-w-[44px] justify-end sm:right-12 lg:static lg:min-w-[88px]">
            {live && touched && (
              <button type="button" onClick={() => change(start, false)} aria-label={t.reset} title={t.reset} className="flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-white/15">
                <Icon name="reset" />
              </button>
            )}
            {ready && !still && (
              <button type="button" onClick={toggle} aria-label={paused ? t.play : t.pause} title={paused ? t.play : t.pause} className="flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-white/15">
                <Icon name={paused ? "play" : "pause"} />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
