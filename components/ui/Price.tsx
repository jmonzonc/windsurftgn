import type { Dictionary } from "@/lib/dictionary";
import type { Locale } from "@/lib/i18n";
import { CATALOG, formatPrice, minRate, rateLabel, type Slug } from "@/lib/catalog";

/** Precio corto para tarjetas: «desde 25 €» o «a consultar». */
export function PriceTag({ slug, dict, locale }: { slug: Slug; dict: Pick<Dictionary, "common">; locale: Locale }) {
  const rate = minRate(slug);
  if (!rate) return <>{dict.common.onRequest}</>;
  const price = formatPrice(rate.amount, locale);
  return <>{CATALOG[slug].rates.length > 1 ? `${dict.common.from} ${price}` : price}</>;
}

export function RateList({ slug, dict, locale }: { slug: Slug; dict: Pick<Dictionary, "common" | "units">; locale: Locale }) {
  const { rates } = CATALOG[slug];
  if (!rates.length) return <p className="text-2xl font-bold">{dict.common.onRequest}</p>;
  return (
    <ul className="space-y-3">
      {rates.map((r) => (
        <li key={r.unit} className="flex items-baseline gap-3">
          <span className="whitespace-nowrap text-3xl font-extrabold tabular-nums tracking-tight">{formatPrice(r.amount, locale)}</span>
          <span className="leading-snug">{rateLabel(r, dict.units)}</span>
        </li>
      ))}
    </ul>
  );
}
