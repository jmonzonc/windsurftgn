import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

export type Engine = { lenis: Lenis; mount: () => () => void; destroy: () => void };

gsap.registerPlugin(ScrollTrigger, SplitText);

const all = <T extends HTMLElement = HTMLElement>(q: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(q));

/** Titulares: las líneas suben inclinadas desde detrás de una máscara y se enderezan. */
function titles() {
  for (const el of all('[data-m="titulo"]')) {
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
    gsap.fromTo(s.words, { opacity: 0.45 }, { opacity: 1, stagger: 0.05, ease: "none", scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 45%", scrub: 0.6 } });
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

/** Cursor propio, botones con imán y tarjetas que se inclinan hacia el puntero. */
function pointer() {
  const root = document.querySelector<HTMLElement>("[data-cursor-raiz]");
  if (!root || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => {};
  const label = root.querySelector("b")!;
  const x = gsap.quickTo(root, "x", { duration: 0.45, ease: "power3" });
  const y = gsap.quickTo(root, "y", { duration: 0.45, ease: "power3" });
  let magnet: HTMLElement | null = null;
  let tilt: HTMLElement | null = null;
  gsap.set(root, { autoAlpha: 0 });
  let shown = false;
  const release = () => {
    if (magnet) gsap.to(magnet, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1,0.4)", overwrite: "auto" });
    magnet = null;
  };
  const flat = () => {
    if (tilt) gsap.to(tilt, { rotateX: 0, rotateY: 0, duration: 1, ease: "expo.out", overwrite: "auto" });
    tilt = null;
  };
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    if (!shown) {
      gsap.set(root, { x: e.clientX, y: e.clientY });
      gsap.to(root, { autoAlpha: 1, duration: 0.3 });
      shown = true;
    }
    x(e.clientX);
    y(e.clientY);
    const t = e.target as Element;
    const text = t.closest<HTMLElement>("[data-cursor]");
    if (text) label.textContent = text.dataset.cursor ?? "";
    root.dataset.e = text ? "texto" : t.closest("a,button,summary,label,select,input") ? "enlace" : "";
    const b = t.closest<HTMLElement>(".boton:not(.w-full)");
    if (b !== magnet) release();
    if (b) {
      magnet = b;
      const r = b.getBoundingClientRect();
      gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.22, y: (e.clientY - r.top - r.height / 2) * 0.32, duration: 0.5, ease: "power3", overwrite: "auto" });
    }
    const c = t.closest<HTMLElement>("[data-tilt]");
    if (c !== tilt) flat();
    if (c) {
      tilt = c;
      const r = c.getBoundingClientRect();
      gsap.to(c, { rotateY: ((e.clientX - r.left) / r.width - 0.5) * 9, rotateX: ((e.clientY - r.top) / r.height - 0.5) * -9, transformPerspective: 1100, duration: 0.6, ease: "power3", overwrite: "auto" });
    }
  };
  const leave = () => { root.dataset.e = ""; release(); flat(); };
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("click", leave);
  document.documentElement.addEventListener("pointerleave", leave);
  return () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("click", leave);
    document.documentElement.removeEventListener("pointerleave", leave);
  };
}

export function createEngine(): Engine {
  const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1.05, anchors: { offset: -76 }, stopInertiaOnNavigate: true });
  lenis.on("scroll", ScrollTrigger.update);
  const raf = (t: number) => lenis.raf(t * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  const offPointer = pointer();

  const mount = () => {
    const wide = window.matchMedia("(min-width: 1024px) and (min-height: 600px)").matches;
    let clean: (() => void)[] = [];
    const ctx = gsap.context(() => {
      clean = tracks(wide);
      titles();
      words();
      rises();
      photos();
      openings();
      stacks(wide);
      gsap.fromTo("[data-lectura]", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });
    });
    clean.push(ribbons(lenis));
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
      offPointer();
      gsap.ticker.remove(raf);
      lenis.destroy();
    },
  };
}
