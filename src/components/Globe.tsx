import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const vertex = 'void main(){gl_Position=vec4(position.xy,0.,1.);}';
/** Everything is drawn as one grid of dots whose size follows the brightness of the scene behind it. */
const fragment = /* glsl */ `
precision highp float;
uniform vec2 size, centre, mouse; uniform float ratio, radius, cell, time, lon, enter, clear; uniform sampler2D land;
const float PI = 3.14159265;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float orbit(vec2 d, float r, float seed, float speed){
  float len = length(d), a = atan(d.y, d.x), on = step(abs(len - r), cell * .62);
  float spark = pow(noise(vec2(a * 5. + time * speed, seed)), 2.2) * 1.5;
  float comet = pow(max(0., cos((a - time * speed * .8 - seed) * .5)), 60.);
  return on * (spark * .9 + comet);
}
void main(){
  vec2 px = vec2(gl_FragCoord.x, size.y * ratio - gl_FragCoord.y) / ratio;
  vec2 p = (floor(px / cell) + .5) * cell, d = p - centre;
  float R = radius * mix(.72, 1., enter), v = 0., r = length(d) / R;
  if (r < 1.) {
    vec3 n = vec3(d.x, -d.y, 0.) / R; n.z = sqrt(max(0., 1. - r * r));
    float tilt = .16; n.yz = mat2(cos(tilt), -sin(tilt), sin(tilt), cos(tilt)) * n.yz;
    float lat = asin(clamp(n.y, -1., 1.)), lng = atan(n.x, n.z) + lon;
    float ground = texture2D(land, vec2(fract(lng / (2. * PI) + .5), lat / PI + .5)).r;
    v = mix(.045, .62 + .38 * noise(vec2(lng, lat) * 9. + time * .15), ground);
    v *= .55 + .45 * n.z;
    v += smoothstep(.93, 1., r) * .22;
    // Abuja, 9.08 N 7.40 E, sends out a pulse.
    vec3 home = vec3(sin(.1292 - lon) * cos(.1584), sin(.1584), cos(.1292 - lon) * cos(.1584));
    float near = acos(clamp(dot(n, home), -1., 1.)), wave = fract(time * .32) * .55;
    v += smoothstep(.075, .0, near) * 1.2 + (1. - smoothstep(.0, .05, abs(near - wave))) * (1. - wave / .55) * .7;
  }
  v += orbit(d, R * 1.62, 3., .10) + orbit(d, R * 2.75, 11., -.06) + orbit(d, R * 3.7, 23., .04);
  float drift = noise(p / 150. + vec2(time * .05, 4.)) * noise(p / 52. - time * .03);
  v += step(1.02, r) * smoothstep(.36, .7, drift) * .3;
  v += exp(-dot(p - mouse, p - mouse) / 9000.) * .5;
  // Dots step back behind the headline.
  vec2 q = abs(p - vec2(size.x * .5, clear)) / vec2(size.x < 700. ? size.x : 470., 185.);
  v *= smoothstep(.72, 1.15, pow(pow(q.x, 4.) + pow(q.y, 4.), .25));
  v *= mix(.12, 1., smoothstep(56., 130., p.y)) * smoothstep(10., 150., size.y - p.y);
  v = clamp(v, 0., 1.) * enter;
  float dotR = cell * .47 * sqrt(v), a = smoothstep(dotR + .6, dotR - .6, length(px - p)) * step(.02, v);
  gl_FragColor = vec4(mix(vec3(.62, .85, 1.), vec3(1.), v), a * (.3 + .7 * v));
}`;

/** Globe centre and radius, plus the height of the text the dots should avoid, as fractions of the canvas. */
type Place = { x: number; y: number; r: number; text: number };
function Dots({ wide, narrow, still }: { wide: Place; narrow: Place; still: boolean }) {
  const { size, gl } = useThree(), land = useLoader(THREE.TextureLoader, './earth.png');
  const s = useRef({ lon: 0.1, spin: 0, held: false, mx: -9e3, my: -9e3, lastX: 0, t: 0 }).current;
  const uniforms = useMemo(() => {
    land.wrapS = THREE.RepeatWrapping;
    return { size: { value: new THREE.Vector2() }, centre: { value: new THREE.Vector2() }, mouse: { value: new THREE.Vector2(-9e3, -9e3) }, ratio: { value: 1 }, radius: { value: 1 }, cell: { value: 8 }, time: { value: 0 }, lon: { value: 0 }, enter: { value: still ? 1 : 0 }, clear: { value: 0 }, land: { value: land } };
  }, [land, still]);

  // Built by hand so the uniforms object stays the one updated below.
  const material = useMemo(() => new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms, transparent: true, depthTest: false }), [uniforms]);

  useEffect(() => {
    const local = (e: PointerEvent) => { const r = gl.domElement.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const move = (e: PointerEvent) => { [s.mx, s.my] = local(e); if (s.held) { s.spin = -(e.clientX - s.lastX) * 0.22; s.lastX = e.clientX; } };
    const down = (e: PointerEvent) => { const [x, y] = local(e), c = uniforms.centre.value; if (Math.hypot(x - c.x, y - c.y) < uniforms.radius.value && !(e.target as Element).closest('a,button')) { s.held = true; s.lastX = e.clientX; } };
    const up = () => { s.held = false; };
    addEventListener('pointermove', move, { passive: true }); addEventListener('pointerdown', down); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    return () => { removeEventListener('pointermove', move); removeEventListener('pointerdown', down); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
  }, [gl, s, uniforms]);

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05), small = size.width < 700, at = small ? narrow : wide, u = uniforms;
    if (!still) { s.t += d; u.enter.value = THREE.MathUtils.damp(u.enter.value, 1, 1.6, d); }
    s.spin *= Math.exp(-d * 2.4); s.lon += s.spin * d;
    // Sways gently around Africa and drifts back there after a spin.
    if (!s.held) s.lon = THREE.MathUtils.damp(s.lon, 0.1, 0.25, d);
    u.lon.value = s.lon + Math.sin(s.t * 0.16) * 0.55;
    u.time.value = s.t; u.size.value.set(size.width, size.height); u.ratio.value = gl.getPixelRatio(); u.cell.value = small ? 6 : 8;
    u.centre.value.set(at.x * size.width, at.y * size.height); u.radius.value = at.r * (small ? size.width : Math.min(size.width, 1700)); u.clear.value = at.text * size.height;
    u.mouse.value.lerp(new THREE.Vector2(s.mx, s.my), s.mx < -5e3 ? 1 : 0.12);
  });
  return <mesh frustumCulled={false} material={material}><planeGeometry args={[2, 2]} /></mesh>;
}

export default function Globe(props: { wide: Place; narrow: Place; still: boolean }) {
  const ref = useRef<HTMLDivElement>(null), [on, setOn] = useState(true);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setOn(e.isIntersecting));
    o.observe(ref.current!);
    return () => o.disconnect();
  }, []);
  return <div ref={ref} className="globe" aria-hidden="true"><Canvas flat dpr={[1, 2]} resize={{ offsetSize: true }} frameloop={on ? 'always' : 'never'}><Dots {...props} /></Canvas></div>;
}
