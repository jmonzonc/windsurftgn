import Link from "next/link";
import { ViewTransition } from "react";
import type { Dictionary } from "@/lib/dictionary";
import type { Locale } from "@/lib/i18n";
import { CATALOG, itemPath, type Slug } from "@/lib/catalog";
import { Depth } from "./Depth";
import { Icon } from "./Icon";
import { PriceTag } from "./Price";

type Props = {
  slug: Slug;
  locale: Locale;
  dict: Pick<Dictionary, "common" | "items" | "places">;
  sizes: string;
  className?: string;
  drift?: boolean;
  heading?: "h2" | "h3";
};

/** Tarjeta con profundidad: el mar ondula bajo el puntero y el deportista asoma por encima del borde. */
export function ItemCard({ slug, locale, dict, sizes, className = "", drift, heading: H = "h3" }: Props) {
  const item = CATALOG[slug];
  const t = dict.items[slug];
  return (
    <Link href={`/${locale}${itemPath(slug)}`} data-tilt data-agua data-morfo data-cursor={dict.common.view} className={`hondo group sobre-oscuro relative isolate block text-white no-underline ${className}`}>
      <ViewTransition name={`foto-${slug}`} share="foto" default="none">
        <div className="absolute inset-0 -z-10">
          <Depth photo={item.photo} alt={t.alt} sizes={sizes} drift={drift} frame="rounded-[24px]" spill="[clip-path:inset(-22%_0_0_0_round_24px)]" veil="bg-[linear-gradient(to_top,rgb(0_0_0/.92),rgb(0_0_0/.62)_18%,rgb(0_0_0/.22)_36%,transparent_52%)]" />
        </div>
      </ViewTransition>
      <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 lg:p-6">
        <span className="min-w-0">
          <H className="text-[clamp(1.5rem,calc(var(--u)*2.5),2.7rem)] leading-[1.02]"><span className="escora inline-block">{t.name}</span></H>
          <span className="mt-1.5 block text-[0.98rem] leading-snug text-white/85">
            <strong className="font-bold tabular-nums text-carpa"><PriceTag slug={slug} dict={dict} locale={locale} /></strong>
            <span className="block">{dict.places[item.place].name}</span>
          </span>
        </span>
        <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-carpa text-negre">
          <Icon name="arrow" className="h-5 w-5 transition-transform duration-500 ease-racha group-hover:translate-x-[250%]" />
          <Icon name="arrow" className="absolute h-5 w-5 -translate-x-[250%] transition-transform duration-500 ease-racha group-hover:translate-x-0" />
        </span>
      </span>
    </Link>
  );
}
