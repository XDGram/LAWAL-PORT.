import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const noise = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x/289.)*289.;} vec4 mod289(vec4 x){return x-floor(x/289.)*289.;}
vec4 permute(vec4 x){return mod289((x*34.+1.)*x);}
float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.); vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.-g; vec3 i1=min(g,l.zxy); vec3 i2=max(g,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-.5; i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  vec4 j=p-49.*floor(p/49.); vec4 x_=floor(j/7.); vec4 y_=floor(j-7.*x_);
  vec4 x=(x_*2.+.5)/7.-1.; vec4 y=(y_*2.+.5)/7.-1.; vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw); vec4 s0=floor(b0)*2.+1.; vec4 s1=floor(b1)*2.+1.;
  vec4 sh=-step(h,vec4(0.)); vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 g0=vec3(a0.xy,h.x); vec3 g1=vec3(a0.zw,h.y); vec3 g2=vec3(a1.xy,h.z); vec3 g3=vec3(a1.zw,h.w);
  vec4 n=1.79284291400159-.85373472095314*vec4(dot(g0,g0),dot(g1,g1),dot(g2,g2),dot(g3,g3));
  g0*=n.x; g1*=n.y; g2*=n.z; g3*=n.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.); m*=m;
  return 42.*dot(m*m,vec4(dot(g0,x0),dot(g1,x1),dot(g2,x2),dot(g3,x3)));
}`;

const vertex = /* glsl */ `
uniform float uTime; varying vec3 vN; varying vec3 vP; varying vec3 vView;
${noise}
float bump(vec3 p){ return snoise(p*1.1+uTime*.16)*.075 + snoise(p*2.3-uTime*.1)*.02; }
void main(){
  vec3 n=normalize(position); vec3 t=normalize(cross(n,vec3(.31,1.,.17))); vec3 b=cross(n,t);
  float e=.02; vec3 p=n*(1.+bump(n));
  vec3 pt=normalize(n+t*e); pt*=1.+bump(pt); vec3 pb=normalize(n+b*e); pb*=1.+bump(pb);
  vec3 nn=normalize(cross(pt-p,pb-p)); if(dot(nn,n)<0.) nn=-nn;
  vec4 mv=modelViewMatrix*vec4(p,1.); vP=p; vN=normalize(normalMatrix*nn); vView=normalize(-mv.xyz);
  gl_Position=projectionMatrix*mv;
}`;

// Bands of light seen through fluted glass.
const fragment = /* glsl */ `
uniform float uTime; uniform vec2 uMouse; varying vec3 vN; varying vec3 vP; varying vec3 vView;
float g(float x,float c,float w){ x=(x-c)/w; return exp(-x*x); }
vec3 light(vec2 p){
  float s=sin(uTime*.35)*.06; p.x+=uMouse.x*.16+s; p.y+=uMouse.y*.1;
  vec3 c=vec3(0.);
  c+=vec3(.02,.12,1.)*g(p.x,-.60,.13)*1.5*g(p.y,-.05,.75);
  c+=vec3(.25,.85,1.)*g(p.x,-.47,.09)*1.1*g(p.y,-.2,.55);
  c+=vec3(1.,.95,.80)*g(p.x,-.34,.12)*1.6*g(p.y,-.28,.42);
  c+=vec3(1.,.55,.02)*g(p.x,-.21,.09)*1.4*g(p.y,.02,.5);
  c+=vec3(1.,.06,.03)*g(p.x,-.10,.10)*1.7*g(p.y,.22,.5);
  c+=vec3(.05,.10,1.)*g(p.x,.10,.09)*1.4*g(p.y,.05,.7);
  c+=vec3(.75,.96,1.)*g(p.x,.27,.08)*1.4*g(p.y,-.02,.5);
  c+=vec3(.05,.75,.85)*g(p.x,.38,.08)*1.0*g(p.y,-.15,.5);
  c+=vec3(.12,.10,1.)*g(p.x,.54,.13)*1.2*g(p.y,.05,.6);
  return c;
}
void main(){
  vec3 n=normalize(vN); float f=1.-max(dot(n,normalize(vView)),0.);
  float flute=fract(vP.x*9.)-.5;
  vec2 q=vP.xy+vec2(flute*.085,0.)+n.xy*.05;
  vec3 c=vec3(light(q+vec2(.014,0.)).r,light(q).g,light(q-vec2(.014,0.)).b);
  c*=.9+.1*cos(flute*6.283);
  c*=smoothstep(1.,.28,f);
  c+=vec3(.010,.012,.03);
  float spec=pow(max(dot(reflect(-normalize(vec3(-.5,.8,.7)),n),normalize(vView)),0.),46.);
  c+=vec3(.9,.95,1.)*spec*.55;
  c+=vec3(.16,.22,.95)*pow(f,3.2)*.85;
  c=1.-exp(-c*1.35);
  float a=smoothstep(1.,.80,f);
  gl_FragColor=vec4(pow(c,vec3(.88)),a);
}`;

type Pose = [x: number, y: number, scale: number]; // x and y as a share of the viewport
const wide: Record<string, Pose> = { top: [0.2, 0.02, 1.22], work: [0.42, -0.42, 0.62], experience: [-0.46, -0.44, 0.8], skills: [0.5, 0.18, 0.6], contact: [0, -0.86, 2.3] };
const narrow: Record<string, Pose> = { top: [0, -0.26, 0.78], work: [0.5, 0.42, 0.4], experience: [0.5, -0.48, 0.4], skills: [0.55, -0.3, 0.4], contact: [0, -0.66, 1.25] };

function Sphere({ still }: { still: boolean }) {
  const mesh = useRef<THREE.Mesh>(null!);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uMouse: { value: new THREE.Vector2() } }), []);
  const mouse = useMemo(() => {
    const m = new THREE.Vector2();
    addEventListener('pointermove', (e) => m.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), { passive: true });
    return m;
  }, []);

  useFrame(({ viewport, size }, dt) => {
    const poses = size.width > 860 ? wide : narrow;
    const stops = Object.keys(poses).map((id) => ({ pose: poses[id], top: document.getElementById(id)?.getBoundingClientRect().top ?? 0 }));
    // find the two sections we are between and blend their poses
    let i = 0;
    while (i < stops.length - 1 && stops[i + 1].top <= 0) i++;
    const from = stops[i], to = stops[Math.min(i + 1, stops.length - 1)];
    const k = from === to ? 0 : THREE.MathUtils.smoothstep(1 - to.top / size.height, 0, 1);
    const mix = (n: 0 | 1 | 2) => THREE.MathUtils.lerp(from.pose[n], to.pose[n], k);

    // in the hero the orb belongs to the portrait, so it scrolls away with it
    const lift = (1 - k) * (from.pose === poses.top ? -from.top / size.height : 0);

    const ease = 1 - Math.exp(-dt * 7);
    const m = mesh.current;
    m.position.lerp(new THREE.Vector3(mix(0) * viewport.width, (mix(1) + lift) * viewport.height, 0), ease);
    m.scale.setScalar(THREE.MathUtils.lerp(m.scale.x, mix(2), ease));
    if (still) return;
    uniforms.uTime.value += Math.min(dt, 0.05);
    uniforms.uMouse.value.lerp(mouse, 1 - Math.exp(-dt * 4));
    m.rotation.y = uniforms.uMouse.value.x * 0.25;
    m.rotation.x = -uniforms.uMouse.value.y * 0.18;
  });

  return (
    <mesh ref={mesh} position={[1.3, 0, 0]}>
      <sphereGeometry args={[1, 160, 160]} />
      <shaderMaterial vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} transparent toneMapped={false} />
    </mesh>
  );
}

export default function Orb({ still }: { still: boolean }) {
  return (
    <div className="orb" aria-hidden="true">
      <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 6], fov: 35 }} gl={{ alpha: true, antialias: true }}>
        <Sphere still={still} />
      </Canvas>
    </div>
  );
}
