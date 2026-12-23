import Link from "next/link";
import { ViewTransition } from "react";
import type { Dictionary } from "@/lib/dictionary";
import type { Locale } from "@/lib/i18n";
import { CATALOG, itemPath, type Slug } from "@/lib/catalog";
import { Photo } from "./Photo";
import { PriceTag } from "./Price";

type Props = {
  slug: Slug;
  locale: Locale;
  dict: Pick<Dictionary, "common" | "items" | "places">;
  sizes: string;
  className?: string;
  big?: boolean;
  heading?: "h2" | "h3";
};

export function ItemCard({ slug, locale, dict, sizes, className = "", big, heading: H = "h3" }: Props) {
  const item = CATALOG[slug];
  const t = dict.items[slug];
  return (
    <Link href={`/${locale}${itemPath(slug)}`} className={`grupo-foto group relative isolate block overflow-hidden rounded-2xl bg-celeste-clar text-white no-underline ${className}`}>
      <ViewTransition name={`foto-${slug}`} share="foto" default="none">
        <div className="absolute inset-0 -z-10 overflow-hidden rounded-2xl">
          <Photo photo={item.photo} alt={t.alt} sizes={sizes} />
        </div>
      </ViewTransition>
      <span className="absolute inset-0 -z-10 bg-linear-to-t from-abisal/90 via-abisal/25 via-45% to-transparent" />
      <span className="absolute right-3 top-3 rounded-full bg-carpa px-3.5 sm:right-4 sm:top-4 py-1.5 text-sm font-bold tabular-nums text-petroli transition-transform duration-500 ease-racha group-hover:-rotate-6 group-hover:scale-110">
        <PriceTag slug={slug} dict={dict} locale={locale} />
      </span>
      <span className="absolute inset-x-0 bottom-0 block p-4 sm:p-6">
        <H className={`escora origin-left ${big ? "t-2" : "text-[clamp(1.2rem,1rem+1vw,1.9rem)]"}`}>{t.name}</H>
        {big && <span className="mt-3 block max-w-[42ch] text-white/90">{t.short}</span>}
        <span className="mt-1.5 block text-[0.95rem] text-white/85">{dict.places[item.place].name}</span>
      </span>
    </Link>
  );
}
