import type { Dictionary } from "@/lib/dictionary";
import type { Measured } from "@/lib/measured";
import { intlLocale, type Locale } from "@/lib/i18n";
import { MEASURED_HOURS } from "@/lib/wind-band";
import { Fresh } from "./Fresh";

export const measuredHour = (time: string, locale: Locale) =>
  new Intl.DateTimeFormat(intlLocale[locale], { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" }).format(new Date(time));

export function MeasuredWind({ measured, locale, dict }: { measured: Measured; locale: Locale; dict: Dictionary }) {
  const { wind: w, windPage: t } = dict;
  return (
    <Fresh time={measured.time} hours={MEASURED_HOURS.page}>
      <section aria-labelledby="t-medido" className="grid gap-6 rounded-3xl bg-arena p-7 sm:p-10 lg:col-span-2 lg:grid-cols-[1fr_1.1fr] lg:items-end lg:gap-16">
        <div>
          <h2 id="t-medido" className="t-3">{t.measuredTitle}</h2>
          <p className="mt-1 font-semibold">{w.measured.replace("{time}", measuredHour(measured.time, locale))}</p>
          <p className="mt-4 flex flex-wrap items-baseline gap-x-2">
            <span className="text-7xl font-extrabold tabular-nums tracking-tight">{measured.knots}</span> {w.knots}{measured.dir && ` ${w.from} ${w.dirs[measured.dir]}`}
          </p>
          {measured.gust != null && <p className="mt-1">{t.gusts}: {measured.gust} {w.knots}</p>}
        </div>
        <div className="max-w-[56ch]">
          <p>{t.measuredNote}</p>
          <p className="mt-3 text-[0.95rem] text-grafit">
            <a href="https://www.aemet.es/" target="_blank" rel="noreferrer" className="inline-block py-1.5 hover:text-negre">{t.measuredSource}</a>
          </p>
        </div>
      </section>
    </Fresh>
  );
}
