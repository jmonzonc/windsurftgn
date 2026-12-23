import type { Dictionary } from "@/lib/dictionary";
import type { Locale } from "@/lib/i18n";
import { ALL_SLUGS, type Slug } from "@/lib/catalog";
import { getDictionary } from "@/lib/dictionary";
import { Planner } from "./Planner";

export const slugNames = (dict: Dictionary) => Object.fromEntries(ALL_SLUGS.map((s) => [s, dict.items[s].name])) as Record<Slug, string>;

export async function PlannerSection({ locale, dict, initial }: { locale: Locale; dict: Dictionary; initial?: Slug | "grupo" }) {
  const es = await getDictionary("es");
  return (
    <section id="reserva" aria-labelledby="reserva-titulo" className="bg-arena py-24 lg:py-40">
      <div className="marco">
        <h2 id="reserva-titulo" data-m="titulo" className="t-1 mb-12 max-w-[12ch] lg:mb-20">{dict.home.planTitle}</h2>
        <Planner locale={locale} t={dict.planner} units={dict.units} nav={dict.nav} onRequest={dict.common.onRequest} names={slugNames(dict)} es={{ t: es.planner, names: slugNames(es) }} initial={initial} />
      </div>
    </section>
  );
}
