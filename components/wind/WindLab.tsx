"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import type { Dictionary } from "@/lib/dictionary";
import { windAdvice, windBand, type WindPoint } from "@/lib/wind-band";
import { Icon } from "@/components/ui/Icon";
import { useUpcoming } from "./useUpcoming";
import { WindField } from "./WindField";

type Props = { t: Dictionary["wind"]; title: string; more: string; href: string; forecast: WindPoint[] };

const MAX = 36;
const BANDS = ["b0", "b1", "b2", "b3", "b4"] as const;
type Advice = (typeof BANDS)[number] | "offshore";

export function WindLab({ t, title, more, href, forecast }: Props) {
  const [live] = useUpcoming(forecast, 1);
  const [chosen, setChosen] = useState<number | null>(null);
  const touched = chosen != null;
  const knots = chosen ?? (live ? Math.min(MAX, live.knots) : 16);
  const real = live && !touched;
  const advice: Advice = real ? windAdvice(live.knots, live.dir) : windBand(knots);
  return (
    <section id="viento" aria-labelledby="t-viento" className="sobre-oscuro relative isolate overflow-hidden bg-negre text-white">
      <WindField knots={knots} deg={live?.deg ?? 220} className="-z-10" />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-negre/85 via-negre/35 to-transparent" />
      <div className="marco flex min-h-svh flex-col justify-between gap-10 pb-[calc(var(--aire)*.7)] pt-[calc(var(--cabecera)+40px)]">
        <h2 id="t-viento" data-m="titulo" className="t-2 max-w-[13ch]">{live ? title : t.label}</h2>
        {/* Nada de este bloque cambia de tamaño con el valor: si el deslizador se mueve, el dedo lo pierde */}
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,min(600px,52%))] lg:items-end lg:gap-16">
          <Link href={href} className="group flex w-fit items-end gap-5 no-underline">
            <output htmlFor="nudos" aria-live="off" className="inclina shrink-0 text-[clamp(7rem,25vw,14rem)] lg:text-[calc(var(--u)*21)] font-black leading-[0.72] tracking-[-0.07em] tabular-nums text-carpa transition-colors duration-300 group-hover:text-white">{knots}</output>
            <span className="pb-1 text-xl font-semibold leading-tight lg:text-[calc(var(--u)*1.9)]">
              {t.knots}
              {live && <span aria-hidden={!real} className={`block text-celeste transition-opacity duration-300 ${real ? "" : "opacity-0"}`}>{t.from} {t.dirs[live.dir]}</span>}
            </span>
          </Link>
          <div className="min-w-0">
            <div className="grid items-end">
              {[...new Set<Advice>([advice, ...BANDS])].map((b) => (
                <p key={b} aria-hidden={b !== advice} className={`t-3 col-start-1 row-start-1 font-bold leading-tight transition-opacity duration-300 ${b === advice ? "" : "opacity-0"}`}>{t[b]}</p>
              ))}
            </div>
            <label htmlFor="nudos" className={live ? "mt-5 grid text-white/85" : "sr-only"}>
              {live && <span aria-hidden={!real} className={`col-start-1 row-start-1 ${real ? "" : "invisible"}`}>{`${t.now} (${t.forecast}). ${t.label}`}</span>}
              <span aria-hidden={!!real} className={`col-start-1 row-start-1 ${real ? "invisible" : ""}`}>{t.label}</span>
            </label>
            <input id="nudos" type="range" min={0} max={MAX} value={knots} onChange={(e) => setChosen(Number(e.target.value))} aria-valuetext={`${knots} ${t.knots}. ${t[advice]}`} className="viento mt-2 block" style={{ "--v": knots / MAX } as CSSProperties} />
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link href={href} className="boton boton-carpa">{more}</Link>
              {live && (
                <button type="button" disabled={!touched} onClick={() => setChosen(null)} className={`boton boton-linea transition-opacity duration-300 ${touched ? "" : "invisible opacity-0"}`}><Icon name="reset" />{t.reset}</button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
