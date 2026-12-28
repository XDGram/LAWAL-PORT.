import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useLoader, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const box = new RoundedBoxGeometry(1, 1, 1, 6, 0.08);
const tones = ['#232120', '#232120', '#8d8a87', '#232120', '#f4f3f1'];
/** One entry per cube: place on the ring, distance from it, height offset, size. */
const cubes = Array.from({ length: 13 }, (_, n) => {
  const r = (k: number) => { const v = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  return { angle: ((n + r(1) * 0.55) / 13) * Math.PI * 2, reach: 0.86 + r(2) * 0.26, lift: (r(3) - 0.5) * 0.7, size: n % 4 === 0 ? 0.74 + r(4) * 0.14 : 0.24 + r(4) * 0.3, turn: 0.25 + r(5) * 0.4, tone: tones[n % 5] };
});
const pointer = { x: 1e4, y: 1e4 };
addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });

/** Invisible copy of the photo: hides cubes that pass behind, and catches the shadows of cubes in front. */
function PhotoMask() {
  const { viewport, size, gl } = useThree(), map = useLoader(THREE.TextureLoader, './goodness.webp');
  const width = size.width > 600 ? 430 : 310, w = (width / size.height) * viewport.height;
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(1, 1), uv = g.attributes.uv, shown = size.height / ((width * 1881) / 1115);
    for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) ? 1 : 1 - shown);
    return g;
  }, [size.height, width]);
  // Fades the shadows out at the same rate as the photo's own fade in styles.css.
  const tall = useRef({ value: 1 }).current;
  tall.value = size.height * gl.getPixelRatio();
  return (
    <group scale={[w, viewport.height, 1]}>
      <mesh geometry={geometry} renderOrder={-2}><meshBasicMaterial map={map} alphaTest={0.85} colorWrite={false} /></mesh>
      <mesh geometry={geometry} renderOrder={-1} receiveShadow><shadowMaterial opacity={0.5} depthFunc={THREE.EqualDepth} depthWrite={false} onBeforeCompile={(s) => {
        s.uniforms.tall = tall;
        s.fragmentShader = `uniform float tall;\n${s.fragmentShader}`.replace('#include <fog_fragment>', 'gl_FragColor.a *= clamp((gl_FragCoord.y / tall - 0.02) / 0.36, 0.0, 1.0);\n#include <fog_fragment>');
      }} /></mesh>
    </group>
  );
}

function Ring({ still }: { still: boolean }) {
  const { viewport, size, gl, scene } = useThree(), group = useRef<THREE.Group>(null!);
  const state = useRef({ t: 0, enter: still ? 1 : 0 }).current;
  const body = useRef(cubes.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, spin: 0, goal: 0, held: false, moved: 0 }))).current;
  const unit = viewport.height / size.height, small = size.width < 600;

  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.65;
    pm.dispose();
  }, [gl, scene]);

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05), rect = gl.domElement.getBoundingClientRect();
    if (!still) { state.t += d; state.enter = Math.min(1, state.enter + d / 2.4); }
    const seen = viewport.height / rect.height, px = (pointer.x - rect.left - rect.width / 2) * seen, py = -(pointer.y - rect.top - rect.height / 2) * seen;
    const rx = small ? 1.85 : 3.5, rz = 2.1, k = small ? 0.62 : 1;
    group.current.children.forEach((m, n) => {
      const c = cubes[n], b = body[n], e = 1 - Math.pow(1 - THREE.MathUtils.clamp(state.enter * 1.7 - n * 0.054, 0, 1), 3);
      const a = c.angle + state.t * 0.17 - (1 - e) * 2.4, far = c.reach + (1 - e) * 1.9;
      // The ring is tilted: high behind the head, low in front of the shirt, so the face stays clear.
      const x = Math.cos(a) * rx * far, z = Math.sin(a) * rz * far, y = 0.35 - Math.sin(a) * 1.35 + c.lift * k + Math.sin(state.t * 0.9 + n * 2) * 0.07;
      if (!b.held) {
        const dx = x + b.x - px, dy = y + b.y - py, near = Math.hypot(dx, dy), push = near < 1.2 ? (1.2 - near) * 14 : 0;
        b.vx += (dx / (near || 1) * push - b.x * 9 - b.vx * 3.6) * d;
        b.vy += (dy / (near || 1) * push - b.y * 9 - b.vy * 3.6) * d;
        b.x += b.vx * d; b.y += b.vy * d;
      }
      b.spin = THREE.MathUtils.damp(b.spin, b.goal, 3, d);
      m.position.set(x + b.x, y + b.y, z);
      m.rotation.set(state.t * c.turn + n + b.y * 0.8, state.t * c.turn * 0.8 + n * 2 + b.spin + b.x * 0.8, n * 0.5);
      m.scale.setScalar(Math.max(0.001, c.size * k * e));
    });
  });

  return (
    <group ref={group}>
      {cubes.map((c, n) => {
        const b = body[n], drop = () => { if (b.held && b.moved < 6) b.goal += Math.PI * 2; b.held = false; };
        return (
          <mesh key={n} geometry={box} castShadow receiveShadow scale={0.001}
            onPointerOver={() => { document.body.style.cursor = 'grab'; }} onPointerOut={() => { document.body.style.cursor = ''; }}
            onPointerDown={(e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); b.held = true; b.moved = b.vx = b.vy = 0; (e.target as Element).setPointerCapture(e.pointerId); }}
            onPointerMove={(e: ThreeEvent<PointerEvent>) => { if (!b.held) return; const { movementX: mx, movementY: my } = e.nativeEvent; b.x += mx * unit; b.y -= my * unit; b.moved += Math.abs(mx) + Math.abs(my); }}
            onPointerUp={drop} onPointerCancel={() => { b.held = false; }}>
            <meshStandardMaterial color={c.tone} roughness={0.42} />
          </mesh>
        );
      })}
    </group>
  );
}

export default function Cubes({ still }: { still: boolean }) {
  const ref = useRef<HTMLDivElement>(null), [on, setOn] = useState(true);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setOn(e.isIntersecting));
    o.observe(ref.current!);
    return () => o.disconnect();
  }, []);
  return (
    <div ref={ref} className="cubes" aria-hidden="true">
      <Canvas resize={{ offsetSize: true }} shadows="percentage" dpr={[1, 2]} frameloop={on ? 'always' : 'never'} camera={{ position: [0, 0, 20.1], fov: 16 }} style={{ touchAction: 'pan-y' }}>
        <directionalLight position={[-1.5, 3, 9]} intensity={1.7} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-radius={6} />
        <PhotoMask />
        <Ring still={still} />
      </Canvas>
    </div>
  );
}
