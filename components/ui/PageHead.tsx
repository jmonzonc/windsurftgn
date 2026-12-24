import type { CSSProperties, ReactNode } from "react";
import type { Photo as PhotoType } from "@/lib/catalog";
import { Clip } from "@/components/motion/Clip";
import { Rise } from "@/components/motion/Rise";
import { Photo } from "./Photo";

type Props = {
  title: string;
  lead: string;
  photo?: PhotoType;
  clip?: { src: string; poster: string; frames?: string };
  backdrop?: ReactNode;
  children?: ReactNode;
};

/** Cabecera de página a sangre, con foto, vídeo o un fondo propio. */
export function PageHead({ title, lead, photo, clip, backdrop, children }: Props) {
  return (
    <header data-agua className="sobre-oscuro relative isolate flex min-h-[74svh] flex-col lg:min-h-[86svh] justify-end overflow-hidden bg-negre text-white">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        {backdrop}
        {clip && <Clip {...clip} />}
        {photo && <Photo photo={photo} alt="" priority sizes="100vw" />}
        <div className="absolute inset-0 bg-linear-to-t from-negre/90 via-negre/30 via-55% to-negre/35" />
      </div>
      <div className="marco pb-16 pt-[calc(var(--cabecera)+32px)] lg:pb-[calc(var(--u)*7)]">
        <h1 className="t-1 max-w-[15ch] text-carpa"><Rise text={title} /></h1>
        <p className="entrada luego mt-4 max-w-[52ch]">{lead}</p>
        {children && <div className="luego" style={{ "--d": "640ms" } as CSSProperties}>{children}</div>}
      </div>
    </header>
  );
}
