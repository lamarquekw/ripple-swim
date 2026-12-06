'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { GROUPS } from '@/lib/data';
import styles from './PoolScene.module.css';

export type LaneInfo = { left: number | null };

type PoolSceneProps = {
  season: number;
  /** "hero": slow look-around showcase. "pick": straight down the lanes, tap a lane to choose its group. */
  mode?: 'hero' | 'pick';
  lanes?: LaneInfo[];
  selected?: number | null;
  onPickLane?: (lane: number) => void;
  height?: number;
  children?: React.ReactNode;
};

// season moods: sky behind the canvas, light colour/strength, water tint, caustic strength, indoor hall
const MOODS = [
  { sky: 'linear-gradient(#2d4b63,#5b7d95 70%,#7c98aa)', sun: '#ffe2bd', sunI: 1.5, sunPos: [0, 16, 2], hemiS: '#cfe3f0', hemiG: '#8a7a68', hemiI: 0.8, water: '#1aa3c9', amb: 0.72, caus: 0.55, indoor: 1 },
  { sky: 'linear-gradient(#a9e3dc,#e9fbf6 72%)', sun: '#fff7e6', sunI: 2.2, sunPos: [-8, 14, 7], hemiS: '#e3fff6', hemiG: '#e7d9bf', hemiI: 1.0, water: '#33c6d6', amb: 0.85, caus: 0.8, indoor: 0 },
  { sky: 'linear-gradient(#5cc6f2,#c9efff 70%)', sun: '#fff4d6', sunI: 2.9, sunPos: [-6, 18, 8], hemiS: '#c7ecff', hemiG: '#f2dcba', hemiI: 1.1, water: '#22bfe6', amb: 0.92, caus: 1.0, indoor: 0 },
  { sky: 'linear-gradient(#f2b98a,#fde6cf 70%)', sun: '#ffcf96', sunI: 2.0, sunPos: [-12, 8, 6], hemiS: '#ffe3c6', hemiG: '#d8b48c', hemiI: 0.95, water: '#2aa7c2', amb: 0.8, caus: 0.7, indoor: 0 },
] as const;

const CAUSTIC = `
  #define TAU 6.28318530718
  float caustic(vec2 uv, float time){
    vec2 p = mod(uv*TAU, TAU) - 250.0; vec2 i = p; float c = 1.0; float inten = .005;
    for (int n = 0; n < 4; n++) { float t = time * (1.0 - (3.5 / float(n+1)));
      i = p + vec2(cos(t - i.x) + sin(t + i.y), sin(t - i.y) + cos(t + i.x));
      c += 1.0/length(vec2(p.x / (sin(i.x+t)/inten), p.y / (cos(i.y+t)/inten))); }
    c /= 4.0; c = 1.17 - pow(c, 1.4); return clamp(pow(abs(c), 8.0), 0.0, 1.0);
  }`;

/** Interactive 3D pool (three.js). Each of the 5 lanes is a class group; season changes the light and scenery. */
export function PoolScene({ season, mode = 'hero', lanes, selected = null, onPickLane, height = 300, children }: PoolSceneProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);
  // latest props for the render loop without re-creating the scene
  const live = useRef({ season, mode, lanes, selected, onPickLane });
  useLayoutEffect(() => { live.current = { season, mode, lanes, selected, onPickLane }; });
  const api = useRef<{ setSeason: (s: number) => void } | null>(null);

  useEffect(() => { api.current?.setSeason(season); }, [season]);

  useEffect(() => {
    let disposed = false, raf = 0;
    let cleanup = () => {};
    (async () => {
      const T = await import('three');
      if (disposed || !hostRef.current) return;
      const host = hostRef.current;
      const W = 10, L = 16, DEPTH = 1.6, WATER_Y = -0.18, LANES = 5;

      const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
      const canvas = renderer.domElement; canvas.className = styles.canvas;
      host.prepend(canvas);

      const scene = new T.Scene();
      const cam = new T.PerspectiveCamera(34, 1, 0.1, 200);
      const hemi = new T.HemisphereLight(0xffffff, 0xf0dcc0, 1.0); scene.add(hemi);
      const sun = new T.DirectionalLight(0xffffff, 2.4); sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 50 }); sun.shadow.bias = -0.0005;
      scene.add(sun);

      let target = MOODS[live.current.season];
      const cur = { sun: new T.Color(target.sun), hemiS: new T.Color(target.hemiS), hemiG: new T.Color(target.hemiG), water: new T.Color(target.water),
        sunI: target.sunI, hemiI: target.hemiI, amb: target.amb, caus: target.caus, indoor: target.indoor, sunPos: new T.Vector3(...target.sunPos) };

      const basinMat = new T.ShaderMaterial({
        side: T.BackSide,
        uniforms: { uTime: { value: 0 }, uSun: { value: cur.sun }, uAmb: { value: cur.amb }, uCaus: { value: cur.caus }, uHalf: { value: new T.Vector2(W / 2, L / 2) },
          uTileA: { value: new T.Color('#bfeaf3') }, uTileB: { value: new T.Color('#e8f8fb') }, uLane: { value: new T.Color('#16456b') } },
        vertexShader: `varying vec3 vW; varying vec3 vN;
          void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*viewMatrix*w; }`,
        fragmentShader: `uniform float uTime, uAmb, uCaus; uniform vec3 uSun, uTileA, uTileB, uLane; uniform vec2 uHalf; varying vec3 vW; varying vec3 vN;
          ${CAUSTIC}
          void main(){
            bool fl = vN.y < -0.5;
            vec2 tc = fl ? vW.xz : vec2(vW.x + vW.z, vW.y);
            vec2 cell = floor(tc*3.0), f = fract(tc*3.0);
            float rnd = fract(sin(dot(cell, vec2(12.9898,78.233)))*43758.5453);
            vec3 col = mix(uTileA, uTileB, rnd*0.45);
            float g = 1.0 - smoothstep(0.0, 0.045, min(min(f.x,1.-f.x), min(f.y,1.-f.y)));
            col = mix(col, vec3(0.78,0.88,0.92), g*0.7);
            if (fl) {
              float lx = abs(mod(vW.x + uHalf.x, 2.0) - 1.0);
              if (lx < 0.1 && abs(vW.z) < uHalf.y - 1.0) col = uLane;
              if (lx < 0.42 && abs(abs(vW.z) - (uHalf.y - 1.0)) < 0.1) col = uLane;
            }
            float depth = fl ? 1.0 : 0.55 + 0.45*smoothstep(-1.6, 0.0, vW.y);
            float c = caustic(vW.xz*0.32, uTime*0.55) * uCaus * (fl ? 1.0 : 0.45);
            gl_FragColor = vec4(col * (uAmb*depth) + col*uSun*0.25 + uSun*c*0.55, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
      });
      const basin = new T.Mesh(new T.BoxGeometry(W, DEPTH, L), basinMat); basin.position.y = -DEPTH / 2; scene.add(basin);

      const waveJS = (x: number, z: number, t: number) => Math.sin(x * 1.6 + t * 1.3) * 0.035 + Math.sin(z * 1.1 - t * 1.7) * 0.03 + Math.sin((x + z) * 2.3 + t * 2.1) * 0.015;
      const waterMat = new T.ShaderMaterial({
        transparent: true, depthWrite: false,
        uniforms: { uTime: { value: 0 }, uWater: { value: cur.water }, uSky: { value: new T.Color('#dff6ff') }, uSun: { value: cur.sun }, uSunDir: { value: new T.Vector3(-0.5, 1, 0.4).normalize() },
          uSel: { value: -1 }, uFull: { value: [0, 0, 0, 0, 0] }, uHalfW: { value: W / 2 }, uPick: { value: 0 } },
        vertexShader: `uniform float uTime; varying vec3 vW;
          float wave(vec2 p, float t){ return sin(p.x*1.6+t*1.3)*0.035 + sin(p.y*1.1-t*1.7)*0.03 + sin((p.x+p.y)*2.3+t*2.1)*0.015; }
          void main(){ vec4 w = modelMatrix*vec4(position,1.); w.y += wave(w.xz, uTime); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
        fragmentShader: `uniform vec3 uWater, uSky, uSun, uSunDir; uniform float uTime, uSel, uHalfW, uPick; uniform float uFull[5]; varying vec3 vW;
          void main(){
            vec3 n = normalize(cross(dFdx(vW), dFdy(vW))); if (n.y < 0.0) n = -n;
            vec3 v = normalize(cameraPosition - vW);
            float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
            vec3 col = mix(uWater, uSky, fres*0.75);
            col += uSun * pow(max(dot(reflect(-uSunDir, n), v), 0.0), 140.0) * 1.4;
            float a = mix(0.42, 0.88, fres);
            float lf = (vW.x + uHalfW) / 2.0; int lane = int(floor(lf)); float lx = abs(fract(lf) - 0.5) * 2.0;
            if (uPick > 0.5 && lane >= 0 && lane < 5) {
              if (uFull[lane] > 0.5) { col = mix(col, vec3(0.62,0.68,0.72), 0.45); a = max(a, 0.7); }
              if (float(lane) == uSel) { col = mix(col, vec3(1.0), 0.3 + 0.12*(0.5+0.5*sin(uTime*3.5)) + smoothstep(0.72, 0.95, lx)*0.4); a = max(a, 0.62); }
            }
            gl_FragColor = vec4(col, a);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
      });
      const water = new T.Mesh(new T.PlaneGeometry(W, L, 60, 96), waterMat);
      water.rotation.x = -Math.PI / 2; water.position.y = WATER_Y; water.renderOrder = 2; scene.add(water);

      // deck, coping, starting blocks
      const deckMat = new T.MeshStandardMaterial({ color: '#efe1c8', roughness: 0.9 });
      const deck = (w: number, d: number, x: number, z: number) => { const m = new T.Mesh(new T.BoxGeometry(w, 0.4, d), deckMat); m.position.set(x, -0.2, z); m.receiveShadow = true; scene.add(m); };
      deck(5, L + 12, -W / 2 - 2.5, 0); deck(5, L + 12, W / 2 + 2.5, 0); deck(W, 6, 0, -L / 2 - 3); deck(W, 6, 0, L / 2 + 3);
      const white = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5 });
      const cope = (w: number, d: number, x: number, z: number) => { const m = new T.Mesh(new T.BoxGeometry(w, 0.08, d), white); m.position.set(x, 0.04, z); m.castShadow = m.receiveShadow = true; scene.add(m); };
      cope(W + 0.7, 0.35, 0, -L / 2 - 0.17); cope(W + 0.7, 0.35, 0, L / 2 + 0.17); cope(0.35, L, -W / 2 - 0.17, 0); cope(0.35, L, W / 2 + 0.17, 0);
      GROUPS.forEach((g, i) => {
        const b = new T.Mesh(new T.BoxGeometry(0.6, 0.45, 0.6), white); b.position.set(-W / 2 + 1 + i * 2, 0.22, L / 2 + 0.55); b.castShadow = true; scene.add(b);
        const plate = new T.Mesh(new T.BoxGeometry(0.5, 0.2, 0.02), new T.MeshStandardMaterial({ color: g.color })); plate.position.set(b.position.x, 0.25, L / 2 + 0.86); scene.add(plate);
      });

      // lane ropes: instanced floats bobbing on the same waves as the water
      const ropeXs = [-3, -1, 1, 3], gap = 0.26, perRope = Math.floor((L - 0.4) / gap);
      const floats = new T.InstancedMesh(new T.SphereGeometry(0.085, 10, 8), new T.MeshStandardMaterial({ roughness: 0.4 }), ropeXs.length * perRope);
      const fPos: [number, number][] = [], tmp = new T.Object3D();
      const red = new T.Color('#e63946'), wht = new T.Color('#ffffff'), blue = new T.Color('#1d5fbf');
      ropeXs.forEach((x, r) => { for (let k = 0; k < perRope; k++) { const z = -L / 2 + 0.2 + k * gap; fPos.push([x, z]);
        floats.setColorAt(r * perRope + k, Math.abs(z) > L / 2 - 2.6 ? (k % 2 ? red : wht) : (k % 2 ? blue : wht)); } });
      floats.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(floats);

      // swimmers wear their group's cap colour
      type Swimmer = { g: InstanceType<typeof T.Group>; arms: InstanceType<typeof T.Group>[]; lane: number; phase: number; speed: number };
      const swimmers: Swimmer[] = [], skins = ['#f1c7a3', '#c98f65', '#8d5a3b', '#e9b48a'];
      for (let lane = 0; lane < LANES; lane++) for (let k = 0; k < 2; k++) {
        const g = new T.Group(), skin = new T.MeshStandardMaterial({ color: skins[(lane + k) % 4], roughness: 0.6 });
        const body = new T.Mesh(new T.CapsuleGeometry(0.13, 0.5, 4, 10), new T.MeshStandardMaterial({ color: ['#1d3557', '#e76f51', '#2a9d8f', '#6d597a'][k % 4], roughness: 0.7 }));
        body.rotation.x = Math.PI / 2; body.position.y = -0.28; g.add(body);
        const head = new T.Mesh(new T.SphereGeometry(0.12, 16, 12), skin); head.position.set(0, -0.12, 0.45); g.add(head);
        const cap = new T.Mesh(new T.SphereGeometry(0.125, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), new T.MeshStandardMaterial({ color: GROUPS[lane].color, roughness: 0.35 }));
        cap.position.copy(head.position); cap.rotation.x = 0.9; g.add(cap);
        const arms = [-1, 1].map(s => { const p = new T.Group(); p.position.set(s * 0.17, -0.22, 0.3); const a = new T.Mesh(new T.CapsuleGeometry(0.045, 0.42, 4, 8), skin); a.position.y = 0.25; p.add(a); g.add(p); return p; });
        g.traverse(o => { if ((o as THREEMesh).isMesh) (o as THREEMesh).castShadow = true; });
        scene.add(g);
        swimmers.push({ g, arms, lane, phase: k * 2.1 + lane * 0.7, speed: 0.16 + ((lane * 7 + k * 3) % 5) * 0.02 });
      }

      // season props: umbrellas (summer), plants (spring/autumn), indoor hall (winter)
      const umbrellas = new T.Group(), plants = new T.Group(), hall = new T.Group();
      scene.add(umbrellas, plants, hall);
      for (const [x, z] of [[-8, -3], [8, 2], [-8, 4]]) {
        const pole = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 2.4), white); pole.position.set(x, 1.2, z);
        const top = new T.Mesh(new T.ConeGeometry(1.4, 0.6, 10), new T.MeshStandardMaterial({ color: '#ff7a59', roughness: 0.7 })); top.position.set(x, 2.5, z);
        const lounger = new T.Mesh(new T.BoxGeometry(0.8, 0.2, 2), white); lounger.position.set(x + (x < 0 ? 0.8 : -0.8), 0.15, z + 1.4);
        [pole, top, lounger].forEach(m => { m.castShadow = true; umbrellas.add(m); });
      }
      const leaf = new T.MeshStandardMaterial({ color: '#4caf6e', roughness: 0.8 });
      for (const [x, z] of [[-7.3, -9.5], [7.3, -9.5], [-7.3, 9.6], [7.3, 9.6], [-8.5, 0], [8.5, 0]]) {
        const pot = new T.Mesh(new T.CylinderGeometry(0.45, 0.35, 0.7, 12), new T.MeshStandardMaterial({ color: '#d98b5f' })); pot.position.set(x, 0.35, z);
        const bush = new T.Mesh(new T.IcosahedronGeometry(0.75, 1), leaf); bush.position.set(x, 1.15, z);
        [pot, bush].forEach(m => { m.castShadow = true; plants.add(m); });
      }
      const lampMat = new T.MeshBasicMaterial({ color: '#fff3d6' });
      for (const z of [-10, -6, -2]) for (const x of [-4, 0, 4]) { const lamp = new T.Mesh(new T.SphereGeometry(0.24, 12, 8), lampMat); lamp.position.set(x, 6.2, z); hall.add(lamp); }
      const backWall = new T.Mesh(new T.BoxGeometry(30, 10, 0.3), new T.MeshStandardMaterial({ color: '#7d9bb0', roughness: 0.95 })); backWall.position.set(0, 4.8, -13); hall.add(backWall);
      for (let i = -3; i <= 3; i++) { const win = new T.Mesh(new T.PlaneGeometry(2.4, 3), new T.MeshBasicMaterial({ color: '#cfe7f7' })); win.position.set(i * 3.6, 5.2, -12.8); hall.add(win); }
      const applyProps = (s: number) => { umbrellas.visible = s === 2; plants.visible = s === 1 || s === 3; hall.visible = s === 0; leaf.color.set(s === 3 ? '#d9822b' : '#4caf6e'); };
      applyProps(live.current.season);
      host.style.background = target.sky;
      api.current = { setSeason: s => { target = MOODS[s]; applyProps(s); host.style.background = target.sky; } };

      const resize = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
      const ro = new ResizeObserver(resize); ro.observe(host); resize();

      // drag to look around (hero), tap a lane (pick)
      let az = 0, azT = 0, lastTouch = 0, drag: { x: number; x0: number; y0: number; moved: number } | null = null;
      const onDown = (e: PointerEvent) => { drag = { x: e.clientX, x0: e.clientX, y0: e.clientY, moved: 0 }; lastTouch = performance.now(); };
      const onMove = (e: PointerEvent) => {
        if (!drag) return;
        drag.moved = Math.max(drag.moved, Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0));
        if (live.current.mode === 'pick') return;
        azT = Math.max(-0.75, Math.min(0.75, azT - (e.clientX - drag.x) * 0.006)); drag.x = e.clientX; lastTouch = performance.now();
      };
      const onUp = (e: PointerEvent) => {
        if (drag && drag.moved < 8 && live.current.mode === 'pick' && live.current.onPickLane) {
          const r = canvas.getBoundingClientRect();
          const ray = new T.Raycaster(); ray.setFromCamera(new T.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), cam);
          const hit = new T.Vector3();
          if (ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -WATER_Y), hit) && Math.abs(hit.x) < W / 2 && Math.abs(hit.z) < L / 2 + 0.9)
            live.current.onPickLane(Math.min(LANES - 1, Math.floor((hit.x + W / 2) / 2)));
        }
        drag = null;
      };
      canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerup', onUp); canvas.addEventListener('pointercancel', () => { drag = null; });

      const clock = new T.Clock(), V = new T.Vector3(), skyIn = new T.Color('#9fb7c6'), skyOut = new T.Color('#e4f7ff'), tc = new T.Color();
      const loop = () => {
        raf = requestAnimationFrame(loop);
        if (document.hidden) return;
        const t = clock.getElapsedTime(), k = 0.06, { mode, lanes, selected } = live.current, pick = mode === 'pick';
        cur.sun.lerp(tc.set(target.sun), k); cur.hemiS.lerp(tc.set(target.hemiS), k); cur.hemiG.lerp(tc.set(target.hemiG), k); cur.water.lerp(tc.set(target.water), k);
        cur.sunI += (target.sunI - cur.sunI) * k; cur.hemiI += (target.hemiI - cur.hemiI) * k; cur.amb += (target.amb - cur.amb) * k;
        cur.caus += (target.caus - cur.caus) * k; cur.indoor += (target.indoor - cur.indoor) * k; cur.sunPos.lerp(V.fromArray(target.sunPos as readonly number[] as number[]), k);
        sun.color.copy(cur.sun); sun.intensity = cur.sunI; sun.position.copy(cur.sunPos);
        hemi.color.copy(cur.hemiS); hemi.groundColor.copy(cur.hemiG); hemi.intensity = cur.hemiI;
        basinMat.uniforms.uTime.value = t; basinMat.uniforms.uAmb.value = cur.amb; basinMat.uniforms.uCaus.value = cur.caus;
        waterMat.uniforms.uTime.value = t; (waterMat.uniforms.uSunDir.value as InstanceType<typeof T.Vector3>).copy(cur.sunPos).normalize();
        (waterMat.uniforms.uSky.value as InstanceType<typeof T.Color>).copy(skyOut).lerp(skyIn, cur.indoor);
        waterMat.uniforms.uPick.value = pick ? 1 : 0;
        waterMat.uniforms.uSel.value = selected ?? -1;
        waterMat.uniforms.uFull.value = (lanes ?? []).map(l => (l.left === 0 ? 1 : 0)).concat([0, 0, 0, 0, 0]).slice(0, 5);

        if (pick) azT = 0; else if (performance.now() - lastTouch > 5000) azT += (Math.sin(t * 0.25) * 0.28 - azT) * 0.01;
        az += (azT - az) * 0.12;
        const R = pick ? 16.5 : 19, el = pick ? 1.0 : 0.62, ty = pick ? -0.4 : -0.2, tz = pick ? 0.6 : 0;
        cam.position.set(Math.sin(az) * Math.cos(el) * R, Math.sin(el) * R, tz + Math.cos(az) * Math.cos(el) * R);
        cam.lookAt(0, ty, tz - (pick ? 1.5 : 1.2));

        fPos.forEach(([x, z], i) => { tmp.position.set(x, WATER_Y + 0.03 + waveJS(x, z, t), z); tmp.scale.set(1, 0.8, 1.4); tmp.updateMatrix(); floats.setMatrixAt(i, tmp.matrix); });
        floats.instanceMatrix.needsUpdate = true;
        for (const s of swimmers) {
          const info = lanes?.[s.lane];
          const busy = info?.left != null ? GROUPS[s.lane].cap - info.left : 4;
          s.g.visible = busy > s.phase % 3 || s.phase < 1;
          const u = t * s.speed + s.phase, z = Math.sin(u) * (L / 2 - 1.6), x = -W / 2 + 1 + s.lane * 2 + (s.phase % 2 ? 0.35 : -0.35);
          s.g.position.set(x, WATER_Y + waveJS(x, z, t) * 0.8, z); s.g.rotation.y = Math.cos(u) >= 0 ? 0 : Math.PI;
          s.arms.forEach((a, j) => { a.rotation.x = t * 4.2 + j * Math.PI; });
        }
        renderer.render(scene, cam);

        if (pick) {
          const w = host.clientWidth, h = host.clientHeight;
          for (let i = 0; i < LANES; i++) {
            const el2 = labelRefs.current[i]; if (!el2) continue;
            V.set(-W / 2 + 1 + i * 2, 0.1, -L / 2 + 0.9).project(cam);
            el2.style.left = `${((V.x + 1) / 2) * w}px`; el2.style.top = `${((1 - V.y) / 2) * h}px`;
          }
        }
      };
      loop();

      cleanup = () => {
        cancelAnimationFrame(raf); ro.disconnect();
        canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointermove', onMove); canvas.removeEventListener('pointerup', onUp);
        scene.traverse(o => { const m = o as THREEMesh; if (m.isMesh || (o as unknown as { isInstancedMesh?: boolean }).isInstancedMesh) { m.geometry?.dispose(); const mat = m.material; (Array.isArray(mat) ? mat : [mat]).forEach(x => x?.dispose()); } });
        renderer.dispose(); canvas.remove(); api.current = null;
      };
    })();
    return () => { disposed = true; cleanup(); };
  }, []);

  return (
    <div ref={hostRef} className={styles.pool} style={{ height, background: MOODS[season].sky }}>
      {mode === 'pick' && (
        <div className={styles.labels} aria-hidden>
          {GROUPS.map((g, i) => {
            const left = lanes?.[i]?.left ?? null;
            return (
              <div key={g.id} ref={el => { labelRefs.current[i] = el; }}
                className={[styles.label, left === 0 && styles.full, selected === i && styles.sel, left == null && styles.dim].filter(Boolean).join(' ')}>
                <span>L{i + 1}</span>{left == null ? 'Lane' : left === 0 ? 'Full' : `${left} left`}
              </div>
            );
          })}
        </div>
      )}
      {children}
    </div>
  );
}

// minimal structural type for traversing three.js meshes without importing the namespace at module load
type THREEMesh = { isMesh?: boolean; castShadow: boolean; geometry?: { dispose(): void }; material?: { dispose(): void } | { dispose(): void }[] };
