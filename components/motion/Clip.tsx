"use client";

import { useEffect, useRef } from "react";

type Props = { src: string; poster: string; className?: string; hover?: boolean; focus?: string };

/** Vídeo decorativo: solo se descarga cerca de la pantalla y solo corre cuando se ve (o al pasar por encima). */
export function Clip({ src, poster, className = "", hover, focus }: Props) {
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
    if (hover) {
      const host = v.closest("a,article,[data-ficha]");
      host?.addEventListener("pointerenter", play);
      host?.addEventListener("pointerleave", stop);
      return () => {
        host?.removeEventListener("pointerenter", play);
        host?.removeEventListener("pointerleave", stop);
      };
    }
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : stop()), { rootMargin: "200px" });
    io.observe(v);
    return () => io.disconnect();
  }, [src, hover]);
  return <video ref={ref} muted loop playsInline preload="none" poster={hover ? undefined : poster} aria-hidden="true" tabIndex={-1} className={`absolute inset-0 h-full w-full object-cover ${hover ? "opacity-0 transition-opacity duration-500 data-on:opacity-100" : ""} ${className}`} style={{ objectPosition: focus }} />;
}
