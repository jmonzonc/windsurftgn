"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type Lenis from "lenis";
import type { Engine } from "./engine";
import { BRAND } from "@/lib/brand";

const WIDE = "(min-width: 1024px) and (min-height: 520px)";
const fullMotion = () => document.documentElement.dataset.mov === "todo";

/** Arranca el motor, monta cada página y cubre los cambios de ruta con el telón. */
export function Motion() {
  const pathname = usePathname();
  const router = useRouter();
  const curtain = useRef<HTMLDivElement>(null);
  const engine = useRef<Engine | null>(null);
  const lenis = useRef<Lenis | null>(null);
  const covering = useRef(false);
  const [ready, setReady] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let alive = true;
    const start = async () => {
      if (!fullMotion() || engine.current) return;
      const { createEngine } = await import("./engine");
      if (!alive) return;
      engine.current = createEngine();
      lenis.current = engine.current.lenis;
      setReady(true);
    };
    start();
    const change = () => {
      if (!fullMotion()) {
        engine.current?.destroy();
        engine.current = null;
        delete document.documentElement.dataset.motor;
        setReady(false);
      } else start();
      setVersion((v) => v + 1);
    };
    window.addEventListener("mov", change);
    // Al girar el móvil o cambiar el tamaño de la ventana, la página se monta de nuevo para ese formato
    const wide = window.matchMedia(WIDE);
    const onWide = () => setVersion((v) => v + 1);
    wide.addEventListener("change", onWide);
    return () => {
      alive = false;
      wide.removeEventListener("change", onWide);
      window.removeEventListener("mov", change);
      engine.current?.destroy();
      engine.current = null;
    };
  }, []);

  useEffect(() => {
    if (!ready || !engine.current) return;
    const unmount = engine.current.mount(() => { document.documentElement.dataset.motor = ""; });
    return unmount;
  }, [ready, pathname, version]);

  useEffect(() => {
    const el = curtain.current;
    if (!el || !covering.current) return;
    covering.current = false;
    delete document.documentElement.dataset.telon;
    el.dataset.paso = "abre";
    const t = window.setTimeout(() => delete el.dataset.paso, 660);
    return () => window.clearTimeout(t);
  }, [pathname]);

  useEffect(() => {
    let push = 0;
    let bail = 0;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !fullMotion()) return;
      const a = (e.target as Element).closest?.<HTMLAnchorElement>("a[href]");
      const el = curtain.current;
      if (!a || !el || a.target || a.origin !== location.origin || a.closest("[data-morfo]")) return;
      if (a.pathname === location.pathname || /\.\w+$/.test(a.pathname)) return;
      e.preventDefault();
      if (covering.current) return;
      covering.current = true;
      const href = a.pathname + a.search + a.hash;
      router.prefetch(href);
      el.dataset.paso = "tapa";
      push = window.setTimeout(() => router.push(href), 470);
      bail = window.setTimeout(() => {
        if (!covering.current) return;
        covering.current = false;
        delete el.dataset.paso;
      }, 6000);
    };
    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("click", onClick, true);
      window.clearTimeout(push);
      window.clearTimeout(bail);
    };
  }, [router]);

  return (
    <>
      <div ref={curtain} className="telon" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={BRAND.simbolo} alt="" width={210} height={210} />
      </div>
      <div className="lectura" data-lectura aria-hidden="true" />
      <div className="cursor" data-cursor-raiz aria-hidden="true">
        <div className="cursor-onda" data-onda />
        <div className="cursor-halo" data-halo>
          <span data-rotulo />
          <svg viewBox="0 0 24 24">
            <path data-i="flecha" d="M6 18 18 6M8 6h10v10" />
            <path data-i="mapa" d="M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21ZM12 7v5m-2.500-2.500h5" />
            <path data-i="mas" d="M12 5v14M5 12h14" />
            <path data-i="girar" d="M4 12a8 4 0 1 0 8-4M12 4 8 8l4 4" />
            <path data-i="ajusta" d="M8 7l-5 5 5 5M16 7l5 5-5 5M3 12h18" />
          </svg>
        </div>
        <svg className="cursor-punta" data-punta viewBox="-3 -3 34 40">
          <path d="M0 0C3 9 5 18 6 29.500c4.500-5 10-8 18.500-8.800C16 14.500 8 7.500 0 0Z" />
          <path className="franja" d="M4.100 14.800c4.200-1.300 7.800-1.600 11.300-1.300" />
          <path className="barra" d="M0-9V9M-4-10c2 0 4 .600 4 1.600 0-1 2-1.600 4-1.600M-4 10c2 0 4-.600 4-1.600 0 1 2 1.600 4 1.600" />
        </svg>
      </div>
    </>
  );
}
