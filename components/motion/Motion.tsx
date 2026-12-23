"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type Lenis from "lenis";
import type { Engine } from "./engine";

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
    return () => {
      alive = false;
      window.removeEventListener("mov", change);
      engine.current?.destroy();
      engine.current = null;
    };
  }, []);

  useEffect(() => {
    if (!ready || !engine.current) return;
    const unmount = engine.current.mount();
    document.documentElement.dataset.motor = "";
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
        <img src="/marca/simbolo-negro.svg" alt="" width={210} height={210} />
      </div>
      <div className="lectura" data-lectura aria-hidden="true" />
      <div className="cursor" data-cursor-raiz aria-hidden="true"><span><b /></span></div>
    </>
  );
}
