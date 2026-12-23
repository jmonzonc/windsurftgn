import type { Dictionary } from "@/lib/dictionary";
import type { Locale } from "@/lib/i18n";
import { ALL_SLUGS, type Slug } from "@/lib/catalog";
import { getDictionary } from "@/lib/dictionary";
import { Wave } from "@/components/ui/Wave";
import { Planner } from "./Planner";

export const slugNames = (dict: Dictionary) => Object.fromEntries(ALL_SLUGS.map((s) => [s, dict.items[s].name])) as Record<Slug, string>;

export async function PlannerSection({ locale, dict, initial, wave = true }: { locale: Locale; dict: Dictionary; initial?: Slug | "grupo"; wave?: boolean }) {
  const es = await getDictionary("es");
  return (
    <section id="reserva" aria-labelledby="reserva-titulo" className="relative z-10 bg-arena aire">
      {wave && <Wave className="text-arena" />}
      <div className="marco">
        <h2 id="reserva-titulo" data-m="titulo" className="t-2 mb-8 lg:mb-[calc(var(--u)*3)]">{dict.home.planTitle}</h2>
        <Planner locale={locale} t={dict.planner} units={dict.units} onRequest={dict.common.onRequest} names={slugNames(dict)} es={{ t: es.planner, names: slugNames(es) }} initial={initial} />
      </div>
    </section>
  );
}
