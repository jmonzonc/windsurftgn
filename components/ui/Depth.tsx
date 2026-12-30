import type { Photo as PhotoType } from "@/lib/catalog";
import { Photo } from "./Photo";

type Props = {
  photo: PhotoType;
  alt: string;
  sizes: string;
  priority?: boolean;
  /** Clases del marco que recorta el mar (redondeo o corte inclinado). */
  frame: string;
  /** Recorte del deportista: por dónde puede salirse del marco. */
  spill?: string;
  drift?: boolean;
  /** Velo entre la foto y el texto. */
  veil?: string;
};

/** Foto en dos capas: el mar se queda en su marco y el deportista sale por delante. */
export function Depth({ photo, alt, sizes, priority, frame, spill = "", drift, veil }: Props) {
  const box = drift ? "absolute inset-y-0 -inset-x-[8%]" : "absolute inset-0";
  const move = drift ? { "data-deriva": "" } : {};
  if (!photo.depth) {
    return (
      <div className={`absolute inset-0 overflow-hidden ${frame}`}>
        <div className={box} {...move}><Photo photo={photo} alt={alt} sizes={sizes} priority={priority} className="capa-f" /></div>
        {veil && <span className={`absolute inset-0 ${veil}`} />}
      </div>
    );
  }
  return (
    <>
      <div className={`absolute inset-0 overflow-hidden bg-carbo ${frame}`}>
        <div className={box} {...move}><Photo photo={{ ...photo, src: `/images/fondo/${photo.depth}.jpg` }} alt="" sizes={sizes} priority={priority} className="capa-f" /></div>
      </div>
      <div className={`pointer-events-none absolute inset-0 ${spill}`}>
        <div className={box} {...move}><Photo still photo={{ ...photo, src: `/images/recorte/${photo.depth}.webp` }} alt={alt} sizes={sizes} priority={priority} className="capa-r" /></div>
      </div>
      {veil && <span className={`pointer-events-none absolute inset-0 ${frame} ${veil}`} />}
    </>
  );
}
