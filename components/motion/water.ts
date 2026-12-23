import { gsap } from "gsap";

const VERT = `#version 300 es
in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;

// Dónde hay agua. En los vídeos la máscara es una rejilla de instantes: vale lo que es agua en los dos más cercanos
const MASK = `float zona(vec4 t,vec2 p){return texture(m,t.xy+clamp(vec2(p.x,1.-p.y),.012,.988)*t.zw).r;}
float agua(vec2 p){return min(zona(t0,p),zona(t1,p));}`;

// Ecuación de onda en dos búferes: r = altura, g = altura anterior
const STEP = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D s,m;uniform vec2 px,a,b;uniform float asp,fuerza;uniform vec4 t0,t1;
float d(vec2 p,vec2 a,vec2 b){vec2 q=p-a,e=b-a;return length(q-e*clamp(dot(q,e)/max(dot(e,e),1e-6),0.,1.));}
${MASK}
void main(){vec2 c=texture(s,v).rg;
float n=texture(s,v+vec2(px.x,0.)).r+texture(s,v-vec2(px.x,0.)).r+texture(s,v+vec2(0.,px.y)).r+texture(s,v-vec2(0.,px.y)).r;
float h=(n*.5-c.g)*.972;vec2 k=vec2(asp,1.);
h+=fuerza*smoothstep(.055,0.,d(v*k,a*k,b*k));h*=smoothstep(.15,.7,agua(v));o=vec4(clamp(h,-1.,1.),c.r,0.,1.);}`;

const DRAW = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D s,i,m;uniform vec2 px;uniform float asp;uniform vec4 t0,t1;
${MASK}
void main(){float x=texture(s,v+vec2(px.x,0.)).r-texture(s,v-vec2(px.x,0.)).r;float y=texture(s,v+vec2(0.,px.y)).r-texture(s,v-vec2(0.,px.y)).r;
vec2 g=vec2(x,y)*agua(v);vec2 u=v+g*vec2(1./asp,1.)*.085;u=mix(v,u,smoothstep(.4,.9,agua(u)));u=clamp(u,.001,.999);u.y=1.-u.y;
vec3 c=texture(i,u).rgb;float l=dot(g,normalize(vec2(-.6,.8)));
c+=smoothstep(.02,.34,l)*.55;c*=1.-smoothstep(.02,.4,-l)*.35;o=vec4(c,1.);}`;

type Media = HTMLImageElement | HTMLVideoElement;
const sizeOf = (m: Media) => (m instanceof HTMLVideoElement ? [m.videoWidth, m.videoHeight] : [m.naturalWidth, m.naturalHeight]);

/**
 * Agua sobre el mar de las imágenes (nunca sobre personas, material, cielo o playa): un único lienzo WebGL que se coloca encima de la foto o el vídeo
 * que tiene el puntero y se retira cuando la superficie se calma. Sin GPU no hace nada.
 */
export function createWater() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => {};
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true });
  if (!gl || !gl.getExtension("EXT_color_buffer_float")) return () => {};
  gl.getExtension("OES_texture_float_linear");

  const program = (frag: string) => {
    const p = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, "p");
    gl.linkProgram(p);
    return p;
  };
  const step = program(STEP);
  const draw = program(DRAW);
  if (!gl.getProgramParameter(step, gl.LINK_STATUS) || !gl.getProgramParameter(draw, gl.LINK_STATUS)) return () => {};
  const u = (p: WebGLProgram, n: string) => gl.getUniformLocation(p, n);
  const loc = { s: u(step, "s"), px: u(step, "px"), a: u(step, "a"), b: u(step, "b"), asp: u(step, "asp"), f: u(step, "fuerza"), ds: u(draw, "s"), di: u(draw, "i"), dpx: u(draw, "px"), dasp: u(draw, "asp"), m: u(step, "m"), t0: u(step, "t0"), t1: u(step, "t1"), dm: u(draw, "m"), dt0: u(draw, "t0"), dt1: u(draw, "t1") };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const texture = (filter: number) => {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  const photo = texture(gl.LINEAR);
  const zone = texture(gl.LINEAR);
  const masks = new Map<string, HTMLImageElement>();
  /** La máscara de esa foto, si ya está cargada; si no, la pide para el siguiente movimiento. */
  const maskOf = (m: Media) => {
    const name = m.dataset.capa!;
    let img = masks.get(name);
    if (!img) {
      img = new Image();
      img.src = `/images/agua/${name}.webp`;
      masks.set(name, img);
    }
    return img.complete && img.naturalWidth ? img : null;
  };
  /** Posición y tamaño de los dos cuadros de la rejilla que rodean el instante actual. */
  const cells = (m: Media) => {
    if (!(m instanceof HTMLVideoElement) || !m.dataset.cuadros) return [[0, 0, 1, 1], [0, 0, 1, 1]];
    const [cols, rows, fps] = m.dataset.cuadros.split(",").map(Number);
    const last = Math.floor(m.duration * fps) - 1;
    const n = Math.min(last, Math.floor(m.currentTime * fps));
    return [n, Math.min(last, n + 1)].map((i) => [(i % cols) / cols, Math.floor(i / cols) / rows, 1 / cols, 1 / rows]);
  };
  const pool = [texture(gl.LINEAR), texture(gl.LINEAR)].map((tex) => ({ tex, fbo: gl.createFramebuffer()! }));

  let media: Media | null = null;
  let sim = [0, 0];
  let asp = 1;
  let calm = 0;
  let on = false;
  const now = { x: 0, y: 0 };
  const old = { x: 0, y: 0 };
  let push = 0;

  const detach = () => {
    on = false;
    media = null;
    canvas.remove();
  };
  const attach = (m: Media) => {
    const [w, h] = sizeOf(m);
    if (!w || !h) return;
    if (m instanceof HTMLImageElement && !m.complete) return;
    // La versión vertical del vídeo tiene otro encuadre y no lleva máscara
    if (m instanceof HTMLVideoElement && h > w) return;
    const mask = maskOf(m);
    if (!mask) return;
    media = m;
    asp = w / h;
    const box = m.getBoundingClientRect();
    const k = Math.min(1, (Math.max(box.width, box.height * asp) * Math.min(1.5, devicePixelRatio)) / w);
    canvas.width = Math.round(w * k);
    canvas.height = Math.round(h * k);
    sim = [Math.round(asp >= 1 ? 300 : 300 * asp), Math.round(asp >= 1 ? 300 / asp : 300)];
    for (const t of pool) {
      gl.bindTexture(gl.TEXTURE_2D, t.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, sim[0], sim[1], 0, gl.RG, gl.HALF_FLOAT, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    gl.bindTexture(gl.TEXTURE_2D, zone);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, mask);
    gl.bindTexture(gl.TEXTURE_2D, photo);
    if (m instanceof HTMLImageElement) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, m);
    canvas.className = m.className;
    canvas.setAttribute("aria-hidden", "true");
    Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", pointerEvents: "none", objectFit: "cover", objectPosition: getComputedStyle(m).objectPosition });
    m.after(canvas);
    on = true;
  };

  /** Del puntero a la textura, deshaciendo object-fit: cover y las transformaciones del marco. */
  const locate = (e: PointerEvent) => {
    const r = media!.getBoundingClientRect();
    const k = Math.max(r.width / asp, r.height);
    const [px, py] = getComputedStyle(media!).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
    now.x = (e.clientX - r.left - (r.width - k * asp) * px) / (k * asp);
    now.y = 1 - (e.clientY - r.top - (r.height - k) * py) / k;
  };

  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const host = (e.target as Element).closest?.("[data-agua]");
    const m = host?.querySelector<Media>("[data-capa]");
    if (!m) return;
    const fresh = m !== media;
    if (fresh) {
      detach();
      attach(m);
      if (!on) return;
    }
    locate(e);
    if (fresh) Object.assign(old, now);
    push = Math.min(0.42, 0.05 + Math.hypot(e.movementX, e.movementY) * 0.012);
    calm = 0;
  };

  const tick = () => {
    if (!on || !media) return;
    if (!media.isConnected || ++calm > 170) return detach();
    canvas.style.transform = media.style.transform;
    gl.useProgram(step);
    gl.viewport(0, 0, sim[0], sim[1]);
    gl.uniform2f(loc.px, 1 / sim[0], 1 / sim[1]);
    gl.uniform1f(loc.asp, asp);
    gl.uniform1i(loc.s, 0);
    gl.uniform1i(loc.m, 2);
    const [t0, t1] = cells(media);
    gl.uniform4fv(loc.t0, t0);
    gl.uniform4fv(loc.t1, t1);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, zone);
    gl.activeTexture(gl.TEXTURE0);
    for (let i = 0; i < 2; i++) {
      gl.uniform2f(loc.a, old.x, old.y);
      gl.uniform2f(loc.b, now.x, now.y);
      gl.uniform1f(loc.f, i ? 0 : push);
      gl.bindFramebuffer(gl.FRAMEBUFFER, pool[1].fbo);
      gl.bindTexture(gl.TEXTURE_2D, pool[0].tex);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      pool.reverse();
    }
    push *= 0.6;
    if (push < 0.01) push = 0;
    Object.assign(old, now);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(draw);
    gl.bindTexture(gl.TEXTURE_2D, pool[0].tex);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, photo);
    if (media instanceof HTMLVideoElement && media.readyState >= 2) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, media);
    gl.uniform1i(loc.ds, 0);
    gl.uniform1i(loc.di, 1);
    gl.uniform1i(loc.dm, 2);
    gl.uniform4fv(loc.dt0, t0);
    gl.uniform4fv(loc.dt1, t1);
    gl.uniform2f(loc.dpx, 1 / sim[0], 1 / sim[1]);
    gl.uniform1f(loc.dasp, asp);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.activeTexture(gl.TEXTURE0);
  };

  const lost = (e: Event) => { e.preventDefault(); detach(); window.removeEventListener("pointermove", move); };
  canvas.addEventListener("webglcontextlost", lost);
  gsap.ticker.add(tick);
  window.addEventListener("pointermove", move, { passive: true });
  return () => {
    gsap.ticker.remove(tick);
    window.removeEventListener("pointermove", move);
    canvas.removeEventListener("webglcontextlost", lost);
    detach();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
}
