"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/** Suaviza rueda y trackpad. El táctil conserva el scroll nativo y «reducir movimiento» lo apaga. */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.12, anchors: { offset: -72 }, autoRaf: true, stopInertiaOnNavigate: true });
    return () => lenis.destroy();
  }, []);
  return null;
}
