"use client";

import { useEffect, useRef } from "react";

type Props = { src: string; poster: string; frames?: string; className?: string; focus?: string };

/** Vídeo decorativo: solo se descarga cerca de la pantalla y solo corre cuando se ve. */
export function Clip({ src, poster, frames, className = "", focus }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const play = () => {
      if (!v.src) v.src = src;
      v.play().then(() => { v.dataset.on = ""; }).catch(() => {});
    };
    const stop = () => { v.pause(); delete v.dataset.on; };
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : stop()), { rootMargin: "200px" });
    io.observe(v);
    return () => io.disconnect();
  }, [src]);
  return <video ref={ref} data-capa={src.match(/([\w-]+)\.\w+$/)?.[1]} data-cuadros={frames} muted loop playsInline preload="none" poster={poster} aria-hidden="true" tabIndex={-1} className={`absolute inset-0 h-full w-full object-cover ${className}`} style={{ objectPosition: focus }} />;
}
