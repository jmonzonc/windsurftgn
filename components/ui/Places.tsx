import type { Photo as PhotoType } from "@/lib/catalog";
import type { Dictionary } from "@/lib/dictionary";
import { PLACES, type PlaceKey } from "@/lib/site";
import { Icon } from "./Icon";
import { MapEmbed } from "./MapEmbed";
import { Photo } from "./Photo";

type Props = { dict: Dictionary; keys?: PlaceKey[] };

const PHOTOS: Record<PlaceKey, PhotoType> = {
  playa: { src: PLACES.playa.image, w: 1400, h: 933, focus: "50% 72%" },
  puerto: { src: PLACES.puerto.image, w: 1400, h: 933, focus: "50% 58%" },
};

/** Las dos bases, alineadas y con foto, nombre y dirección a la vista en una sola pantalla. */
export function Places({ dict, keys = ["playa", "puerto"] }: Props) {
  const one = keys.length === 1;
  return (
    <div className={`grid gap-6 lg:gap-8 ${one ? "" : "md:grid-cols-2"}`}>
      {keys.map((k) => (
        <article key={k} data-m="sube" data-solo="" className={`flex flex-col overflow-hidden rounded-[28px] bg-arena ${one ? "md:grid md:grid-cols-[1.5fr_1fr]" : ""}`}>
          <MapEmbed embed={PLACES[k].embed} title={dict.places[k].name} load={dict.common.loadMap} note={dict.common.mapNote} className={one ? "aspect-[16/10] md:aspect-auto md:min-h-[min(56svh,520px)]" : "aspect-[16/10] lg:aspect-auto lg:h-[min(44svh,460px)]"}>
            <Photo photo={PHOTOS[k]} alt="" sizes={one ? "(min-width: 768px) 60vw, 100vw" : "(min-width: 768px) 50vw, 100vw"} />
          </MapEmbed>
          <div className="flex flex-1 flex-col p-6 lg:p-7">
            <h3 className="text-[clamp(1.7rem,calc(var(--u)*2.8),3rem)]">{dict.places[k].name}</h3>
            <address className="mt-2 font-semibold not-italic">{dict.places[k].address}</address>
            <p className="mt-2 max-w-[56ch] text-grafit">{dict.places[k].text}</p>
            <p className="mt-auto pt-5">
              <a href={PLACES[k].maps} target="_blank" rel="noreferrer" className="enlace inline-flex items-center gap-2"><Icon name="pin" />{dict.common.openMaps}</a>
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}
