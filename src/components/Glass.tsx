import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import gsap from 'gsap';

/** Displacement map: neutral in the middle, bending inwards near a rounded edge. */
function edgeMap(w: number, h: number, radius: number, bezel: number) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d')!, img = ctx.createImageData(w, h);
  const sdf = (x: number, y: number) => {
    const qx = Math.abs(x - w / 2) - w / 2 + radius, qy = Math.abs(y - h / 2) - h / 2 + radius;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - radius;
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = Math.min(1, Math.max(0, 1 + sdf(x, y) / bezel)) ** 2.4;
    let nx = 0, ny = 0;
    if (k > 0) {
      nx = sdf(x + 1, y) - sdf(x - 1, y); ny = sdf(x, y + 1) - sdf(x, y - 1);
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    }
    const i = (y * w + x) * 4;
    img.data[i] = 128 - nx * k * 127; img.data[i + 1] = 128 - ny * k * 127; img.data[i + 2] = 128; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}

// Only Chromium can run an SVG filter on the backdrop; other browsers keep the CSS frosted glass.
const canRefract = 'userAgentData' in navigator || /Chrome\//.test(navigator.userAgent);

type Props = { children: ReactNode; className?: string; radius?: number; live?: boolean };

/** Liquid glass panel. `live` panels float, tilt towards the cursor and can be dragged. */
export default function Glass({ children, className = '', radius = 24, live = false }: Props) {
  const box = useRef<HTMLDivElement>(null!);
  const id = 'g' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const [map, setMap] = useState<{ url: string; w: number; h: number } | null>(null);

  useEffect(() => {
    if (!canRefract) return;
    let timer = 0;
    const ro = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        const w = Math.round(box.current.offsetWidth), h = Math.round(box.current.offsetHeight);
        if (w && h) setMap({ url: edgeMap(w, h, Math.min(radius, h / 2), 26), w, h });
      }, 120);
    });
    ro.observe(box.current);
    return () => { ro.disconnect(); clearTimeout(timer); };
  }, [radius]);

  useEffect(() => {
    const el = box.current;
    const shine = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    el.addEventListener('pointermove', shine);
    if (!live || !matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches)
      return () => el.removeEventListener('pointermove', shine);

    gsap.set(el, { transformPerspective: 900 });
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3' });
    let start: { x: number; y: number } | null = null, dragging = false;

    const down = (e: PointerEvent) => {
      if (e.button || (e.target as HTMLElement).closest('input')) return;
      start = { x: e.clientX, y: e.clientY };
    };
    const move = (e: PointerEvent) => {
      if (start) {
        const dx = e.clientX - start.x, dy = e.clientY - start.y;
        if (!dragging && Math.hypot(dx, dy) > 6) { dragging = true; el.classList.add('dragging'); gsap.killTweensOf(el, 'x,y'); }
        if (dragging) gsap.set(el, { x: dx, y: dy });
      }
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      if (dragging || (Math.abs(px) < 0.5 && Math.abs(py) < 0.5)) { ry(px * 12); rx(-py * 12); }
    };
    const up = () => {
      start = null;
      if (!dragging) return;
      dragging = false;
      gsap.to(el, { x: 0, y: 0, duration: 1.3, ease: 'elastic.out(1, 0.45)' });
      rx(0); ry(0);
      setTimeout(() => el.classList.remove('dragging'));
    };
    const leave = () => { if (!dragging) { rx(0); ry(0); } };
    // a drag must not also count as a click, or start the browser's own link drag
    const click = (e: MouseEvent) => { if (el.classList.contains('dragging')) { e.preventDefault(); e.stopPropagation(); } };
    const native = (e: DragEvent) => e.preventDefault();

    el.addEventListener('pointerdown', down);
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', leave);
    el.addEventListener('click', click, true);
    el.addEventListener('dragstart', native);
    return () => {
      el.removeEventListener('pointermove', shine);
      el.removeEventListener('pointerdown', down);
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
      removeEventListener('pointercancel', up);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('click', click, true);
      el.removeEventListener('dragstart', native);
    };
  }, [live]);

  return (
    <div ref={box} className={`glass ${live ? 'live' : ''} ${className}`} style={{ borderRadius: radius, ...(map && { backdropFilter: `url(#${id}) blur(7px) saturate(1.5)` }) }}>
      {map && (
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
          <filter id={id} x="0" y="0" width={map.w} height={map.h} filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feImage href={map.url} x="0" y="0" width={map.w} height={map.h} result="map" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale="70" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      )}
      {children}
    </div>
  );
}
