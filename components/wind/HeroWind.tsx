"use client";

import type { Dictionary } from "@/lib/dictionary";
import type { Measured } from "@/lib/measured";
import type { WindPoint } from "@/lib/wind-band";
import Link from "next/link";
import { MEASURED_HOURS } from "@/lib/wind-band";
import { Icon } from "@/components/ui/Icon";
import { Fresh } from "./Fresh";
import { useUpcoming } from "./useUpcoming";

type Props = { measured: Measured | null; measuredLabel: string; forecast: WindPoint[]; t: Dictionary["wind"]; href: string };

/** Viento en la portada: el medido si es reciente y, si no, la previsión de esta hora. */
export function HeroWind({ measured, measuredLabel, forecast, t, href }: Props) {
  const [now] = useUpcoming(forecast, 1);
  const line = (label: string, w: Pick<WindPoint, "knots"> & { dir: WindPoint["dir"] | null }) => (
    <Link href={href} className="group hidden shrink-0 pt-3 text-right leading-tight no-underline nav:block">
      <span className="block text-sm text-white/80">{label}</span>
      <span className="text-lg font-bold text-celeste underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-current">{`${w.knots} ${t.knots}${w.dir ? `, ${t.dirs[w.dir]}` : ""}`}<Icon name="arrow" className="ml-1.5 inline h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
    </Link>
  );
  const predicted = now ? line(`${t.now} (${t.forecast})`, now) : null;
  if (!measured) return predicted;
  return <Fresh time={measured.time} hours={MEASURED_HOURS.hero} fallback={predicted}>{line(measuredLabel, measured)}</Fresh>;
}
