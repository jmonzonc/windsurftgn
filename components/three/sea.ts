import * as THREE from "three";
import { createRig } from "./rig";

type Wave = [dirX: number, dirZ: number, length: number, amp: number, steep: number];
const WAVES: Wave[] = [
  [0.86, 0.5, 13, 0.2, 0.55],
  [0.6, 0.8, 7.3, 0.105, 0.6],
  [0.98, -0.2, 4.1, 0.055, 0.6],
  [0.3, 0.95, 2.5, 0.032, 0.5],
];
const TAU = Math.PI * 2;

const swell = (knots: number) => 0.22 + Math.pow(Math.min(knots, 32) / 17, 1.35) * 0.92;

function waveHeight(x: number, z: number, t: number, k: number) {
  let y = 0;
  for (const [dx, dz, l, a] of WAVES) {
    const w = TAU / l;
    y += a * k * Math.sin(w * (dx * x + dz * z) - Math.sqrt(9.8 * w) * t);
  }
  return y;
}

const NOISE = /* glsl */ `
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vnoise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
`;

const SKY = /* glsl */ `
uniform vec3 uSun;
vec3 sky(vec3 d){
  float h=max(d.y,0.);
  vec3 c=mix(vec3(.93,.965,.95),vec3(.62,.87,.98),smoothstep(0.,.26,h));
  c=mix(c,vec3(.20,.62,.90),smoothstep(.14,.85,h));
  float s=max(dot(d,uSun),0.);
  c=mix(c,vec3(1.,.955,.83),pow(s,5.)*.55+pow(s,40.)*.4);
  return c;
}
`;

const waveGLSL = WAVES.map(
  ([dx, dz, l, a, q]) => `
  { vec2 d=vec2(${dx.toFixed(3)},${dz.toFixed(3)}); float w=${(TAU / l).toFixed(5)}; float a=${a.toFixed(4)}*uSwell;
    float ph=w*dot(d,p)-${Math.sqrt((9.8 * TAU) / l).toFixed(5)}*uTime; float s=sin(ph),c=cos(ph);
    o.y+=a*s; o.xz-=d*a*${q.toFixed(2)}*-c; g+=d*w*a*c; cr+=a*w*${q.toFixed(2)}*s; }`
).join("");

export type SeaOptions = {
  canvas: HTMLCanvasElement;
  wind: number;
  frozen?: boolean;
  onReady?: () => void;
};

export type Sea = {
  setWind: (knots: number) => void;
  setPointer: (x: number, y: number) => void;
  setRunning: (on: boolean) => void;
  resize: () => void;
  renderAt: (time: number) => void;
  dispose: () => void;
};

export async function createSea({ canvas, wind, frozen, onReady }: SeaOptions): Promise<Sea> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  // Sin GPU cada fotograma bloquea la página: se queda la imagen fija
  const gl = renderer.getContext();
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const gpu = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  if (!frozen && /swiftshader|llvmpipe|software|basic render/i.test(gpu)) {
    renderer.dispose();
    throw new Error("Sin aceleración gráfica");
  }
  renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 900);
  const sun = new THREE.Vector3(0.62, 0.36, 0.7).normalize();

  const shared = {
    uTime: { value: 0 },
    uSwell: { value: swell(wind) },
    uWind: { value: wind },
    uSun: { value: sun },
  };

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(600, 32, 20),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: shared,
      vertexShader: `varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 vD;uniform float uTime;${NOISE}${SKY}
      void main(){vec3 d=normalize(vD);vec3 c=sky(d);
        vec2 q=d.xz/max(d.y+.12,.05);
        float cl=smoothstep(.5,.86,fbm(q*vec2(.55,1.5)+uTime*.004));
        c=mix(c,vec3(1.),cl*.5*smoothstep(.02,.2,d.y));
        // Costa de pinos de Platja Llarga en el horizonte
        float an=atan(d.z,d.x);
        float ridge=.009+.009*vnoise(vec2(an*7.,1.))+.005*vnoise(vec2(an*60.,2.))+.004*vnoise(vec2(an*210.,3.));
        ridge*=smoothstep(.02,.34,an);
        float land=smoothstep(ridge+.0012,ridge-.0008,d.y);
        vec3 pine=mix(vec3(.30,.50,.45),vec3(.42,.62,.55),vnoise(vec2(an*120.,d.y*600.)));
        vec3 sand=vec3(.93,.86,.70);
        vec3 coast=mix(sand,pine,smoothstep(.0035,.006,d.y));
        c=mix(c,mix(coast,vec3(.80,.92,.90),.34),land*step(.002,ridge));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`.replace("#include <colorspace_fragment>", ""),
    })
  );
  scene.add(dome);

  // Malla polar: densa junto a la tabla, abierta hacia el horizonte
  const RINGS = 230;
  const SEG = 260;
  const pos = new Float32Array((RINGS + 1) * (SEG + 1) * 3);
  const idx = new Uint32Array(RINGS * SEG * 6);
  for (let r = 0, k = 0, m = 0; r <= RINGS; r++)
    for (let a = 0; a <= SEG; a++, k++) {
      const rad = 0.02 + 60 * Math.pow(r / RINGS, 2.1) + (r > RINGS - 14 ? Math.pow((r - RINGS + 14) / 14, 2) * 480 : 0);
      const an = (a / SEG) * TAU;
      pos[k * 3] = Math.cos(an) * rad;
      pos[k * 3 + 2] = Math.sin(an) * rad;
      if (r < RINGS && a < SEG) {
        idx.set([k, k + SEG + 1, k + 1, k + 1, k + SEG + 1, k + SEG + 2], m);
        m += 6;
      }
    }
  const seaGeo = new THREE.BufferGeometry();
  seaGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  seaGeo.setIndex(new THREE.BufferAttribute(idx, 1));
  const seaUniforms = { ...shared, uTravel: { value: 0 }, uShadow: { value: new THREE.Vector2(0.5, 0.6) } };
  const water = new THREE.Mesh(
    seaGeo,
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: seaUniforms,
      vertexShader: `uniform float uTime,uSwell,uTravel;varying vec3 vW;varying vec2 vG;varying float vC;varying vec2 vB;
      void main(){vec3 o=vec3(position.x,0.,position.z);vec2 p=position.xz+vec2(uTravel,0.);vec2 g=vec2(0.);float cr=0.;
        float far=smoothstep(140.,30.,length(position.xz));
        ${waveGLSL}
        vec2 flat_=position.xz; o=mix(vec3(flat_.x,0.,flat_.y),o,far); g*=far; cr*=far;
        vB=position.xz; vG=g; vC=cr; vW=o; gl_Position=projectionMatrix*viewMatrix*vec4(o,1.);}`,
      fragmentShader: `uniform float uTime,uSwell,uWind,uTravel;uniform vec2 uShadow;varying vec3 vW;varying vec2 vG;varying float vC;varying vec2 vB;
      ${NOISE}${SKY}
      vec2 rip(vec2 p,float s){float e=.12;float a=fbm(p);return vec2(fbm(p+vec2(e,0.))-a,fbm(p+vec2(0.,e))-a)/e*s;}
      void main(){
        vec3 V=normalize(cameraPosition-vW); float dist=length(cameraPosition-vW);
        vec2 p=vB+vec2(uTravel,0.);
        float near=exp(-dist*.028);
        float chop=.10+uWind*.0085;
        vec2 g=vG+rip(p*1.3+vec2(uTime*.35,uTime*.2),chop*1.1)*(.25+.75*near)+rip(p*4.4-vec2(uTime*.5,-uTime*.6),chop*.62)*near;
        vec3 N=normalize(vec3(-g.x,1.,-g.y));
        float nv=max(dot(N,V),0.02);
        float F=.025+.86*pow(1.-nv,4.2);
        vec3 R=reflect(-V,N); R.y=abs(R.y);
        vec3 deep=vec3(.01,.27,.43), mid=vec3(.02,.46,.62), shal=vec3(.20,.78,.86);
        float lift=clamp(vC*1.7+.42,0.,1.);
        vec3 body=mix(deep,mid,smoothstep(.1,.6,lift));
        body=mix(body,shal,smoothstep(.5,1.,lift)*(.35+.65*pow(max(dot(-V,uSun),0.),1.5)));
        body=mix(body,mid*1.12,smoothstep(20.,120.,dist)*.6);
        vec3 c=mix(body,sky(R)*.96,F);
        float gl=pow(max(dot(R,uSun),0.),220.)*1.6+pow(max(dot(R,uSun),0.),26.)*.12;
        c+=vec3(1.,.95,.78)*gl;
        // Sombra de la vela sobre el agua
        vec2 sh=(vB-uShadow)*mat2(.86,.5,-.5,.86); c*=1.-.32*exp(-dot(sh*vec2(.75,1.5),sh*vec2(.75,1.5)));
        // Espuma: crestas con viento y estela de la tabla
        float n=fbm(p*2.6+vec2(uTime*.12,0.)); float n2=vnoise(p*13.);
        float white=smoothstep(12.,26.,uWind);
        float crest=smoothstep(.36-.15*white,.62-.12*white,vC+(n-.5)*.55)*white;
        float speed=smoothstep(3.,20.,uWind);
        float back=-vB.x-1.25;
        float core=exp(-pow(vB.y/(.2+max(back,0.)*.055),2.))*smoothstep(-.25,.25,back)*exp(-max(back,0.)*.1);
        float arm=max(-vB.x+.35,0.);
        float vee=exp(-pow((abs(vB.y)-.27-arm*.24)/(.05+arm*.075),2.))*smoothstep(0.,.5,arm)*exp(-arm*.24);
        float hug=exp(-pow((abs(vB.y)-.37)/.1,2.))*smoothstep(.55,-.1,vB.x)*smoothstep(-1.7,-1.1,vB.x);
        float wake=(core*1.15+vee*1.1+hug*.9)*speed;
        float foam=clamp(smoothstep(.42,.8,wake*(.5+n*1.15)+n2*.16*wake)+crest*.85,0.,1.);
        foam*=.72+.28*n2;
        c=mix(c,vec3(.965,.99,.98),foam*(.4+.6*near));
        float haze=smoothstep(40.,430.,dist); c=mix(c,vec3(.79,.92,.96),haze*.82);
        gl_FragColor=vec4(c,1.);}`,
    })
  );
  water.frustumCulled = false;
  scene.add(water);

  // El color ya sale en sRGB desde los shaders; los materiales PBR se convierten solos
  const key = new THREE.DirectionalLight("#fff4d8", 2.2);
  key.position.set(-3, 5, -4);
  const rim = new THREE.DirectionalLight("#fff0c4", 1.6);
  rim.position.copy(sun).multiplyScalar(10);
  scene.add(key, rim, new THREE.HemisphereLight("#e2f4fd", "#0b6590", 1.9));

  const rig = await createRig();
  scene.add(rig.group);

  // Rociones a popa y en la aleta
  const DROPS = 420;
  const seeds = new Float32Array(DROPS * 4);
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < DROPS * 4; i++) seeds[i] = rnd();
  const dropGeo = new THREE.BufferGeometry();
  dropGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(DROPS * 3), 3));
  dropGeo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
  const dropUniforms = { ...shared, uPx: { value: 1 } };
  const drops = new THREE.Points(
    dropGeo,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: dropUniforms,
      vertexShader: `uniform float uTime,uWind,uPx;attribute vec4 aSeed;varying float vA;
      void main(){float sp=smoothstep(7.,22.,uWind);float t=fract(aSeed.x+uTime*(.9+aSeed.y*.7));
        float side=aSeed.z<.5?-1.:1.;
        vec3 v=vec3(-1.7-aSeed.y*1.9,1.0+aSeed.w*1.7,side*(.25+aSeed.y*1.05));
        vec3 q=vec3(-.35-aSeed.w*1.1,.1,side*.34)+v*t*(.35+.65*sp)+vec3(0.,-2.9*t*t*(.4+.6*sp),0.);
        vA=sp*(1.-t)*smoothstep(0.,.08,t)*step(aSeed.y,.25+sp*.75);
        vec4 mv=modelViewMatrix*vec4(q,1.);gl_PointSize=uPx*(16.+aSeed.w*34.)*(.5+t)/-mv.z;gl_Position=projectionMatrix*mv;}`,
      fragmentShader: `varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,1.,1.,smoothstep(.5,.05,d)*vA*.9);}`,
    })
  );
  drops.frustumCulled = false;
  rig.group.add(drops);

  let target = wind;
  let current = wind;
  let time = 0;
  let travel = 0;
  let running = false;
  let last = 0;
  let raf = 0;
  let portrait = false;
  let quality = 1;
  let frames = 0;
  let spent = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  const place = () => {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    const dpr = Math.min(window.devicePixelRatio || 1, w < 800 ? 1.6 : 1.5) * quality;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    dropUniforms.uPx.value = dpr * (h / 700);
    camera.aspect = w / h;
    portrait = camera.aspect < 0.95;
    camera.clearViewOffset();
    // Encuadre: vela a la derecha en horizontal, abajo en vertical
    if (portrait) camera.setViewOffset(w, h, -w * 0.14, -h * 0.105, w, h);
    else camera.setViewOffset(w, h, -w * 0.2, h * 0.012, w, h);
    camera.fov = portrait ? 60 : 38;
    camera.updateProjectionMatrix();
  };

  const draw = (dt: number) => {
    current += (target - current) * Math.min(1, dt * 1.6);
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 2.5);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 2.5);
    time += dt;
    travel += dt * (0.4 + current * 0.2);
    const k = swell(current);
    shared.uTime.value = time;
    shared.uSwell.value = k;
    shared.uWind.value = current;
    seaUniforms.uTravel.value = travel;

    const y0 = waveHeight(travel, 0, time, k);
    const bow = waveHeight(travel + 0.9, 0, time, k);
    const stern = waveHeight(travel - 1.3, 0, time, k);
    const lee = waveHeight(travel, 0.4, time, k);
    const wwd = waveHeight(travel, -0.4, time, k);
    const plane = Math.min(1, current / 22);
    rig.group.position.y = (y0 + bow + stern) / 3 + plane * 0.03;
    rig.group.rotation.z = Math.atan2(bow - stern, 2.2) * 0.75 + plane * 0.045;
    rig.group.rotation.x = -Math.atan2(lee - wwd, 0.8) * 0.5 - pointer.x * 0.05;
    rig.setWind(current, time);

    const cx = -8.6 + pointer.x * 0.35;
    const cz = -4.4 - pointer.x * 0.9;
    camera.position.set(portrait ? cx * 1.12 : cx, 1.55 - pointer.y * 0.35, portrait ? cz * 1.12 : cz);
    camera.lookAt(-0.2, 2.15, 0.35);
    renderer.render(scene, camera);
  };

  const loop = (now: number) => {
    if (!running) return;
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    // Si el equipo no llega a 40 fps, baja la resolución antes que los fotogramas
    spent += dt;
    if (++frames === 45) {
      if (spent / frames > 0.025 && quality > 0.5) {
        quality -= 0.2;
        place();
      }
      frames = 0;
      spent = 0;
    }
    draw(dt);
  };

  place();
  time = 3.2;
  draw(0);
  onReady?.();

  return {
    setWind: (v) => (target = v),
    setPointer: (x, y) => {
      pointer.tx = x;
      pointer.ty = y;
    },
    setRunning(on) {
      if (frozen || on === running) return;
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
    renderAt(t) {
      time = t;
      current = target;
      draw(0);
    },
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      rig.dispose();
      seaGeo.dispose();
      dropGeo.dispose();
      dome.geometry.dispose();
      renderer.dispose();
    },
  };
}
