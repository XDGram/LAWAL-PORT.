import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LiveContext = createContext({ live: false, touch: () => {} });

/** A scene that only moves while it is on screen, and rests for a while after someone taps it. */
export function Live({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null), timer = useRef(0), [seen, setSeen] = useState(false), [busy, setBusy] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.25 });
    o.observe(ref.current!);
    return () => { o.disconnect(); clearTimeout(timer.current); };
  }, []);
  const touch = () => { setBusy(true); clearTimeout(timer.current); timer.current = window.setTimeout(() => setBusy(false), 9000); };
  return <LiveContext value={{ live: seen && !busy && !still, touch }}><div ref={ref} className={`${className} ${seen ? 'seen' : ''}`}>{children}</div></LiveContext>;
}

/** Runs a step on a timer while the scene is live. Returns a wrapper for click handlers that pauses it. */
export function useAuto(ms: number, step: () => void) {
  const { live, touch } = useContext(LiveContext), fn = useRef(step);
  fn.current = step;
  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => fn.current(), ms);
    return () => clearInterval(t);
  }, [live, ms]);
  return (act: () => void) => () => { touch(); act(); };
}
