import * as THREE from "three";
import { BRAND } from "@/lib/brand";

export const PALETTE = {
  negre: BRAND.negre,
  carpa: BRAND.carpa,
  llarga: "#171614",
  celeste: "#FFFFFF",
  arena: BRAND.arena,
} as const;

// Símbolo simple de la marca (marca/logo/simbolo-simple-negre.svg)
const MARK =
  "M487.5 257.6Q441.2 259.4 396.3 266.5Q362.3 271.8 324.5 281Q302.2 286.4 261.3 297.7Q238 304.1 219.7 308.8C246.2 183.1 319.9 71.4 445.1 10.2C477.4 88.5 492.5 172 487.5 257.6ZM133.1 226.9Q147.1 240.6 159 256.2C167 266.7 174.2 277.8 180.8 289.5C187.2 301.2 193.1 313.7 198.1 326.6C203.3 339.5 207.6 353.1 211.3 367.2C214.9 381.3 218.9 395.7 222.8 410.8C224.6 417.5 226.3 424.3 228 431.2C241.7 424 255.1 415.3 268.3 405.1C338.2 349.6 410.2 324.9 486.3 329C482.2 368.1 469.8 396.9 449.3 425.7C395.7 423.6 355.1 442.7 313.4 462.2C271.8 481.8 229.1 501.8 171.6 501.8C107.9 501.8 56.4 477.1 23.5 425.7C75.5 454.1 126.7 461.7 175.4 450.8C175.6 440.2 175.1 429.9 174 420C172.4 406.2 169.7 393.3 165.3 381.3C160.9 369.4 156.1 358.2 150.7 347.8C145.4 337.5 139.5 328 133.3 319.1C127 310.3 120.3 302.2 113.2 294.9C106.2 287.5 98.7 280.8 90.9 274.8C77.7 263.2 76.4 243 88 229.8C99.7 216.5 119.8 215.3 133.1 226.9ZM75 115.1C103.4 115.1 126.4 138.1 126.4 166.5C126.4 194.9 103.4 218 75 218C46.6 218 23.5 194.9 23.5 166.5C23.5 138.1 46.6 115.1 75 115.1Z";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const MAST_BASE = V(0, 0.2, 0);
const BETA = 0.52;
const CHORD = V(-Math.cos(BETA), 0, Math.sin(BETA));
const LEE = V(Math.sin(BETA), 0, Math.cos(BETA));
const LUFF = 4.35;

const mastPoint = (h: number) => {
  const bend = Math.sin(Math.min(h, 1) * Math.PI) * 0.1 + h * h * 0.34;
  return V(-0.16 * h - bend, MAST_BASE.y + h * LUFF, 0.14 * h + 0.5 * h * h);
};

const chordAt = (h: number) => {
  const pts: [number, number][] = [
    [0, 0.55], [0.12, 1.25], [0.26, 1.72], [0.4, 1.68], [0.55, 1.42], [0.7, 1.08], [0.84, 0.72], [0.95, 0.42], [1, 0.2],
  ];
  for (let i = 1; i < pts.length; i++) {
    const [h0, c0] = pts[i - 1];
    const [h1, c1] = pts[i];
    if (h <= h1) {
      const t = (h - h0) / (h1 - h0);
      return c0 + (c1 - c0) * (t * t * (3 - 2 * t) * 0.5 + t * 0.5);
    }
  }
  return 0.2;
};

const sailPoint = (u: number, h: number, out: THREE.Vector3, belly = 1) => {
  const m = mastPoint(h);
  const c = chordAt(h);
  const twist = h * 0.34;
  const depth = belly * c * 0.13 * Math.sin(Math.PI * Math.pow(u, 0.62));
  const cx = CHORD.x * Math.cos(twist) + LEE.x * Math.sin(twist);
  const cz = CHORD.z * Math.cos(twist) + LEE.z * Math.sin(twist);
  const rise = -0.1 * u * (1 - h) + 0.12 * u * h;
  return out.set(m.x + cx * c * u + LEE.x * depth, m.y + rise + (h < 0.12 ? u * 0.34 * (1 - h / 0.12) : 0), m.z + cz * c * u + LEE.z * depth);
};

function sailTexture() {
  const W = 1024;
  const H = 2048;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const g = cv.getContext("2d")!;
  const y = (h: number) => H * (1 - h);

  g.fillStyle = PALETTE.carpa;
  g.fillRect(0, 0, W, H);

  // Ventana de monofilm: deja ver el mar a través de la vela
  g.fillStyle = "#dff5f0";
  g.beginPath();
  g.moveTo(W * 0.09, y(0.36));
  g.lineTo(W, y(0.385));
  g.lineTo(W, y(0.555));
  g.lineTo(W * 0.09, y(0.5));
  g.closePath();
  g.fill();

  // Franja baja en blanco
  g.fillStyle = PALETTE.celeste;
  g.beginPath();
  g.moveTo(0, y(0.355));
  g.lineTo(W, y(0.38));
  g.lineTo(W, H);
  g.lineTo(0, H);
  g.closePath();
  g.fill();

  g.fillStyle = PALETTE.negre;
  g.fillRect(0, 0, W * 0.09, H);
  g.beginPath();
  g.moveTo(0, y(0.135));
  g.lineTo(W, y(0.06));
  g.lineTo(W, H);
  g.lineTo(0, H);
  g.closePath();
  g.fill();

  g.save();
  g.translate(W * 0.31, y(0.75));
  g.scale(0.9, 0.62);
  g.fillStyle = PALETTE.negre;
  g.fill(new Path2D(MARK));
  g.restore();

  g.lineCap = "round";
  for (const h of [0.2, 0.35, 0.5, 0.635, 0.77, 0.89]) {
    g.strokeStyle = "rgba(0,0,0,.85)";
    g.lineWidth = 13;
    g.beginPath();
    g.moveTo(0, y(h));
    g.lineTo(W, y(h + 0.03));
    g.stroke();
    g.fillStyle = PALETTE.negre;
    g.fillRect(W * 0.95, y(h + 0.03) - 16, W * 0.05, 32);
  }
  g.strokeStyle = "rgba(0,0,0,.28)";
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(W * 0.58, y(0.2));
  g.lineTo(W * 0.6, y(0.95));
  g.stroke();

  // Pliegues y paneles: sombra suave entre sables
  const hs = [0, 0.2, 0.35, 0.5, 0.635, 0.77, 0.89, 1];
  for (let i = 1; i < hs.length; i++) {
    const gr = g.createLinearGradient(0, y(hs[i]), 0, y(hs[i - 1]));
    gr.addColorStop(0, "rgba(60,60,40,.16)");
    gr.addColorStop(0.35, "rgba(255,255,255,.1)");
    gr.addColorStop(1, "rgba(60,60,40,.05)");
    g.fillStyle = gr;
    g.fillRect(0, y(hs[i]), W, y(hs[i - 1]) - y(hs[i]));
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function sailGeometry() {
  const NU = 22;
  const NV = 56;
  const pos = new Float32Array((NU + 1) * (NV + 1) * 3);
  const uv = new Float32Array((NU + 1) * (NV + 1) * 2);
  const idx: number[] = [];
  const p = V(0, 0, 0);
  for (let j = 0; j <= NV; j++)
    for (let i = 0; i <= NU; i++) {
      const k = j * (NU + 1) + i;
      sailPoint(i / NU, j / NV, p);
      p.toArray(pos, k * 3);
      uv[k * 2] = i / NU;
      uv[k * 2 + 1] = j / NV;
      if (i < NU && j < NV) idx.push(k, k + 1, k + NU + 1, k + 1, k + NU + 2, k + NU + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function boardGeometry() {
  const NX = 60;
  const NA = 28;
  const L = 2.5;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= NX; i++) {
    const t = i / NX;
    const x = -1.62 + t * L;
    const w = 0.345 * Math.pow(Math.sin(Math.PI * Math.pow(0.12 + t * 0.88, 1.12)), 0.52) * (t > 0.995 ? 0.05 : 1);
    const rocker = 0.2 * Math.pow(Math.max(0, (t - 0.62) / 0.38), 2.2) + 0.02 * Math.pow(1 - t, 3);
    const th = 0.062 * Math.pow(Math.sin(Math.PI * Math.min(0.96, Math.max(0.05, 0.08 + t * 0.88))), 0.42);
    for (let a = 0; a <= NA; a++) {
      const an = (a / NA) * Math.PI * 2;
      const c = Math.cos(an);
      const s = Math.sin(an);
      const z = Math.sign(c) * Math.pow(Math.abs(c), 0.72) * w;
      const y = Math.sign(s) * Math.pow(Math.abs(s), 0.7) * th * (s > 0 ? 1 : 0.8);
      pos.push(x, 0.1 + rocker + y, z);
      uv.push(t, s > 0 ? 0.5 + (z / 0.345) * 0.24 + 0.25 - 0.25 : 1.5);
      if (i < NX && a < NA) {
        const k = i * (NA + 1) + a;
        idx.push(k, k + 1, k + NA + 1, k + 1, k + NA + 2, k + NA + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function boardTexture() {
  const cv = document.createElement("canvas");
  cv.width = 1024;
  cv.height = 512;
  const g = cv.getContext("2d")!;
  g.fillStyle = PALETTE.arena;
  g.fillRect(0, 0, 1024, 512);
  g.fillStyle = "#20444b";
  g.beginPath();
  g.roundRect(120, 150, 430, 212, 60);
  g.fill();
  g.fillStyle = PALETTE.carpa;
  g.beginPath();
  g.moveTo(1024, 0);
  g.lineTo(820, 0);
  g.quadraticCurveTo(760, 256, 860, 512);
  g.lineTo(1024, 512);
  g.fill();
  g.fillStyle = PALETTE.llarga;
  g.fillRect(0, 0, 60, 512);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

async function loadRider(url: string) {
  const buf = await (await fetch(url)).arrayBuffer();
  const [nv, ni] = new Uint32Array(buf, 0, 2);
  const q = new Int16Array(buf, 8, nv * 3);
  const normalAt = 8 + Math.ceil((nv * 6) / 4) * 4;
  const pos = new Float32Array(nv * 3);
  for (let i = 0; i < nv * 3; i++) pos[i] = (q[i] / 32767) * 2;
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const packed = new THREE.InterleavedBuffer(new Int8Array(buf, normalAt, nv * 4), 4);
  g.setAttribute("normal", new THREE.InterleavedBufferAttribute(packed, 3, 0, true));
  g.setAttribute("aMat", new THREE.BufferAttribute(new Int8Array(buf, normalAt + nv * 4, nv * 4), 4, true));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, normalAt + nv * 8, ni), 1));

  const mat = new THREE.MeshStandardMaterial({ roughness: 0.6 });
  mat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec4 aMat;varying vec4 vMat;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvMat=aMat;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec4 vMat;").replace(
      "#include <color_fragment>",
      `vec4 e=fwidth(vMat)+1e-4;
      vec3 c=vec3(.0045,.045,.058);
      c=mix(c,vec3(.003,.2,.21),1.-smoothstep(-e.w,e.w,vMat.w));
      c=mix(c,vec3(1.,.64,.014),1.-smoothstep(-e.x,e.x,vMat.x));
      c=mix(c,vec3(.56,.25,.12),1.-smoothstep(-e.y,e.y,vMat.y));
      c=mix(c,vec3(.022,.011,.006),1.-smoothstep(-e.z,e.z,vMat.z));
      diffuseColor.rgb=c;`
    );
  };
  return new THREE.Mesh(g, mat);
}

const tube = (pts: THREE.Vector3[], r: number, mat: THREE.Material, seg = 40) =>
  new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 10), mat);

export type Rig = {
  group: THREE.Group;
  sail: THREE.Group;
  setWind: (knots: number, time: number) => void;
  dispose: () => void;
};

export async function createRig({ rider: withRider = true } = {}): Promise<Rig> {
  const group = new THREE.Group();
  const upper = new THREE.Group();
  const sail = new THREE.Group();
  upper.position.y = 0;

  const dark = new THREE.MeshStandardMaterial({ color: "#0a2a3d", roughness: 0.42, metalness: 0.1 });

  const board = new THREE.Mesh(boardGeometry(), new THREE.MeshStandardMaterial({ map: boardTexture(), roughness: 0.4 }));
  board.name = "board";
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0);
  finShape.quadraticCurveTo(-0.05, -0.24, -0.2, -0.36);
  finShape.quadraticCurveTo(-0.2, -0.12, -0.2, 0);
  const fin = new THREE.Mesh(new THREE.ExtrudeGeometry(finShape, { depth: 0.01, bevelEnabled: false }), dark);
  fin.position.set(-1.3, 0.07, -0.005);
  const joint = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.055, 0.12, 14), dark);
  joint.position.set(0, 0.2, 0);
  fin.name = "fin";
  group.add(board, fin, joint);

  const sailUniforms = { uTime: { value: 0 }, uWind: { value: 12 } };
  const sailMat = new THREE.MeshStandardMaterial({ map: sailTexture(), roughness: 0.5, side: THREE.DoubleSide, transparent: true });
  sailMat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, sailUniforms);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uTime;uniform float uWind;varying vec2 vS;")
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vS = uv;
        float slack = 1.0 - smoothstep(3.0, 13.0, uWind);
        float belly = sin(3.14159*pow(uv.x,.62));
        float full = mix(-.12, .1, smoothstep(2.0, 24.0, uWind));
        vec3 lee = vec3(${LEE.x.toFixed(4)},0.,${LEE.z.toFixed(4)});
        float flap = sin(uv.x*9. - uTime*(5.+uWind*.35) + uv.y*7.)*uv.x*uv.x*(.012 + .05*slack);
        transformed += lee*(belly*full + flap);`
      );
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vS;")
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        float win = step(.42, diffuseColor.b)*step(.45, diffuseColor.r)*step(diffuseColor.r, .9);
        diffuseColor.a = mix(1., .42, win);`
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        totalEmissiveRadiance += diffuseColor.rgb * .26;`
      );
  };
  const cloth = new THREE.Mesh(sailGeometry(), sailMat);
  cloth.name = "sail";
  sail.add(cloth);

  const mastPts = Array.from({ length: 14 }, (_, i) => mastPoint(-0.005 + (i / 13) * 1.01));
  const mast = tube(mastPts, 0.026, dark, 60);
  mast.name = "mast";
  sail.add(mast);

  const boomPts = (side: number) =>
    Array.from({ length: 9 }, (_, i) => {
      const t = i / 8;
      const p = mastPoint(0.3).add(CHORD.clone().multiplyScalar(-0.06 + t * 1.86));
      p.y = 1.5 + 0.03 * t;
      const bow = Math.sin(Math.PI * Math.pow(t, 0.7)) * 0.24 * side;
      return p.add(LEE.clone().multiplyScalar(bow));
    });
  const boomMat = new THREE.MeshStandardMaterial({ color: "#0d2230", roughness: 0.7 });
  const boomA = tube(boomPts(-1), 0.017, boomMat);
  const boomB = tube(boomPts(1), 0.017, boomMat);
  boomA.name = "boom";
  sail.add(boomA, boomB);

  upper.add(sail);
  if (withRider) upper.add(await loadRider("/3d/rider.bin"));
  group.add(upper);

  return {
    group,
    sail,
    setWind(knots, time) {
      sailUniforms.uTime.value = time;
      sailUniforms.uWind.value = knots;
      const pull = Math.min(1, knots / 26);
      upper.position.set(0, 0.17, 0);
      upper.children.forEach((c) => c.position.set(0, -0.17, 0));
      upper.rotation.x = -0.02 - pull * 0.2 + Math.sin(time * 0.9) * 0.02;
      upper.rotation.z = Math.sin(time * 0.6) * 0.012;
    },
    dispose() {
      group.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        m.geometry.dispose();
        const mat = m.material as THREE.MeshStandardMaterial;
        mat.map?.dispose();
        mat.dispose();
      });
    },
  };
}
