"use client";

import { useState, type ReactNode } from "react";
import { Icon } from "./Icon";

type Props = { embed: string; title: string; load: string; note: string; children: ReactNode };

/** Foto del sitio con un botón que la cambia por el mapa. Google no recibe nada hasta entonces. */
export function MapEmbed({ embed, title, load, note, children }: Props) {
  const [on, setOn] = useState(false);
  return (
    <>
      <div className="grupo-foto group relative aspect-[4/3] overflow-hidden rounded-[32px] bg-arena [&:hover_img]:scale-107">
        {on ? <iframe src={embed} title={title} className="absolute inset-0 h-full w-full border-0" referrerPolicy="no-referrer-when-downgrade" allowFullScreen /> : children}
        {!on && (
          <button type="button" onClick={() => setOn(true)} className="boton boton-carpa absolute bottom-4 left-4">
            <Icon name="pin" />
            {load}
          </button>
        )}
      </div>
      <p className="mt-2 text-sm text-grafit">{note}</p>
    </>
  );
}
