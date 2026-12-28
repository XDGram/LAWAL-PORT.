import { useEffect, useRef } from 'react';
import { projects } from '../content';

export default function Work() {
  const wrap = useRef<HTMLElement>(null!), rail = useRef<HTMLDivElement>(null!);

  // Wide screens: vertical scroll drives the rail sideways. Phones swipe it natively.
  useEffect(() => {
    let raf = 0;
    const mq = matchMedia('(min-width: 861px)');
    const run = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const travel = Math.max(0, rail.current.scrollWidth - innerWidth);
        wrap.current.style.height = mq.matches ? `${innerHeight + travel}px` : '';
        const x = Math.min(travel, Math.max(0, -wrap.current.getBoundingClientRect().top));
        rail.current.style.transform = mq.matches ? `translate3d(${-x}px,0,0)` : '';
      });
    };
    // keyboard focus on an off-screen panel scrolls the page to it
    const focus = (e: FocusEvent) => {
      if (!mq.matches || !(e.target as HTMLElement).matches(':focus-visible')) return;
      const panel = (e.target as HTMLElement).closest<HTMLElement>('.panel');
      if (panel) scrollTo({ top: wrap.current.offsetTop + Math.max(0, panel.offsetLeft - innerWidth * 0.3) });
    };
    run();
    addEventListener('scroll', run, { passive: true });
    addEventListener('resize', run);
    const el = rail.current;
    el.addEventListener('focusin', focus);
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', run); removeEventListener('resize', run); el.removeEventListener('focusin', focus); };
  }, []);

  return (
    <section className="work" id="work" ref={wrap}>
      <div className="work-pin">
        <div className="rail" ref={rail}>
          <div className="work-title">
            <h2>Tools for <em>everyday</em> Nigerian business</h2>
            <p>Six projects from Goodness’s GitHub.</p>
          </div>
          {projects.map((p) => (
            <a key={p.repo} className={`panel ${p.art}`} href={`https://github.com/0xlawal/${p.repo}`} target="_blank" rel="noreferrer">
              <img src={`./work/${p.art}.webp`} width="880" height="720" alt="" loading="lazy" draggable={false} />
              <div className="panel-text"><h3>{p.name}</h3><p>{p.blurb}</p><span><small>{p.tech}</small><b><span className="sr">View on GitHub</span><i aria-hidden="true">↗</i></b></span></div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
