import * as THREE from "three";
import { createRig } from "./rig";

export type GearPart = "sail" | "mast" | "boom" | "board" | "fin";

const PARTS: GearPart[] = ["sail", "mast", "boom", "board", "fin"];
/** Tramo de altura de cada pieza en el que se apoya su punto. */
const BAND: Record<GearPart, [number, number]> = { sail: [2.2, 2.5], mast: [3.7, 4.1], boom: [-9, 9], board: [-9, 9], fin: [-9, 9] };

function anchor(root: THREE.Object3D, part: GearPart): THREE.Vector3 {
  const mesh = root.getObjectByName(part) as THREE.Mesh;
  const pos = mesh.geometry.getAttribute("position");
  const box = new THREE.Box3();
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    if (v.y >= BAND[part][0] && v.y <= BAND[part][1]) box.expandByPoint(v);
  }
  box.getCenter(v);
  if (part === "board") v.set(box.max.x * 0.7, box.max.y, 0);
  return v;
}

export type Gear = { focus: (p: GearPart) => void; setRunning: (on: boolean) => void; resize: () => void; dispose: () => void };

/** Visor del equipo: se gira arrastrando y devuelve la posición en pantalla de cada pieza. */
export async function createGear(canvas: HTMLCanvasElement, still: boolean, onSpots: (s: Record<GearPart, [number, number]>) => void): Promise<Gear> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
  const key = new THREE.DirectionalLight("#fff4d8", 1.5);
  key.position.set(3, 6, 5);
  const back = new THREE.DirectionalLight("#ffffff", 0.7);
  back.position.set(-4, 4, -5);
  scene.add(key, back, new THREE.HemisphereLight("#ffffff", "#9fcbe4", 1.6));
  const rig = await createRig({ rider: false });
  rig.group.position.set(0.3, -2.05, 0);
  const turn = new THREE.Group();
  turn.add(rig.group);
  scene.add(turn);

  const meshes = Object.fromEntries(PARTS.map((k) => [k, rig.group.getObjectByName(k)!])) as Record<GearPart, THREE.Object3D>;
  const anchors = Object.fromEntries(PARTS.map((k) => [k, anchor(rig.group, k)])) as Record<GearPart, THREE.Vector3>;

  let angle = 2.2;
  let goal = 2.75;
  let time = 0;
  let last = 0;
  let raf = 0;
  let running = false;
  let drag: number | null = null;
  const v = new THREE.Vector3();

  const draw = (dt: number) => {
    time += dt;
    angle += (goal - angle) * Math.min(1, dt * 7 || 1);
    turn.rotation.y = angle;
    rig.setWind(14, time);
    renderer.render(scene, camera);
    const out = {} as Record<GearPart, [number, number]>;
    for (const k of PARTS) {
      v.copy(anchors[k]);
      meshes[k].localToWorld(v).project(camera);
      out[k] = [(v.x * 0.5 + 0.5) * 100, (-v.y * 0.5 + 0.5) * 100];
    }
    onSpots(out);
  };
  const place = () => {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.set(0, 0.5, w / h < 0.9 ? 12.4 : 10.6);
    camera.lookAt(0, 0.05, 0);
    camera.updateProjectionMatrix();
  };
  const loop = (now: number) => {
    if (!running) return;
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    draw(dt);
  };
  const down = (e: PointerEvent) => {
    drag = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (drag == null) return;
    goal += (e.clientX - drag) * 0.009;
    drag = e.clientX;
    if (!running) draw(0);
  };
  const up = () => (drag = null);
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);

  place();
  draw(0);

  return {
    focus(p) {
      const view: Record<GearPart, number> = { sail: 2.75, mast: 2.35, boom: 3.15, board: 2.15, fin: 2.95 };
      goal = view[p] + Math.round((goal - view[p]) / (Math.PI * 2)) * Math.PI * 2;
      if (!running) draw(0);
    },
    setRunning(on) {
      if (still || on === running) return;
      running = on;
      cancelAnimationFrame(raf);
      if (on) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    },
    resize() {
      place();
      draw(0);
    },
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      rig.dispose();
      renderer.dispose();
    },
  };
}
