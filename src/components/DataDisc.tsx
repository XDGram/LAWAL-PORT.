import { useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

type Pose = [x: number, y: number, scale: number]; // x and y as a share of the viewport
const wide: Record<string, Pose> = { top: [0.2, 0.03, 1.42], work: [0.42, -0.42, 0.62], experience: [-0.46, -0.44, 0.8], skills: [0.5, 0.18, 0.6], contact: [0, -0.92, 2.3] };
const narrow: Record<string, Pose> = { top: [0, -0.26, 0.78], work: [0.5, 0.42, 0.4], experience: [0.5, -0.48, 0.4], skills: [0.55, -0.3, 0.4], contact: [0, -0.66, 1.25] };

const COUNT = 760;
const inner = new THREE.Color('#cfe3d8'), mid = new THREE.Color('#2f8a63'), outer = new THREE.Color('#0d3b2b');
const dummy = new THREE.Object3D();

/** Data points packed like a sunflower head; waves run through them and they rise under the cursor. */
function Disc({ still }: { still: boolean }) {
  const group = useRef<THREE.Group>(null!), dots = useRef<THREE.InstancedMesh>(null!);
  const time = useRef(0), pointer = useMemo(() => new THREE.Vector3(9, 9, 0), []);
  const points = useMemo(() => Array.from({ length: COUNT }, (_, i) => {
    const r = Math.sqrt((i + 0.5) / COUNT), a = i * 2.39996323;
    return { x: Math.cos(a) * r, y: Math.sin(a) * r, r };
  }), []);
  const mouse = useMemo(() => {
    const m = new THREE.Vector2();
    addEventListener('pointermove', (e) => m.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), { passive: true });
    return m;
  }, []);

  useLayoutEffect(() => {
    const c = new THREE.Color();
    points.forEach((p, i) => dots.current.setColorAt(i, p.r < 0.6 ? c.lerpColors(inner, mid, p.r / 0.6) : c.lerpColors(mid, outer, (p.r - 0.6) / 0.4)));
    dots.current.instanceColor!.needsUpdate = true;
  }, [points]);

  useFrame(({ viewport, size }, dt) => {
    const poses = size.width > 860 ? wide : narrow;
    const stops = Object.keys(poses).map((id) => ({ pose: poses[id], top: document.getElementById(id)?.getBoundingClientRect().top ?? 0 }));
    // find the two sections we are between and blend their poses
    let i = 0;
    while (i < stops.length - 1 && stops[i + 1].top <= 0) i++;
    const from = stops[i], to = stops[Math.min(i + 1, stops.length - 1)];
    const k = from === to ? 0 : THREE.MathUtils.smoothstep(1 - to.top / size.height, 0, 1);
    const mix = (n: 0 | 1 | 2) => THREE.MathUtils.lerp(from.pose[n], to.pose[n], k);
    // in the hero the disc belongs to the portrait, so it scrolls away with it
    const lift = (1 - k) * (from.pose === poses.top ? -from.top / size.height : 0);

    const g = group.current, ease = 1 - Math.exp(-dt * 7);
    g.position.x += (mix(0) * viewport.width - g.position.x) * ease;
    g.position.y += ((mix(1) + lift) * viewport.height - g.position.y) * ease;
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, mix(2), ease));

    if (!still) {
      time.current += Math.min(dt, 0.05);
      g.rotation.y += (mouse.x * 0.22 - g.rotation.y) * ease * 0.6;
      g.rotation.x += (-mouse.y * 0.16 - g.rotation.x) * ease * 0.6;
      const mx = ((mouse.x / 2) * viewport.width - g.position.x) / g.scale.x, my = ((mouse.y / 2) * viewport.height - g.position.y) / g.scale.x;
      pointer.x += (mx - pointer.x) * ease;
      pointer.y += (my - pointer.y) * ease;
    }
    const t = time.current, spin = t * 0.04, cos = Math.cos(spin), sin = Math.sin(spin);
    points.forEach((p, n) => {
      const x = p.x * cos - p.y * sin, y = p.x * sin + p.y * cos;
      const wave = 0.5 + 0.5 * Math.sin(p.r * 11 - t * 1.5);
      const near = Math.exp(-((x - pointer.x) ** 2 + (y - pointer.y) ** 2) * 16);
      dummy.position.set(x, y, wave * 0.07 + near * 0.22);
      dummy.scale.setScalar(0.0085 + p.r * 0.0085 + wave * 0.0065 + near * 0.009);
      dummy.updateMatrix();
      dots.current.setMatrixAt(n, dummy.matrix);
    });
    dots.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={group} position={[1.3, 0, 0]}>
      <instancedMesh ref={dots} args={[undefined, undefined, COUNT]} frustumCulled={false}>
        <sphereGeometry args={[1, 18, 14]} />
        <meshStandardMaterial roughness={0.32} metalness={0.1} />
      </instancedMesh>
    </group>
  );
}

export default function DataDisc({ still }: { still: boolean }) {
  return (
    <div className="disc" aria-hidden="true">
      <Canvas flat dpr={[1, 1.75]} camera={{ position: [0, 0, 6], fov: 35 }} gl={{ alpha: true, antialias: true }}>
        <hemisphereLight args={['#ffffff', '#b9c9c0', 2]} />
        <directionalLight position={[-3, 5, 6]} intensity={2.4} />
        <Disc still={still} />
      </Canvas>
    </div>
  );
}
