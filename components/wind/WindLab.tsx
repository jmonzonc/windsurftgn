"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import type { Dictionary } from "@/lib/dictionary";
import { windAdvice, windBand, type WindDir } from "@/lib/wind-band";
import { Icon } from "@/components/ui/Icon";
import { WindField } from "./WindField";

type Live = { knots: number; dir: WindDir; deg: number } | null;
type Props = { t: Dictionary["wind"]; title: string; more: string; href: string; live: Live };

const MAX = 36;

export function WindLab({ t, title, more, href, live }: Props) {
  const start = live ? Math.min(MAX, live.knots) : 16;
  const [knots, setKnots] = useState(start);
  const [touched, setTouched] = useState(false);
  const real = live && !touched;
  return (
    <section id="viento" aria-labelledby="t-viento" className="sobre-oscuro relative isolate overflow-hidden bg-negre text-white">
      <WindField knots={knots} deg={live?.deg ?? 220} className="-z-10" />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-negre/85 via-negre/35 to-transparent" />
      <div className="marco flex min-h-svh flex-col justify-between gap-10 pb-[calc(var(--aire)*.7)] pt-[calc(var(--cabecera)+40px)]">
        <h2 id="t-viento" data-m="titulo" className="t-2 max-w-[13ch]">{live ? title : t.label}</h2>
        <div className="grid gap-10 lg:grid-cols-[auto_1fr] lg:items-end lg:gap-20">
          <p className="flex items-end gap-4">
            <output htmlFor="nudos" className="inclina min-w-[1.15em] text-[clamp(8rem,25vw,14rem)] lg:text-[calc(var(--u)*23)] font-black leading-[0.72] tracking-[-0.07em] tabular-nums text-carpa">{knots}</output>
            <span className="pb-1 text-xl font-semibold leading-tight lg:text-[calc(var(--u)*1.9)]">
              {t.knots}
              {real && <span className="block text-celeste">{t.from} {t.dirs[live.dir]}</span>}
            </span>
          </p>
          <div className="max-w-[620px] lg:justify-self-end">
            <p className="t-3 min-h-[3.4em] font-bold leading-tight" aria-live="polite">{t[real ? windAdvice(live.knots, live.dir) : windBand(knots)]}</p>
            <label htmlFor="nudos" className={live ? "mt-6 block text-white/85" : "sr-only"}>{real ? `${t.now} (${t.forecast}). ${t.label}` : t.label}</label>
            <input id="nudos" type="range" min={0} max={MAX} value={knots} onChange={(e) => { setKnots(Number(e.target.value)); setTouched(true); }} aria-valuetext={`${knots} ${t.knots}`} className="viento mt-2 block" style={{ "--v": `${(knots / MAX) * 100}%` } as CSSProperties} />
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link href={href} className="boton boton-carpa">{more}</Link>
              {live && touched && (
                <button type="button" onClick={() => { setKnots(start); setTouched(false); }} className="boton boton-linea"><Icon name="reset" />{t.reset}</button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
