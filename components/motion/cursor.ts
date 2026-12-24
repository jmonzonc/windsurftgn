import { gsap } from "gsap";

/** Qué forma toma el cursor según lo que tiene debajo. */
type Mode = "" | "abraza" | "disco" | "texto" | "ajusta" | "fuera";

const SNAP = "a,button,summary,[role=button],label,select";
const FIELD = "textarea,input[type=text],input[type=number],input[type=date]";

const modeOf = (t: Element): { mode: Mode; el?: HTMLElement; label?: string; icon?: string } => {
  if (t.closest("iframe")) return { mode: "fuera" };
  const field = t.closest<HTMLElement>(FIELD);
  if (field) return { mode: "texto" };
  if (t.closest("input[type=range]")) return { mode: "ajusta" };
  const own = t.closest<HTMLElement>("[data-cursor]");
  const snap = t.closest<HTMLElement>(SNAP);
  if (snap && (!own || (own !== snap && own.contains(snap)))) return { mode: "abraza", el: snap };
  if (own) return { mode: "disco", label: own.dataset.cursor, icon: own.dataset.icono ?? "flecha" };
  return { mode: "" };
};

/**
 * Cursor propio: una vela que marca el punto exacto sin retraso y se inclina con la velocidad,
 * y un halo que la sigue. El halo abraza botones y enlaces, se abre en un disco sobre las fotos,
 * y cambia en campos de texto y deslizadores.
 */
export function createCursor() {
  const root = document.querySelector<HTMLElement>("[data-cursor-raiz]");
  if (!root || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => {};
  const html = document.documentElement;
  const tip = root.querySelector<HTMLElement>("[data-punta]")!;
  const halo = root.querySelector<HTMLElement>("[data-halo]")!;
  const label = root.querySelector<HTMLElement>("[data-rotulo]")!;
  const wave = root.querySelector<HTMLElement>("[data-onda]")!;

  let mode: Mode = "fuera";
  let target: HTMLElement | null = null;
  let magnet: HTMLElement | null = null;
  let tilt: HTMLElement | null = null;
  let under: Element | null = null;
  let down = false;
  let dragging: Element | null = null;
  const m = { x: -100, y: -100 };
  const last = { x: -100, y: -100 };
  const h = { x: 0, y: 0, w: 0, h: 0, r: 0 };
  let lean = 0;

  const release = () => {
    if (magnet) gsap.to(magnet, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1,0.4)", overwrite: "auto" });
    magnet = null;
  };
  const flat = () => {
    if (tilt) gsap.to(tilt, { rotateX: 0, rotateY: 0, "--dx": 0, "--dy": 0, duration: 1.1, ease: "expo.out", overwrite: "auto" });
    tilt = null;
  };

  const read = (t: Element) => {
    under = t;
    const next = modeOf(t);
    if (next.mode === "disco") {
      label.textContent = next.label ?? "";
      root.dataset.icono = next.icon;
    }
    if (next.mode !== mode || next.el !== target) {
      if (mode === "fuera") Object.assign(h, { x: m.x, y: m.y, w: 0, h: 0 });
      mode = next.mode;
      target = next.el ?? null;
      root.dataset.e = mode;
    }
    root.dataset.tono = t.closest(".sobre-oscuro") ? "oscuro" : "claro";
  };

  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    html.dataset.puntero = "";
    m.x = e.clientX;
    m.y = e.clientY;
    // Al arrastrar un deslizador, lo que haya debajo del ratón no reacciona
    if (dragging) return;
    const t = e.target as Element;
    // Dentro del mapa manda el cursor del sistema
    if (t.tagName === "IFRAME") return leave();
    read(t);

    const b = t.closest<HTMLElement>(".boton:not(.w-full)");
    if (b !== magnet) release();
    if (b) {
      magnet = b;
      const r = b.getBoundingClientRect();
      gsap.to(b, { x: (m.x - r.left - r.width / 2) * 0.18, y: (m.y - r.top - r.height / 2) * 0.26, duration: 0.5, ease: "power3", overwrite: "auto" });
    }
    const c = t.closest<HTMLElement>("[data-tilt]");
    if (c !== tilt) flat();
    if (c) {
      tilt = c;
      const r = c.getBoundingClientRect();
      const dx = ((m.x - r.left) / r.width - 0.5) * 2;
      const dy = ((m.y - r.top) / r.height - 0.5) * 2;
      const turn = Number(c.dataset.tilt || 3.5);
      gsap.to(c, { rotateY: dx * turn, rotateX: -dy * turn, "--dx": dx, "--dy": dy, transformPerspective: 1200, duration: 0.7, ease: "power3", overwrite: "auto" });
    }
  };

  const tick = () => {
    if (html.dataset.puntero == null) return;
    const vx = m.x - last.x;
    last.x = m.x;
    last.y = m.y;
    lean += (gsap.utils.clamp(-26, 26, vx * 1.1) - lean) * 0.16;
    tip.style.transform = `translate3d(${m.x}px,${m.y}px,0) rotate(${lean.toFixed(2)}deg) scale(${down ? 0.86 : 1})`;

    let to = { x: m.x, y: m.y, w: 0, h: 0, r: 99 };
    if (mode === "abraza" && target?.isConnected) {
      const r = target.getBoundingClientRect();
      if (r.width < 420 && r.height < 120) {
        const radius = parseFloat(getComputedStyle(target).borderTopLeftRadius) || 0;
        const pad = target.classList.contains("boton") ? 7 : 5;
        const side = radius ? pad : 11;
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        to = { x: cx + (m.x - cx) * 0.06, y: cy + (m.y - cy) * 0.06, w: r.width + side * 2, h: r.height + pad * 2, r: Math.min((r.height + pad * 2) / 2, radius ? radius + pad : 14) };
      } else to = { ...to, w: 46, h: 46 };
    } else if (mode === "disco") to = { ...to, w: 92, h: 92 };
    else if (mode === "ajusta") to = { ...to, w: 84, h: 44 };
    if (down) { to.w *= 0.93; to.h *= 0.93; }
    const k = mode === "disco" ? 0.24 : 0.2;
    for (const p of ["x", "y", "w", "h", "r"] as const) h[p] += (to[p] - h[p]) * k;
    halo.style.width = `${h.w.toFixed(1)}px`;
    halo.style.height = `${h.h.toFixed(1)}px`;
    halo.style.borderRadius = `${h.r.toFixed(1)}px`;
    halo.style.transform = `translate3d(${(h.x - h.w / 2).toFixed(1)}px,${(h.y - h.h / 2).toFixed(1)}px,0)`;
  };

  const press = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    down = true;
    dragging = (e.target as Element).closest("input[type=range], [data-arrastra]");
    gsap.fromTo(wave, { x: m.x, y: m.y, scale: 0.2, opacity: 0.9 }, { scale: 1, opacity: 0, duration: 0.75, ease: "expo.out", overwrite: true });
  };
  const lift = () => { down = false; dragging = null; };
  const leave = () => { delete html.dataset.puntero; mode = "fuera"; release(); flat(); };
  const click = () => { release(); if (mode === "disco") { mode = ""; root.dataset.e = ""; } };
  // Al hacer scroll el puntero no se mueve, pero lo que hay debajo sí
  let queued = 0;
  const scroll = () => {
    if (queued || html.dataset.puntero == null) return;
    queued = window.setTimeout(() => {
      queued = 0;
      const t = document.elementFromPoint(m.x, m.y);
      if (t && t !== under) read(t);
    }, 90);
  };

  gsap.ticker.add(tick);
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("pointerdown", press, { passive: true });
  window.addEventListener("pointerup", lift, { passive: true });
  window.addEventListener("pointercancel", lift, { passive: true });
  window.addEventListener("click", click);
  window.addEventListener("scroll", scroll, { passive: true });
  html.addEventListener("pointerleave", leave);
  return () => {
    leave();
    gsap.ticker.remove(tick);
    window.clearTimeout(queued);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerdown", press);
    window.removeEventListener("pointerup", lift);
    window.removeEventListener("pointercancel", lift);
    window.removeEventListener("click", click);
    window.removeEventListener("scroll", scroll);
    html.removeEventListener("pointerleave", leave);
  };
}
