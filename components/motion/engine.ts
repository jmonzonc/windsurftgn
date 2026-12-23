import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { createCursor } from "./cursor";
import { createWater } from "./water";

export type Engine = { lenis: Lenis; mount: (onReady: () => void) => () => void; destroy: () => void };

gsap.registerPlugin(ScrollTrigger, SplitText);

const all = <T extends HTMLElement = HTMLElement>(q: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(q));

/** Titulares: las líneas suben inclinadas desde detrás de una máscara y se enderezan. */
function titles(from: number, to?: number) {
  for (const el of all('[data-m="titulo"]').slice(from, to)) {
    SplitText.create(el, {
      type: "lines",
      aria: /^H\d$/.test(el.tagName) ? "auto" : "none",
      mask: "lines",
      linesClass: "linea",
      autoSplit: true,
      onSplit: (s) =>
        gsap.from(s.lines, {
          yPercent: 118,
          rotate: 5,
          transformOrigin: "0% 100%",
          duration: 1.25,
          stagger: 0.09,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        }),
    });
  }
}

/** Texto que se enciende palabra a palabra con el scroll. */
function words() {
  for (const el of all('[data-m="palabras"]')) {
    const s = SplitText.create(el, { type: "words", aria: "none" });
    gsap.fromTo(s.words, { opacity: 0.55 }, { opacity: 1, stagger: 0.05, ease: "none", scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 45%", scrub: 0.6 } });
  }
}

function rises() {
  for (const el of all('[data-m="sube"]')) {
    const items = el.dataset.solo != null ? [el] : Array.from(el.children);
    gsap.from(items, { y: 80, opacity: 0, duration: 1.1, stagger: 0.09, ease: "expo.out", clearProps: "transform,opacity", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
  }
}

/** Fotos: se abren con un corte inclinado y luego derivan dentro del marco. */
function photos() {
  for (const el of all('[data-m="foto"]')) {
    const media = el.querySelector<HTMLElement>("img, video");
    gsap.fromTo(
      el,
      { clipPath: "polygon(0% 100%, 100% 130%, 100% 130%, 0% 100%)" },
      { clipPath: "polygon(0% -30%, 100% 0%, 100% 130%, 0% 100%)", duration: 1.4, ease: "expo.inOut", clearProps: "clipPath", scrollTrigger: { trigger: el, start: "top 86%", once: true } }
    );
    if (media) gsap.fromTo(media, { yPercent: -9, scale: 1.24 }, { yPercent: 9, scale: 1.24, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
  }
}

/** El bloque empieza recogido y se abre hasta ocupar la pantalla. */
function openings() {
  for (const el of all('[data-m="abre"]')) {
    const media = el.querySelector("[data-fondo]");
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 85%", end: "top top", scrub: 0.4 } });
    tl.fromTo(el, { clipPath: "inset(16% 14% 16% 14% round 48px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none" }, 0);
    if (media) tl.fromTo(media, { scale: 1.35 }, { scale: 1, ease: "none" }, 0);
  }
}

/** Paneles apilados: el que queda debajo se aleja y se oscurece. */
function stacks(wide: boolean) {
  for (const box of all('[data-m="pila"]')) {
    const panels = all("[data-panel]", box);
    panels.forEach((p, i) => {
      const next = panels[i + 1];
      const inner = p.querySelector("[data-dentro]");
      if (!next || !inner || !wide) return;
      gsap.fromTo(inner, { filter: "brightness(1)" }, { scale: 0.9, rotate: i % 2 ? 1.6 : -1.6, borderRadius: 48, filter: "brightness(0.4)", ease: "none", scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true } });
    });
  }
}

/** Galería que avanza en horizontal mientras se baja. */
function tracks(wide: boolean) {
  const clean: (() => void)[] = [];
  if (!wide) return clean;
  for (const box of all('[data-m="pista"]')) {
    const track = box.querySelector<HTMLElement>("[data-pista]");
    if (!track) continue;
    const travel = () => Math.max(0, track.scrollWidth - window.innerWidth);
    const size = () => { box.style.height = `${travel() + window.innerHeight}px`; };
    size();
    ScrollTrigger.addEventListener("refreshInit", size);
    gsap.to(track, { x: () => -travel(), ease: "none", scrollTrigger: { trigger: box, start: "top top", end: "bottom bottom", scrub: 0.5, invalidateOnRefresh: true } });
    for (const m of all("[data-deriva]", track)) gsap.fromTo(m, { xPercent: -7 }, { xPercent: 7, ease: "none", scrollTrigger: { trigger: box, start: "top bottom", end: "bottom top", scrub: 0.8 } });
    // Con el tabulador, el scroll acompaña a la tarjeta que recibe el foco
    const onFocus = (e: FocusEvent) => {
      const t = e.target as HTMLElement;
      if (!t.matches(":focus-visible")) return;
      const card = t.closest<HTMLElement>("[data-ficha]") ?? t;
      const sticky = track.parentElement;
      if (sticky) sticky.scrollLeft = 0;
      const top = box.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + Math.min(travel(), Math.max(0, card.offsetLeft - window.innerWidth * 0.2)) });
    };
    track.addEventListener("focusin", onFocus);
    clean.push(() => {
      ScrollTrigger.removeEventListener("refreshInit", size);
      track.removeEventListener("focusin", onFocus);
      box.style.height = "";
    });
  }
  return clean;
}

/** Cintas: velocidad propia más la del scroll, y se inclinan al acelerar. */
function ribbons(lenis: Lenis) {
  const items = all("[data-cinta]").map((el) => ({ el, x: 0, dir: Number(el.dataset.cinta) || 1, half: 0, on: false, skew: 0 }));
  if (!items.length) return () => {};
  const measure = () => items.forEach((i) => { i.half = i.el.scrollWidth / 2; });
  measure();
  ScrollTrigger.addEventListener("refresh", measure);
  const io = new IntersectionObserver((es) => es.forEach((e) => { const i = items.find((x) => x.el === e.target); if (i) i.on = e.isIntersecting; }));
  items.forEach((i) => io.observe(i.el));
  const tick = (_: number, dt: number) => {
    const v = lenis.velocity || 0;
    for (const i of items) {
      if (!i.on || !i.half) continue;
      i.x -= i.dir * (dt * 0.075 + Math.abs(v) * 0.55);
      i.x = ((i.x % i.half) - i.half) % i.half;
      i.skew += (gsap.utils.clamp(-14, 14, v * -0.35) - i.skew) * 0.12;
      i.el.style.transform = `translate3d(${i.x}px,0,0) skewX(${i.skew}deg)`;
    }
  };
  gsap.ticker.add(tick);
  return () => {
    gsap.ticker.remove(tick);
    io.disconnect();
    ScrollTrigger.removeEventListener("refresh", measure);
  };
}

/** Olas entre secciones: una cuerda elástica que se levanta con la velocidad del scroll. */
function waves(lenis: Lenis) {
  const items = all<HTMLElement>("[data-ola]").map((el) => ({ el, paths: Array.from(el.querySelectorAll("path")), on: false }));
  if (!items.length) return () => {};
  const io = new IntersectionObserver((es) => es.forEach((e) => { const i = items.find((x) => x.el === e.target); if (i) i.on = e.isIntersecting; }));
  items.forEach((i) => io.observe(i.el));
  let force = 0;
  let speed = 0;
  const N = 9;
  const shape = (t: number, k: number, amp: number) => {
    const y = (i: number) => 62 + Math.sin(i * 0.95 + t * (0.9 + k * 0.5) + k * 2.1) * amp + Math.sin(i * 0.43 - t * 0.6) * amp * 0.55 - k * 16;
    const w = 1440 / N;
    let d = `M0 ${y(0).toFixed(1)}`;
    for (let i = 0; i < N; i++) d += `C${(w * (i + 0.5)).toFixed(0)} ${y(i).toFixed(1)} ${(w * (i + 0.5)).toFixed(0)} ${y(i + 1).toFixed(1)} ${(w * (i + 1)).toFixed(0)} ${y(i + 1).toFixed(1)}`;
    return `${d}V122H0Z`;
  };
  const tick = (time: number) => {
    speed += ((lenis.velocity || 0) - force) * 0.05;
    speed *= 0.86;
    force += speed;
    const amp = 13 + Math.min(26, Math.abs(force) * 0.9);
    for (const i of items) if (i.on) i.paths.forEach((p, n) => p.setAttribute("d", shape(time, i.paths.length - 1 - n, amp)));
  };
  gsap.ticker.add(tick);
  return () => {
    gsap.ticker.remove(tick);
    io.disconnect();
  };
}

export function createEngine(): Engine {
  const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1.05, anchors: { offset: -64 }, stopInertiaOnNavigate: true });
  lenis.on("scroll", ScrollTrigger.update);
  const raf = (t: number) => lenis.raf(t * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  const offCursor = createCursor();
  const offWater = createWater();

  const mount = (onReady: () => void) => {
    const wide = window.matchMedia("(min-width: 1024px) and (min-height: 520px)").matches;
    let clean: (() => void)[] = [];
    const ctx = gsap.context(() => {
      clean = tracks(wide);
      titles(0, 1);
    });
    // El resto se reparte en tareas cortas para no bloquear el primer toque
    const steps = [
      () => { ctx.add(() => { rises(); openings(); }); },
      ...[1, 5, 9, 13].map((n) => () => { ctx.add(() => titles(n, n < 13 ? n + 4 : undefined)); }),
      () => { ctx.add(photos); },
      () => {
        ctx.add(() => {
          words();
          stacks(wide);
          gsap.fromTo("[data-lectura]", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });
        });
      },
      () => { clean.push(ribbons(lenis), waves(lenis)); onReady(); },
    ];
    let pending = 0;
    const next = () => {
      steps.shift()?.();
      if (steps.length) pending = window.setTimeout(next, 0);
    };
    pending = window.setTimeout(next, 0);
    // El contenido puede crecer (fotos, desplegables): se recalculan las posiciones
    let t = 0;
    let last = document.body.offsetHeight;
    const ro = new ResizeObserver(() => {
      const h = document.body.offsetHeight;
      if (Math.abs(h - last) < 4) return;
      last = h;
      window.clearTimeout(t);
      t = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    ro.observe(document.body);
    return () => {
      window.clearTimeout(pending);
      window.clearTimeout(t);
      ro.disconnect();
      clean.forEach((f) => f());
      ctx.revert();
    };
  };

  return {
    lenis,
    mount,
    destroy: () => {
      offCursor();
      offWater();
      gsap.ticker.remove(raf);
      lenis.destroy();
    },
  };
}
