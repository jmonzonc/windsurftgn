import Link from "next/link";
import { ViewTransition } from "react";
import type { Dictionary } from "@/lib/dictionary";
import type { Locale } from "@/lib/i18n";
import { CATALOG, itemPath, type Slug } from "@/lib/catalog";
import { ITEM_CLIP } from "@/lib/media";
import { Clip } from "@/components/motion/Clip";
import { Icon } from "./Icon";
import { Photo } from "./Photo";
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

/** Tarjeta: se inclina hacia el puntero, arranca su vídeo y levanta la ficha con el precio. */
export function ItemCard({ slug, locale, dict, sizes, className = "", drift, heading: H = "h3" }: Props) {
  const item = CATALOG[slug];
  const t = dict.items[slug];
  const clip = ITEM_CLIP[slug];
  return (
    <Link href={`/${locale}${itemPath(slug)}`} data-tilt data-morfo data-cursor={dict.common.view} className={`grupo-foto group sobre-oscuro relative isolate block overflow-hidden rounded-[28px] bg-negre text-white no-underline ${className}`}>
      <ViewTransition name={`foto-${slug}`} share="foto" default="none">
        <div className="absolute inset-0 -z-10 overflow-hidden rounded-[28px]">
          <div data-deriva={drift ? "" : undefined} className={`absolute inset-y-0 ${drift ? "-inset-x-[9%]" : "inset-x-0"}`}>
            <Photo photo={item.photo} alt={t.alt} sizes={sizes} />
            {clip && <Clip {...clip} hover />}
          </div>
        </div>
      </ViewTransition>
      <span className="absolute inset-0 -z-10 bg-linear-to-t from-negre/90 via-negre/15 via-50% to-transparent" />
      <span className="absolute inset-x-0 bottom-0 block p-5 sm:p-7">
        <H className="text-[clamp(1.7rem,1.2rem+1.7vw,3.2rem)]"><span className="escora">{t.name}</span></H>
        <span className="mt-2 block text-white/85">{dict.places[item.place].name}</span>
        <span className="mt-4 flex items-center justify-between gap-4 overflow-hidden rounded-full bg-carpa py-2 pl-5 pr-2 font-bold tabular-nums text-negre transition-[clip-path] duration-700 ease-racha">
          <PriceTag slug={slug} dict={dict} locale={locale} />
          <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-negre text-carpa">
            <Icon name="arrow" className="h-5 w-5 transition-transform duration-500 ease-racha group-hover:translate-x-[250%]" />
            <Icon name="arrow" className="absolute h-5 w-5 -translate-x-[250%] transition-transform duration-500 ease-racha group-hover:translate-x-0" />
          </span>
        </span>
      </span>
    </Link>
  );
}
