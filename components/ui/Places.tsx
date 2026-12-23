import type { Photo as PhotoType } from "@/lib/catalog";
import type { Dictionary } from "@/lib/dictionary";
import { PLACES, type PlaceKey } from "@/lib/site";
import { MapEmbed } from "./MapEmbed";
import { Photo } from "./Photo";

type Props = { dict: Dictionary; keys?: PlaceKey[] };

const PHOTOS: Record<PlaceKey, PhotoType> = {
  playa: { src: PLACES.playa.image, w: 1400, h: 933, focus: "50% 60%" },
  puerto: { src: PLACES.puerto.image, w: 1400, h: 933, focus: "50% 60%" },
};

export function Places({ dict, keys = ["playa", "puerto"] }: Props) {
  const one = keys.length === 1;
  return (
    <div className={`grid gap-x-10 gap-y-14 ${one ? "" : "md:grid-cols-2 md:[&>*:nth-child(2)]:mt-24"}`}>
      {keys.map((k) => (
        <article key={k} data-m="sube" className={one ? "grid gap-6 md:grid-cols-[1.4fr_1fr] md:items-center md:gap-14" : ""}>
          <div>
            <MapEmbed embed={PLACES[k].embed} title={dict.places[k].name} load={dict.common.loadMap} note={dict.common.mapNote}>
              <Photo photo={PHOTOS[k]} alt="" sizes={one ? "(min-width: 768px) 58vw, 100vw" : "(min-width: 768px) 46vw, 100vw"} />
            </MapEmbed>
          </div>
          <div className={one ? "" : "mt-5"}>
            <h3 className="t-2">{dict.places[k].name}</h3>
            <address className="mt-2 not-italic text-grafit">{dict.places[k].address}</address>
            <p className="mt-3 max-w-[56ch]">{dict.places[k].text}</p>
            <a href={PLACES[k].maps} target="_blank" rel="noreferrer" className="enlace mt-4 inline-block">{dict.common.openMaps}</a>
          </div>
        </article>
      ))}
    </div>
  );
}
