// Renders the project card images. Open /art/?gauge (or any key below) under `npm run dev`.
import '@fontsource-variable/figtree';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const key = location.search.slice(1);
const NAVY = '#17264a';
const clay = (color: string, o: THREE.MeshPhysicalMaterialParameters = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4, ...o });
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, p = [0, 0, 0], r = [0, 0, 0]) => {
  const x = new THREE.Mesh(g, m); x.position.set(p[0], p[1], p[2]); x.rotation.set(r[0], r[1], r[2]); x.castShadow = x.receiveShadow = true; return x;
};
const box = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w, h, d, 8, r);
const cyl = (r: number, h: number) => new THREE.CylinderGeometry(r, r, h, 72);
const ball = (r: number) => new THREE.SphereGeometry(r, 56, 40);
const ring = (r: number, t: number, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, 24, 90, arc);
const text = (t: string, w: number, h: number, color: string, size = 150) => {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round((512 * h) / w);
  const x = c.getContext('2d')!; x.fillStyle = color; x.font = `700 ${size}px "Figtree Variable"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 256, c.height / 2 + size * 0.04);
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: m, transparent: true }));
};
const at = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number) => { o.position.set(x, y, z); return o; };
const group = (...c: THREE.Object3D[]) => { const g = new THREE.Group(); g.add(...c); return g; };
const extrude = (pts: number[][], depth: number, bevel = 0.05) => {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.ExtrudeGeometry(s, { depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 6 });
};
const check = (s: number, m: THREE.Material) => {
  const a = mesh(new THREE.CapsuleGeometry(0.075 * s, 0.2 * s, 8, 20), m, [-0.14 * s, -0.05 * s, 0], [0, 0, 0.785]);
  const b = mesh(new THREE.CapsuleGeometry(0.075 * s, 0.46 * s, 8, 20), m, [0.09 * s, 0.05 * s, 0], [0, 0, -0.785]);
  return group(a, b);
};

const scenes: Record<string, [bg: string, () => THREE.Group]> = {
  gauge: ['#ffc861', () => {
    const o = clay('#f2622e'), d = clay(NAVY), w = clay('#fff8ec');
    const g = group(
      mesh(box(2.5, 1.35, 1.25, 0.2), o, [0, 0, 0]), mesh(box(2.0, 0.34, 0.95, 0.14), w, [0, 0.78, 0]),
      mesh(cyl(0.44, 0.1), w, [-0.6, 0.05, 0.64], [Math.PI / 2, 0, 0]), mesh(ring(0.44, 0.05), d, [-0.6, 0.05, 0.69]),
      mesh(new THREE.CapsuleGeometry(0.03, 0.24, 6, 16), clay('#f2622e'), [-0.53, 0.13, 0.72], [0, 0, -0.7]), mesh(ball(0.06), d, [-0.6, 0.05, 0.72]),
      ...[0.25, 0.75].map((x) => mesh(cyl(0.17, 0.1), d, [x, 0.22, 0.64], [Math.PI / 2, 0, 0])), mesh(box(0.72, 0.16, 0.08, 0.04), w, [0.5, -0.25, 0.64]),
    );
    for (const z of [-0.72, 0.72]) for (const [p, h, r] of [[[-1.42, 0.05, z], 1.6, 0], [[1.42, 0.05, z], 1.6, 0], [[0, 0.9 + 0.05, z], 2.84, Math.PI / 2], [[0, -0.8, z], 2.84, Math.PI / 2]] as [number[], number, number][]) g.add(mesh(new THREE.CapsuleGeometry(0.065, h - 0.1, 10, 24), d, p, [0, 0, r]));
    for (const x of [-0.95, 0.95]) g.add(mesh(cyl(0.3, 0.2), d, [x, -0.92, 0.78], [Math.PI / 2, 0, 0]), mesh(cyl(0.13, 0.24), w, [x, -0.92, 0.79], [Math.PI / 2, 0, 0]));
    const bolt = mesh(extrude([[0.1, 0.6], [-0.36, -0.08], [-0.04, -0.08], [-0.12, -0.6], [0.36, 0.12], [0.04, 0.12]], 0.14), clay('#ffffff'), [1.45, 1.15, 0.2], [0, 0.35, -0.12]);
    g.rotation.set(0.16, -0.5, 0); g.position.set(-0.15, -0.2, 0); return group(g, bolt);
  }],
  ledger: ['#8dbbff', () => {
    const gold = clay('#ffc247', { metalness: 0.25, roughness: 0.3 }), rim = clay('#f0a52a', { metalness: 0.25, roughness: 0.3 }), w = clay('#ffffff'), b = clay('#2f63d9');
    const g = new THREE.Group();
    const sheet = group(mesh(box(1.7, 2.3, 0.1, 0.05), w), ...[0.72, 0.42, 0.12].map((y, i) => mesh(box(i === 0 ? 0.7 : 1.15, 0.11, 0.05, 0.02), i === 0 ? b : clay('#c9dcfb'), [i === 0 ? -0.3 : -0.07, y, 0.06])), mesh(cyl(0.3, 0.08), b, [0.42, -0.62, 0.07], [Math.PI / 2, 0, 0]), at(check(0.62, w), 0.42, -0.63, 0.13));
    sheet.position.set(-0.75, 0.25, -0.3); sheet.rotation.set(-0.05, 0.28, 0.1); g.add(sheet);
    ([[0.35, 3], [1.3, 6]] as const).forEach(([x, n], s) => { for (let i = 0; i < n; i++) g.add(mesh(cyl(0.44, 0.17), i % 2 ? rim : gold, [x + Math.sin(i * 2.1 + s) * 0.03, -1 + i * 0.185, 0.55 - s * 0.2])); });
    const coin = group(mesh(cyl(0.52, 0.15), gold, [0, 0, 0], [Math.PI / 2, 0, 0]), mesh(ring(0.45, 0.05), rim, [0, 0, 0.07]), at(text('₦', 0.8, 0.8, '#a8620c', 330), 0, 0, 0.085));
    coin.position.set(0.42, 0.42, 0.75); coin.rotation.set(0, -0.35, 0.12); g.add(coin); g.rotation.y = -0.12; return g;
  }],
  queue: ['#ff9d8a', () => {
    const g = new THREE.Group(), cols = ['#ffffff', '#ffd9cf', '#e9563c', '#17264a'];
    cols.forEach((c, i) => {
      const m = clay(c), p = group(mesh(ball(0.33), m, [0, 0.72, 0]), mesh(new THREE.CapsuleGeometry(0.36, 0.42, 16, 48), m, [0, -0.12, 0]));
      p.position.set(1.2 - i * 0.92, -0.42, 0.5 - i * 0.42); p.scale.setScalar(1 - i * 0.02); g.add(p);
    });
    const t = group(mesh(box(1.25, 0.86, 0.12, 0.06), clay('#ffffff')), at(text('12', 0.9, 0.6, '#e9563c', 270), 0, 0.03, 0.065), mesh(new THREE.ConeGeometry(0.13, 0.24, 32), clay('#ffffff'), [0.3, -0.5, 0], [0, 0, Math.PI]));
    t.position.set(0.85, 1.12, 0.6); t.rotation.set(0, -0.18, -0.06); g.add(t);
    g.add(mesh(box(4.1, 0.16, 1.9, 0.08), clay('#f47f69'), [-0.18, -1.13, -0.13], [0, -0.428, 0])); g.rotation.y = -0.1; return g;
  }],
  verify: ['#bfaeff', () => {
    const half = (m: THREE.Material, up: number) => group(mesh(new THREE.SphereGeometry(0.62, 64, 40, 0, Math.PI * 2, 0, Math.PI / 2), m, [0, up * 0.72, 0], [up > 0 ? 0 : Math.PI, 0, 0]), mesh(cyl(0.62, 0.72), m, [0, up * 0.36, 0]));
    const cap = group(half(clay('#ffffff', { roughness: 0.2, clearcoat: 1 }), 1), half(clay('#6a45e6', { roughness: 0.2, clearcoat: 1 }), -1), mesh(ring(0.622, 0.015), clay('#5636c9'), [0, 0, 0], [Math.PI / 2, 0, 0]));
    cap.rotation.set(0.2, 0, -0.85); cap.position.set(-0.2, 0.15, 0);
    const badge = group(mesh(cyl(0.56, 0.2), clay(NAVY), [0, 0, 0], [Math.PI / 2, 0, 0]), at(check(1.05, clay('#ffffff')), 0, 0, 0.14)); badge.position.set(1.05, -0.62, 0.85); badge.rotation.y = -0.2;
    const tab = (x: number, y: number, z: number, c: string, r: number[]) => group(mesh(new THREE.CapsuleGeometry(0.2, 0.001, 24, 64).scale(1.6, 0.62, 1.6), clay(c), [x, y, z], r));
    return group(cap, badge, tab(-1.25, -0.85, 0.5, '#ffd36b', [1.1, 0, 0.3]), tab(1.35, 1.05, -0.2, '#ff9fb4', [1.2, 0.3, 0]));
  }],
  match: ['#ffb7d3', () => {
    const b = clay('#d83a78'), d = clay(NAVY), w = clay('#ffffff');
    const bag = group(mesh(box(2.4, 1.6, 0.72, 0.2), b), mesh(box(2.44, 0.14, 0.76, 0.06), clay('#b92a62'), [0, 0.12, 0]), mesh(box(0.36, 0.36, 0.14, 0.06), clay('#ffd36b'), [0, 0.1, 0.38]), mesh(ring(0.42, 0.08, Math.PI), d, [0, 0.8, 0]));
    bag.rotation.set(0.06, 0.35, -0.04); bag.position.set(-0.25, -0.1, 0);
    const glass = group(mesh(ring(0.6, 0.09), w), mesh(cyl(0.56, 0.05), new THREE.MeshPhysicalMaterial({ color: '#eaf6ff', transparent: true, opacity: 0.38, roughness: 0.05 }), [0, 0, 0], [Math.PI / 2, 0, 0]), mesh(new THREE.CapsuleGeometry(0.11, 0.62, 12, 32), d, [0.72, -0.72, 0], [0, 0, 0.785]));
    glass.children[1].castShadow = false; glass.position.set(0.72, -0.3, 1.05); glass.rotation.y = -0.15;
    const star = mesh(extrude(Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 0.17 : 0.36, a = (i / 10) * Math.PI * 2 + Math.PI / 2; return [Math.cos(a) * r, Math.sin(a) * r]; }), 0.1, 0.04), clay('#ffd36b'), [1.35, 1.12, 0.1], [0, -0.2, 0.2]);
    return group(bag, glass, star);
  }],
  chat: ['#2b4079', () => {
    const bubble = (t: string, c: string, ink: string, side: number) => group(mesh(box(2.15, 1.05, 0.42, 0.21), clay(c)), mesh(new THREE.ConeGeometry(0.2, 0.46, 40), clay(c), [side * 0.62, -0.62, 0], [0, 0, Math.PI + side * 0.35]), at(text(t, 1.8, 0.8, ink, 142), 0, 0.02, 0.215));
    const a = bubble('Sannu!', '#ffffff', '#2b4079', -1), b = bubble('Hello!', '#ffc861', '#5a3500', 1);
    a.position.set(-0.55, 0.68, 0); a.rotation.set(0, 0.22, 0.06); b.position.set(0.55, -0.58, 0.5); b.rotation.set(0, -0.2, -0.05);
    return group(a, b, mesh(ball(0.17), clay('#ff8f7a'), [1.45, 1.15, -0.2]), mesh(ball(0.12), clay('#8dbbff'), [-1.6, -0.85, 0.3]));
  }],
};

await document.fonts.load('700 40px "Figtree Variable"');
const [bg, build] = scenes[key];
const W = 880, H = 720;
const gl = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
gl.setPixelRatio(1); gl.setSize(W, H); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap;
document.body.append(gl.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(bg);
scene.environment = new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.42;
const sun = new THREE.DirectionalLight('#fff', 2.1); sun.position.set(-3.5, 6, 5.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 9; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); scene.add(sun, new THREE.HemisphereLight('#fff', bg, 0.7));
const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.17, color: NAVY })); floor.rotation.x = -Math.PI / 2; floor.position.y = -1.24; floor.receiveShadow = true;
scene.add(floor, build());
const cam = new THREE.PerspectiveCamera(28, W / H, 0.1, 50); cam.position.set(0, 1.0, 8.2); cam.lookAt(0, 0.05, 0);
gl.render(scene, cam); document.title = 'done';
