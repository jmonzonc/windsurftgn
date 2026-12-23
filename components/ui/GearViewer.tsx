"use client";

import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/lib/dictionary";
import type { Gear, GearPart } from "@/components/three/gear";

const PARTS: GearPart[] = ["sail", "mast", "boom", "board", "fin"];

export function GearViewer({ t }: { t: Dictionary["gear"] }) {
  const [part, setPart] = useState<GearPart>("sail");
  const [ready, setReady] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const spots = useRef<Partial<Record<GearPart, HTMLButtonElement | null>>>({});
  const gear = useRef<Gear | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let alive = true;
    let booting = false;
    const still = document.documentElement.dataset.mov === "menos";
    const io = new IntersectionObserver(
      async ([e]) => {
        if (e.isIntersecting && !booting) {
          booting = true;
          try {
            const { createGear } = await import("@/components/three/gear");
            if (!alive || !canvas.current) return;
            const g = await createGear(canvas.current, still, (pos) => {
              for (const k of PARTS) {
                const b = spots.current[k];
                if (b) {
                  b.style.left = `${pos[k][0]}%`;
                  b.style.top = `${pos[k][1]}%`;
                }
              }
            });
            if (!alive) return g.dispose();
            gear.current = g;
            setReady(true);
            g.setRunning(true);
          } catch {
            // Sin WebGL queda la lista de piezas, que se lee igual
          }
        } else gear.current?.setRunning(e.isIntersecting);
      },
      { rootMargin: "200px" }
    );
    io.observe(el);
    const ro = new ResizeObserver(() => gear.current?.resize());
    ro.observe(el);
    return () => {
      alive = false;
      io.disconnect();
      ro.disconnect();
      gear.current?.dispose();
      gear.current = null;
    };
  }, []);

  const pick = (p: GearPart) => {
    setPart(p);
    gear.current?.focus(p);
  };

  return (
    <div className="grid items-center gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
      <div ref={box} data-cursor={t.turn} data-icono="girar" className="relative aspect-[4/5] sm:aspect-square lg:aspect-auto lg:h-[min(80svh,720px)]">
        <canvas ref={canvas} data-arrastra="" aria-hidden="true" className="h-full w-full cursor-grab touch-pan-y active:cursor-grabbing" />
        {PARTS.map((p) => (
          <button key={p} ref={(el) => { spots.current[p] = el; }} type="button" tabIndex={-1} aria-hidden="true" onClick={() => pick(p)} className={`absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center ${ready ? "" : "invisible"}`}>
            <span className={`rounded-full border-[3px] border-white transition-all duration-300 ease-racha ${part === p ? "h-7 w-7 bg-carpa shadow-[0_0_0_3px_#000000]" : "h-5 w-5 bg-negre hover:scale-125"}`} />
          </button>
        ))}
        <p className="pointer-events-none absolute inset-x-0 bottom-0 text-center text-[0.95rem] text-grafit">{t.hint}</p>
      </div>
      <div className="border-t border-negre/20">
        {PARTS.map((p) => (
          <div key={p} className="border-b border-negre/20">
            <h3>
              <button type="button" aria-expanded={part === p} onClick={() => pick(p)} className="flex min-h-[60px] w-full items-center text-left text-2xl font-extrabold tracking-tight">
                <span className={`escora ${part === p ? "escora-activa rounded bg-carpa px-2" : ""}`}>{t.parts[p].name}</span>
              </button>
            </h3>
            <div className={`grid transition-[grid-template-rows] duration-500 ease-racha ${part === p ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
              <p className={`max-w-[48ch] overflow-hidden text-grafit ${part === p ? "" : "invisible"}`}><span className="block pb-5">{t.parts[p].text}</span></p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
