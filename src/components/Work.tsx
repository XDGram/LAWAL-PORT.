import { useEffect, useRef } from 'react';
import { projects, type Art } from '../content';

/** Small illustrations of what each project does (not screenshots). */
function Picture({ art }: { art: Art }) {
  switch (art) {
    case 'gauge': return (
      <svg viewBox="0 0 320 220"><path d="M60 170a100 100 0 0 1 200 0" className="track" /><path d="M60 170a100 100 0 0 1 200 0" className="fill" pathLength={100} strokeDasharray="68 100" />
        <g className="needle"><path d="M160 170 L160 92" className="line" /></g><circle cx="160" cy="170" r="9" className="solid" /></svg>);
    case 'ledger': return (
      <svg viewBox="0 0 320 220">{[120, 84, 142, 60, 104, 156].map((h, i) => <rect key={i} className="bar" style={{ animationDelay: `${i * 80}ms` }} x={46 + i * 40} y={194 - h} width="26" height={h} rx="8" />)}</svg>);
    case 'queue': return (
      <svg viewBox="0 0 320 220">{[0, 1, 2, 3].map((i) => <g key={i} className="ticket" style={{ animationDelay: `${i * 110}ms` }}><rect x={34 + i * 66} y={70 + i * 8} width="54" height="80" rx="14" className={i ? 'pane' : 'solid'} /><circle cx={61 + i * 66} cy={98 + i * 8} r="9" className={i ? 'soft-dot' : 'hole'} /><rect x={48 + i * 66} y={120 + i * 8} width="26" height="6" rx="3" className={i ? 'soft-dot' : 'hole'} /></g>)}</svg>);
    case 'verify': return (
      <svg viewBox="0 0 320 220"><g transform="rotate(-24 160 110)"><rect x="70" y="72" width="180" height="76" rx="38" className="pane" /><path d="M160 72h52a38 38 0 0 1 0 76h-52z" className="solid" /></g><circle cx="236" cy="164" r="28" className="badge" /><path d="M223 165l9 9 17-19" className="tick" pathLength={1} /></svg>);
    case 'match': return (
      <svg viewBox="0 0 320 220">{[[70, 60], [70, 110], [70, 160]].map(([x, y], i) => [[250, 60], [250, 110], [250, 160]].map(([a, b], j) => <path key={`${i}${j}`} d={`M${x} ${y}C160 ${y} 160 ${b} ${a} ${b}`} className={(i + 1) % 3 === j ? 'line' : 'thin'} />))}
        {[60, 110, 160].map((y) => <g key={y}><circle cx="70" cy={y} r="13" className="solid" /><rect x="236" y={y - 14} width="42" height="28" rx="9" className="pane" /></g>)}</svg>);
    case 'chat': return (
      <svg viewBox="0 0 320 220"><rect x="42" y="48" width="140" height="54" rx="27" className="pane" /><text x="112" y="82" textAnchor="middle">Sannu!</text><rect x="138" y="118" width="140" height="54" rx="27" className="solid" /><text x="208" y="152" textAnchor="middle" className="inv">Hello!</text></svg>);
  }
}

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
              <div className="picture" aria-hidden="true"><Picture art={p.art} /></div>
              <div className="panel-text"><h3>{p.name}</h3><p>{p.blurb}</p><span>{p.tech}<b>View on GitHub ↗</b></span></div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
