"use client";

import type { Dictionary } from "@/lib/dictionary";
import type { WindPoint } from "@/lib/wind-band";
import { intlLocale, type Locale } from "@/lib/i18n";
import { windAdvice, windBand } from "@/lib/wind-band";
import { useUpcoming } from "./useUpcoming";

const FILL = { b0: "bg-arena", b1: "bg-[color-mix(in_oklab,var(--color-carpa)_45%,white)]", b2: "bg-carpa", b3: "bg-[color-mix(in_oklab,var(--color-carpa)_66%,black)]", b4: "bg-negre" } as const;

type Labels = Pick<Dictionary["windPage"], "unavailable" | "hour" | "speed" | "direction" | "temp" | "gusts">;
type Props = { forecast: WindPoint[]; locale: Locale; w: Dictionary["wind"]; t: Labels; title: string };

export function Forecast({ forecast, locale, w, t, title }: Props) {
  const points = useUpcoming(forecast, 24);
  if (!points.length) return <div><h2 className="t-3">{title}</h2><p className="mt-4 max-w-[46ch] text-grafit">{t.unavailable}</p></div>;
  const hour = new Intl.DateTimeFormat(intlLocale[locale], { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });
  const top = Math.max(24, ...points.map((p) => p.gust ?? p.knots));
  const now = points[0];
  return (
    <div>
      <h2 className="t-3">{title}</h2>
      <p className="mt-3 flex items-baseline gap-2">
        <span className="text-7xl font-extrabold tabular-nums tracking-tight">{now.knots}</span> {w.knots} {w.from} {w.dirs[now.dir]}
      </p>
      <p className="mt-1 text-grafit">{w[windAdvice(now.knots, now.dir)]}</p>
      <table className="mt-6 w-full border-collapse tabular-nums">
        <caption className="sr-only">{title}</caption>
        <thead>
          <tr className="border-b border-negre/20 text-left text-[0.95rem] text-grafit">
            <th scope="col" className="py-2 pr-3 font-medium">{t.hour}</th>
            <th scope="col" className="w-full py-2 pr-3 font-medium">{t.speed} ({w.knots})</th>
            <th scope="col" className="py-2 pr-3 font-medium">{t.direction}</th>
            <th scope="col" className="py-2 text-right font-medium">{t.temp}</th>
          </tr>
        </thead>
        <tbody>
          {points.filter((_, i) => i % 2 === 0).map((p) => (
            <tr key={p.time} className="border-b border-negre/10">
              <th scope="row" className="py-2.5 pr-3 font-medium">{hour.format(new Date(p.time))}</th>
              <td className="py-2.5 pr-3">
                <span className="relative flex h-7 items-center">
                  {p.gust != null && <span className="absolute inset-y-0 left-0 rounded-r-md bg-negre/10" style={{ width: `${(p.gust / top) * 100}%` }} />}
                  <span className={`absolute inset-y-0 left-0 rounded-r-md ${FILL[windBand(p.knots)]}`} style={{ width: `${(p.knots / top) * 100}%` }} />
                  <span className="relative ml-1.5 rounded bg-white px-1.5 text-[0.95rem] font-bold">{p.knots}{p.gust != null && <span className="font-normal text-grafit"> / {p.gust}</span>}</span>
                </span>
              </td>
              <td className="whitespace-nowrap py-2.5 pr-3">
                <svg viewBox="0 0 24 24" className="mr-1.5 inline h-4 w-4" style={{ rotate: `${Math.round(p.deg)}deg` }} aria-hidden="true"><path d="M12 22 5 4l7 4 7-4z" fill="currentColor" /></svg>
                {w.dirs[p.dir]}
              </td>
              <td className="py-2.5 text-right">{p.temp}°</td>
            </tr>
          ))}
        </tbody>
      </table>
      {now.gust != null && <p className="mt-2 text-sm text-grafit">{w.knots} / {t.gusts}</p>}
    </div>
  );
}
