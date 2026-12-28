import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

type Pose = [x: number, y: number, scale: number]; // x and y as a share of the viewport
const wide: Record<string, Pose> = { top: [0.355, 0.275, 0.4], work: [0.2, 0.375, 0.23], experience: [-0.36, -0.1, 0.62], skills: [0.36, 0.265, 0.36], contact: [0, -0.29, 0.5] };
const narrow: Record<string, Pose> = { top: [0.34, -0.11, 0.2], work: [0.36, 0.385, 0.13], experience: [0.38, 0.33, 0.15], skills: [0.36, 0.33, 0.15], contact: [0, -0.2, 0.42] };

const BLUE = '#4680f0', NAVY = '#13224a', GLOW = '#a9ceff';
const shell = new RoundedBoxGeometry(1.7, 1.36, 0.74, 10, 0.26), screen = new RoundedBoxGeometry(1.4, 0.88, 0.1, 8, 0.05);
const eye = new RoundedBoxGeometry(0.13, 0.25, 0.05, 6, 0.024), stroke = new THREE.CapsuleGeometry(0.032, 0.15, 8, 16);

function useMouse() {
  return useMemo(() => {
    const m = new THREE.Vector2();
    addEventListener('pointermove', (e) => m.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), { passive: true });
    return m;
  }, []);
}

function Robot({ still }: { still: boolean }) {
  const root = useRef<THREE.Group>(null!), body = useRef<THREE.Group>(null!), face = useRef<THREE.Group>(null!);
  const eyes = useRef<THREE.Group>(null!), happy = useRef<THREE.Group>(null!), cursor = useRef<THREE.Mesh>(null!), arms = useRef<THREE.Group>(null!);
  const mouse = useMouse();
  const s = useRef({ t: 0, hop: 9, placed: false });

  // the canvas sits behind the page, so clicks are matched by distance
  useMemo(() => addEventListener('click', (e) => {
    const g = root.current;
    if (!g || still || (e.target as HTMLElement).closest('a,button,input')) return;
    const unit = innerHeight / 3.784; // world units to pixels at the camera distance used below
    const x = innerWidth / 2 + g.position.x * unit, y = innerHeight / 2 - g.position.y * unit;
    if (Math.hypot(e.clientX - x, e.clientY - y) < g.scale.x * unit * 1.1) s.current.hop = 0;
  }), [still]);

  useFrame(({ viewport, size }, dt) => {
    const poses = size.width > 860 ? wide : narrow;
    const stops = Object.keys(poses).map((id) => ({ pose: poses[id], top: document.getElementById(id)?.getBoundingClientRect().top ?? 0 }));
    // find the two sections we are between and blend their poses
    let i = 0;
    while (i < stops.length - 1 && stops[i + 1].top <= 0) i++;
    const from = stops[i], to = stops[Math.min(i + 1, stops.length - 1)];
    const k = from === to ? 0 : THREE.MathUtils.smoothstep(1 - to.top / size.height, 0, 1);
    const mix = (n: 0 | 1 | 2) => THREE.MathUtils.lerp(from.pose[n], to.pose[n], k);
    const lift = (1 - k) * (from.pose === poses.top ? -from.top / size.height : 0);

    const g = root.current, st = s.current;
    const ease = st.placed ? 1 - Math.exp(-dt * 5) : 1;
    st.placed = true;
    const tx = mix(0) * viewport.width, ty = (mix(1) + lift) * viewport.height;
    const speed = tx - g.position.x;
    g.position.x += speed * ease;
    g.position.y += (ty - g.position.y) * ease;
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, mix(2), ease));
    if (still) return;

    st.t += Math.min(dt, 0.05);
    st.hop += Math.min(dt, 0.05);
    const t = st.t, h = st.hop < 0.9 ? Math.sin((st.hop / 0.9) * Math.PI) : 0;
    const squash = 1 + Math.sin(t * 1.7) * 0.018 + (st.hop < 0.9 ? Math.sin(st.hop * 14) * 0.09 * (1 - st.hop / 0.9) : 0);
    body.current.position.y = Math.sin(t * 1.1) * 0.06 + h * 0.4;
    body.current.scale.set(1 / squash, squash, 1);

    // look towards the cursor, and lean into travel
    const lx = THREE.MathUtils.clamp(mouse.x * viewport.width / 2 - g.position.x, -2, 2) / 2;
    const ly = THREE.MathUtils.clamp(mouse.y * viewport.height / 2 - g.position.y, -2, 2) / 2;
    const soft = 1 - Math.exp(-dt * 6);
    body.current.rotation.y += (lx * 0.42 - body.current.rotation.y) * soft;
    body.current.rotation.x += (-ly * 0.26 - body.current.rotation.x) * soft;
    body.current.rotation.z += (THREE.MathUtils.clamp(-speed * 0.25, -0.35, 0.35) - body.current.rotation.z) * soft;
    face.current.position.x += (lx * 0.1 - face.current.position.x) * soft;
    face.current.position.y += (ly * 0.05 - face.current.position.y) * soft;
    const b = t % 4.2;
    eyes.current.scale.y = b < 0.16 ? Math.max(0.08, Math.abs(b - 0.08) / 0.08) : 1;
    const joy = st.hop < 1.6;
    eyes.current.visible = !joy;
    happy.current.visible = joy;
    cursor.current.visible = joy || t % 1.1 < 0.65;
    const [left, right] = arms.current.children;
    left.rotation.z = -0.5 - h * 1.7 + Math.sin(t * 1.6) * 0.08;
    right.rotation.z = joy ? 2.5 + Math.sin(t * 16) * 0.35 : 0.5 + Math.sin(t * 1.6 + 1) * 0.08;
  });

  return (
    <group ref={root}>
      <group ref={body}>
        <mesh geometry={shell}><meshPhysicalMaterial color={BLUE} roughness={0.35} clearcoat={0.6} clearcoatRoughness={0.3} /></mesh>
        {[-0.62, -0.5, -0.38].map((x, n) => (
          <mesh key={x} position={[x, 0.53, 0.365]} scale={[0.038, 0.038, 0.02]}><sphereGeometry args={[1, 20, 14]} /><meshBasicMaterial color={['#ff9d8a', '#ffc861', '#ffffff'][n]} /></mesh>
        ))}
        <mesh geometry={screen} position={[0, -0.07, 0.345]}><meshPhysicalMaterial color={NAVY} roughness={0.16} clearcoat={1} /></mesh>
        <group ref={face}>
          <group ref={eyes}>
            {[-0.27, 0.27].map((x) => <mesh key={x} geometry={eye} position={[x, 0.03, 0.4]}><meshBasicMaterial color={GLOW} /></mesh>)}
          </group>
          <group ref={happy} visible={false}>
            {[-1, 1].map((d) => (
              <group key={d} position={[d * 0.28, 0.03, 0.41]} scale={[d, 1, 1]}>
                <mesh geometry={stroke} position={[0, 0.06, 0]} rotation={[0, 0, -0.95]}><meshBasicMaterial color={GLOW} /></mesh>
                <mesh geometry={stroke} position={[0, -0.06, 0]} rotation={[0, 0, 0.95]}><meshBasicMaterial color={GLOW} /></mesh>
              </group>
            ))}
          </group>
          <mesh ref={cursor} position={[0, -0.24, 0.405]} rotation={[0, 0, Math.PI / 2]} scale={[1, 0.8, 1]} geometry={stroke}><meshBasicMaterial color="#ffffff" /></mesh>
        </group>
        <group ref={arms}>
          {[-1, 1].map((d) => (
            <group key={d} position={[d * 0.82, -0.12, 0.05]} rotation={[0, 0, d * 0.5]}>
              <mesh position={[0, -0.24, 0]}><capsuleGeometry args={[0.095, 0.3, 12, 28]} /><meshStandardMaterial color="#9cc3ff" roughness={0.45} /></mesh>
            </group>
          ))}
        </group>
        {[-0.36, 0.36].map((x) => <mesh key={x} position={[x, -0.78, 0.04]}><capsuleGeometry args={[0.13, 0.12, 12, 28]} /><meshStandardMaterial color="#9cc3ff" roughness={0.45} /></mesh>)}
        <mesh position={[0, 0.78, 0]}><capsuleGeometry args={[0.035, 0.18, 8, 18]} /><meshStandardMaterial color={NAVY} /></mesh>
        <mesh position={[0, 0.94, 0]}><sphereGeometry args={[0.1, 28, 20]} /><meshStandardMaterial color="#ffc861" roughness={0.35} /></mesh>
      </group>
    </group>
  );
}

export default function Mascot({ still }: { still: boolean }) {
  return (
    <div className="scene" aria-hidden="true">
      <Canvas flat style={{ pointerEvents: 'none' }} dpr={[1, 1.75]} camera={{ position: [0, 0, 6], fov: 35 }} gl={{ alpha: true, antialias: true }}>
        <hemisphereLight args={['#ffffff', '#8fb0e6', 2.3]} />
        <directionalLight position={[-3, 5, 5]} intensity={1.15} />
        <Robot still={still} />
      </Canvas>
    </div>
  );
}
