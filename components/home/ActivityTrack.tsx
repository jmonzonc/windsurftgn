import Link from "next/link";
import type { Dictionary } from "@/lib/dictionary";
import { ACTIVITIES } from "@/lib/catalog";
import type { Locale } from "@/lib/i18n";
import { Icon } from "@/components/ui/Icon";
import { ItemCard } from "@/components/ui/ItemCard";

/** Ancho de cada tarjeta según el encuadre de su foto. */
const SHAPE = ["lg:tall:w-[92svh]", "lg:tall:w-[62svh]", "lg:tall:w-[54svh]", "lg:tall:w-[74svh]", "lg:tall:w-[88svh]", "lg:tall:w-[66svh]"];

/** En escritorio corre en horizontal al bajar; en móvil se arrastra con el dedo. */
export function ActivityTrack({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const h = dict.home;
  return (
    <section aria-labelledby="t-actividades" data-m="pista" className="tela sobre-claro relative bg-carpa">
      <div className="overflow-hidden lg:tall:sticky lg:tall:top-0 lg:tall:h-svh">
        <div data-pista className="flex lg:tall:h-full lg:tall:w-max lg:tall:items-center lg:tall:gap-5 lg:tall:pl-14 lg:tall:pr-14 max-lg:flex-col lg:not-tall:flex-wrap lg:not-tall:gap-5 lg:not-tall:p-14">
          <div className="shrink-0 px-5 pb-10 pt-20 sm:px-8 lg:w-[38vw] lg:px-0 lg:py-0 lg:pr-[4vw]">
            <h2 id="t-actividades" data-m="titulo" className="t-2 max-w-[11ch]">{h.activitiesTitle}</h2>
            <p className="entrada mt-6 max-w-[34ch]">{h.activitiesText}</p>
          </div>
          <div data-lenis-prevent-touch className="lg:contents max-lg:flex max-lg:snap-x max-lg:snap-mandatory max-lg:scroll-px-5 max-lg:gap-3 max-lg:overflow-x-auto max-lg:px-5 max-lg:pb-16 max-lg:pt-14 max-lg:-mt-14 max-lg:[scrollbar-width:none]">
            {ACTIVITIES.map((slug, i) => (
              <div key={slug} data-ficha className={`shrink-0 max-lg:w-[78vw] max-lg:snap-start sm:max-lg:w-[52vw] ${SHAPE[i]} ${i % 2 ? "lg:tall:translate-y-[5svh]" : "lg:tall:-translate-y-[1svh]"}`}>
                <ItemCard slug={slug} locale={locale} dict={dict} drift className="aspect-[3/4] lg:tall:aspect-auto lg:tall:h-[68svh] lg:not-tall:aspect-[4/3]" sizes="(min-width: 1024px) max(48vw, 112vh), 150vw" />
              </div>
            ))}
            <Link href={`/${locale}/actividades`} className="group flex shrink-0 snap-start flex-col items-start justify-center gap-6 px-8 no-underline max-lg:w-[74vw] lg:w-max lg:max-w-[42vw]">
              <span className="t-2 escora max-w-[8ch] font-extrabold">{dict.common.seeAll}</span>
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-negre text-carpa transition-transform duration-700 ease-racha group-hover:translate-x-5"><Icon name="arrow" className="h-9 w-9" /></span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
