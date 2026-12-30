"use client";

import { useEffect, useRef } from "react";
import { BRAND } from "@/lib/brand";

type Props = { knots: number; deg: number; className?: string };

/** Campo de viento: cada trazo avanza con la fuerza y la dirección reales. El puntero lo desvía. */
export function WindField({ knots, deg, className = "" }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef({ knots, deg });
  live.current = { knots, deg };

  useEffect(() => {
    const el = canvas.current;
    const g = el?.getContext("2d");
    if (!el || !g) return;
    const still = () => document.documentElement.dataset.mov !== "todo";
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    let id = 0;
    let force = live.current.knots;
    let on = false;
    const mouse = { x: -999, y: -999 };
    type P = { x: number; y: number; px: number; py: number; s: number; life: number };
    let ps: P[] = [];
    const spawn = (p: P) => {
      p.x = p.px = Math.random() * w;
      p.y = p.py = Math.random() * h;
      p.s = 0.45 + Math.random();
      p.life = 40 + Math.random() * 160;
    };
    const resize = () => {
      const r = el.getBoundingClientRect();
      if (Math.round(r.width) === w && Math.round(r.height) === h) return;
      w = Math.round(r.width);
      h = Math.round(r.height);
      el.width = w * dpr;
      el.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.fillStyle = "#000";
      g.fillRect(0, 0, w, h);
      ps = Array.from({ length: Math.min(900, Math.round((w * h) / 1500)) }, () => {
        const p = { x: 0, y: 0, px: 0, py: 0, s: 1, life: 0 };
        spawn(p);
        return p;
      });
      if (still()) for (let i = 0; i < 90; i++) step(i * 16);
    };
    const step = (t: number) => {
      force += (live.current.knots - force) * 0.04;
      g.fillStyle = "rgba(0,0,0,.085)";
      g.fillRect(0, 0, w, h);
      // «Viene de»: el trazo va hacia el lado contrario
      const base = ((live.current.deg + 90) * Math.PI) / 180;
      const v = 0.35 + force * 0.27;
      const gust = 0.22 + force * 0.009;
      g.lineCap = "round";
      for (let k = 0; k < 3; k++) {
        g.beginPath();
        for (let i = k; i < ps.length; i += 3) {
          const p = ps[i];
          p.px = p.x;
          p.py = p.y;
          let a = base + Math.sin(p.x * 0.0042 + t * 0.00034) * gust + Math.cos(p.y * 0.0065 - t * 0.0005 + p.x * 0.002) * gust;
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const d = dx * dx + dy * dy;
          if (d < 32000) a += (1 - d / 32000) ** 1.5 * 1.25 * Math.tanh((dy * Math.cos(base) - dx * Math.sin(base)) / 26);
          p.x += Math.cos(a) * v * p.s;
          p.y += Math.sin(a) * v * p.s;
          p.life--;
          if (p.life < 0 || p.x < -20 || p.x > w + 20 || p.y < -20 || p.y > h + 20) {
            spawn(p);
            continue;
          }
          g.moveTo(p.px, p.py);
          g.lineTo(p.x, p.y);
        }
        g.strokeStyle = k === 2 ? "rgba(255,255,255,.75)" : `${BRAND.carpa}${k ? "e6" : "80"}`;
        g.lineWidth = 1 + k * 0.7;
        g.stroke();
      }
    };
    const loop = (t: number) => {
      if (!on || still()) return;
      step(t);
      id = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      cancelAnimationFrame(id);
      if (on) id = requestAnimationFrame(loop);
    });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const mov = () => { cancelAnimationFrame(id); id = requestAnimationFrame(loop); };
    resize();
    io.observe(el);
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("mov", mov);
    return () => {
      cancelAnimationFrame(id);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("mov", mov);
    };
  }, []);

  return <canvas ref={canvas} aria-hidden="true" className={`absolute inset-0 h-full w-full ${className}`} />;
}
