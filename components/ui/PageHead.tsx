import type { CSSProperties, ReactNode } from "react";
import type { Photo as PhotoType } from "@/lib/catalog";
import { Clip } from "@/components/motion/Clip";
import { Rise } from "@/components/motion/Rise";
import { Photo } from "./Photo";

type Props = {
  title: string;
  lead: string;
  photo?: PhotoType;
  clip?: { src: string; poster: string };
  backdrop?: ReactNode;
  children?: ReactNode;
};

/** Cabecera de página a sangre, con foto, vídeo o un fondo propio. */
export function PageHead({ title, lead, photo, clip, backdrop, children }: Props) {
  return (
    <header className="sobre-oscuro relative isolate flex min-h-[88svh] flex-col justify-end overflow-hidden bg-negre text-white">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        {backdrop}
        {clip && <Clip {...clip} className="respira" />}
        {photo && <Photo photo={photo} alt="" priority className="respira" sizes="100vw" />}
        <div className="absolute inset-0 bg-linear-to-t from-negre/90 via-negre/35 via-55% to-negre/40" />
      </div>
      <div className="marco pb-12 pt-32 lg:pb-16">
        <h1 className="t-1 max-w-[15ch] text-carpa"><Rise text={title} /></h1>
        <p className="entrada luego mt-6 max-w-[52ch]">{lead}</p>
        {children && <div className="luego" style={{ "--d": "640ms" } as CSSProperties}>{children}</div>}
      </div>
    </header>
  );
}
