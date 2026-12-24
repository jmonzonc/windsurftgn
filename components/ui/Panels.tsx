import type { ReactNode } from "react";
import Link from "next/link";
import { ViewTransition } from "react";
import type { Photo as PhotoType } from "@/lib/catalog";
import { Clip } from "@/components/motion/Clip";
import { Depth } from "./Depth";
import { Icon } from "./Icon";

export type Panel = {
  id: string;
  title: string;
  text: string;
  body?: ReactNode;
  photo: PhotoType;
  alt: string;
  clip?: { src: string; poster: string; frames?: string };
  /** La foto original corta al deportista por la izquierda: se tapa con el mismo corte inclinado. */
  cropped?: boolean | "corte";
  morph?: string;
};
type Props = { items: Panel[]; heading: "h2" | "h3"; cta: (p: Panel) => { href: string; label: string }; cursor?: string };

const TONE = [
  { box: "tela sobre-claro bg-carpa text-negre", soft: "text-negre", button: "boton-negre" },
  { box: "tela tela-negra sobre-oscuro bg-negre text-white", soft: "text-grafit-clar", button: "boton-carpa" },
  { box: "sobre-claro bg-arena text-negre", soft: "text-grafit", button: "boton-negre" },
];
const CUT = "lg:[clip-path:polygon(8.5%_0,100%_0,100%_100%,-8.5%_100%)]";

/** Una pantalla por bloque: cada panel se posa sobre el anterior y el deportista invade el lado del texto. */
export function Panels({ items, heading: H, cta, cursor }: Props) {
  return (
    <div data-m="pila" className="bg-negre">
      {items.map((p, i) => {
        const tone = TONE[i % TONE.length];
        const { href, label } = cta(p);
        const photo = (
          <div className="relative z-10 min-h-[86vw] sm:min-h-[60vw] lg:min-h-0">
            {p.clip ? (
              <div className="corte-izq absolute inset-0 overflow-hidden"><Clip {...p.clip} /></div>
            ) : (
              <Depth photo={p.photo} alt={p.alt} frame="corte-izq" spill={p.cropped === "corte" ? "corte-izq" : p.cropped ? CUT : ""} sizes="(min-width: 1024px) max(58vw, 150vh), 170vw" />
            )}
          </div>
        );
        return (
          <article key={p.id} id={p.id} data-panel className="lg:tall:sticky lg:tall:top-0">
            <Link href={href} data-morfo={p.morph ? "" : undefined} data-dentro data-agua data-tilt="0" data-cursor={cursor} className={`hondo group relative grid overflow-hidden no-underline lg:h-svh lg:min-h-[520px] lg:grid-cols-[1fr_1.25fr] ${tone.box}`}>
              <div className="marco relative z-20 flex flex-col justify-center py-12 max-lg:order-last lg:pl-[max(3.5rem,calc((100vw-1560px)/2+3.5rem))] lg:pr-0">
                <H className="t-1"><span className="escora inline-block">{p.title}</span></H>
                <p className={`entrada mt-4 max-w-[34ch] ${tone.soft}`}>{p.text}</p>
                <div className="mt-5 max-w-[40ch]">{p.body}</div>
                <span className={`boton ${tone.button} mt-6 max-w-full self-start`}>{label}<Icon name="arrow" className="h-5 w-5 transition-transform duration-500 ease-racha group-hover:translate-x-1.5" /></span>
              </div>
              {p.morph ? <ViewTransition name={`foto-${p.morph}`} share="foto" default="none">{photo}</ViewTransition> : photo}
            </Link>
          </article>
        );
      })}
    </div>
  );
}
