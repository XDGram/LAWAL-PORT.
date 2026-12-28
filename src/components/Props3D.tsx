import { useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const cube = new RoundedBoxGeometry(1, 1, 1, 6, 0.07), lens = new RoundedBoxGeometry(0.46, 0.32, 0.12, 6, 0.06), bridge = new RoundedBoxGeometry(0.9, 0.07, 0.08, 4, 0.03);
const pointer = { x: 0, y: 0 };
addEventListener('pointermove', (e) => { pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });

function Studio() {
  const { gl, scene } = useThree();
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.7;
    pm.dispose();
  }, [gl, scene]);
  return null;
}

/** Floats, turns to the cursor, can be dragged, and spins when clicked. */
function Toy({ at, size, tilt, look, still, children }: { at: [number, number]; size: number; tilt: [number, number, number]; look: number; still: boolean; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null!), { viewport, size: px } = useThree();
  const s = useRef({ t: at[0] * 9, x: 0, y: 0, spin: 0, goal: 0, down: false, moved: 0 }).current;
  const [hover, setHover] = useState(false);
  const unit = viewport.width / px.width, scale = Math.min(size, viewport.width * size * 0.115);
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05), g = ref.current;
    if (!still) s.t += d;
    if (!s.down) { s.x *= Math.exp(-d * 6); s.y *= Math.exp(-d * 6); }
    s.spin = THREE.MathUtils.damp(s.spin, s.goal, 3.5, d);
    g.position.set(at[0] * viewport.width + s.x, at[1] * viewport.height + s.y + Math.sin(s.t * 1.1) * 0.12, 0);
    g.rotation.set(THREE.MathUtils.damp(g.rotation.x, tilt[0] + pointer.y * look, 5, d), tilt[1] + pointer.x * look + s.spin, tilt[2] + Math.sin(s.t * 0.8) * 0.06);
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, scale * (hover ? 1.1 : 1), 8, d));
  });
  const release = () => { if (s.down && s.moved < 6) s.goal += Math.PI * 2; s.down = false; };
  return (
    <group ref={ref} scale={0.001}
      onPointerOver={() => { setHover(true); document.body.style.cursor = 'grab'; }}
      onPointerOut={() => { setHover(false); document.body.style.cursor = ''; }}
      onPointerDown={(e: ThreeEvent<PointerEvent>) => { s.down = true; s.moved = 0; (e.target as Element).setPointerCapture(e.pointerId); }}
      onPointerMove={(e: ThreeEvent<PointerEvent>) => { if (!s.down) return; const { movementX: mx, movementY: my } = e.nativeEvent; s.x += mx * unit; s.y -= my * unit; s.moved += Math.abs(mx) + Math.abs(my); }}
      onPointerUp={release} onPointerCancel={() => { s.down = false; }}>
      {children}
    </group>
  );
}

export default function Props3D({ still }: { still: boolean }) {
  return (
    <Canvas className="toys" dpr={[1, 2]} camera={{ position: [0, 0, 20.3], fov: 16 }} aria-hidden="true" style={{ touchAction: 'pan-y' }}>
      <Studio />
      <directionalLight position={[3, 5, 4]} intensity={1.6} />
      <Toy at={[-0.335, 0.25]} size={0.86} tilt={[0.5, 0.6, 0.2]} look={0.5} still={still}>
        <mesh geometry={cube}><meshStandardMaterial color="#262423" roughness={0.42} /></mesh>
      </Toy>
      <Toy at={[0.33, 0.2]} size={0.92} tilt={[0.05, -0.25, -0.08]} look={0.6} still={still}>
        <mesh><sphereGeometry args={[0.62, 64, 48]} /><meshStandardMaterial color="#a5a3a1" roughness={0.5} /></mesh>
        <group position={[0, 0.12, 0.56]}>
          {[-0.25, 0.25].map((x) => <mesh key={x} geometry={lens} position={[x, 0, 0.04]}><meshPhysicalMaterial color="#111" roughness={0.12} clearcoat={1} /></mesh>)}
          <mesh geometry={bridge} position={[0, 0.12, 0.03]}><meshStandardMaterial color="#111" roughness={0.3} /></mesh>
        </group>
        <mesh position={[0, -0.16, 0.555]} rotation={[0.25, 0, Math.PI]}><torusGeometry args={[0.15, 0.026, 12, 32, Math.PI]} /><meshStandardMaterial color="#111" /></mesh>
      </Toy>
      <Toy at={[-0.29, -0.2]} size={0.5} tilt={[0.9, 0.4, 0]} look={0.4} still={still}>
        <mesh><torusGeometry args={[0.45, 0.2, 32, 64]} /><meshStandardMaterial color="#e8602c" roughness={0.38} /></mesh>
      </Toy>
    </Canvas>
  );
}
