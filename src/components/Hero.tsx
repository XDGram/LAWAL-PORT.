import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import Glass from './Glass';
import { portrait, projects, roles, skills } from '../content';

const script = [
  ['$ whoami', 'goodness_lawal'],
  ['$ ls skills/', 'data   ai   web'],
  ['$ ls projects | wc -l', String(projects.length)],
  ['$ ./say_hello', 'Sannu! Hello!'],
];

/** Types the script above, line by line, then starts again. */
function Terminal({ still }: { still: boolean }) {
  const [step, setStep] = useState(still ? Infinity : 0);
  const total = script.reduce((n, [cmd]) => n + cmd.length + 8, 0);
  useEffect(() => {
    if (still) return;
    const t = setInterval(() => setStep((n) => (n > total + 50 ? 0 : n + 1)), 75);
    return () => clearInterval(t);
  }, [still, total]);
  let left = step;
  const rows = script.map(([cmd, out]) => {
    const typed = Math.max(0, Math.min(cmd.length, left)), done = left > cmd.length + 3, active = left >= 0 && left <= cmd.length + 8;
    left -= cmd.length + 8;
    return { cmd: cmd.slice(0, typed), out: done ? out : '', active };
  });
  return (
    <div className="terminal" aria-hidden="true">
      <header><i /><i /><i /><span>goodness@abuja</span></header>
      <pre>{rows.map((r, n) => (r.cmd || r.active) && <div key={n}><b>{r.cmd}</b>{r.active && !r.out && <u />}{r.out && `\n${r.out}`}</div>)}</pre>
    </div>
  );
}

function RoleCard() {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (open) return;
    const t = setInterval(() => setI((n) => (n + 1) % roles.length), 3200);
    return () => clearInterval(t);
  }, [open]);
  const role = roles[i];
  return (
    <Glass live radius={20} className="role-card">
      <button className="role-head" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="role-mark" aria-hidden="true" />
        <span key={i} className="swap"><small>{role.org}</small>{role.title}</span>
        <span className={`plus ${open ? 'on' : ''}`} aria-hidden="true" />
      </button>
      <div className={`fold ${open ? 'on' : ''}`} inert={!open}>
        <div>
          <p>{role.points[0]}</p>
          <button className="mini" onClick={() => setI((i + 1) % roles.length)}>Next role</button>
        </div>
      </div>
    </Glass>
  );
}

function SkillCard() {
  const [v, setV] = useState(1);
  const s = skills[v];
  return (
    <Glass live className="skill-card">
      <h2>What are you <span>building?</span></h2>
      <p>Slide to see the tools for the job.</p>
      <ul key={v} className="chips">{s.items.slice(0, 5).map((x, n) => <li key={x} style={{ animationDelay: `${n * 45}ms` }}>{x}</li>)}</ul>
      <div className="slider" style={{ '--v': v / 2 } as React.CSSProperties}>
        <output>{s.key}</output>
        <input type="range" min={0} max={2} step={1} value={v} aria-label="Skill area" aria-valuetext={s.title} onChange={(e) => setV(+e.target.value)} />
      </div>
    </Glass>
  );
}

function ProjectCard() {
  const [page, setPage] = useState(0);
  const shown = projects.slice(page * 3, page * 3 + 3);
  return (
    <Glass live className="project-card">
      <header>
        <strong>Projects</strong>
        <div>
          <button aria-label="Previous projects" disabled={!page} onClick={() => setPage(0)}>‹</button>
          <button aria-label="More projects" disabled={!!page} onClick={() => setPage(1)}>›</button>
        </div>
      </header>
      <ul key={page}>
        {shown.map((p, n) => (
          <li key={p.repo} style={{ animationDelay: `${n * 60}ms` }}>
            <a href={`https://github.com/0xlawal/${p.repo}`} target="_blank" rel="noreferrer">
              <img className="thumb" src={`./work/${p.art}.webp`} alt="" draggable={false} /><span><small>{p.tech}</small>{p.name}</span><b aria-hidden="true">↗</b>
            </a>
          </li>
        ))}
      </ul>
    </Glass>
  );
}

export default function Hero({ still }: { still: boolean }) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (still) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero-copy > *', { y: 36, autoAlpha: 0, duration: 1, ease: 'power3.out', stagger: 0.09, clearProps: 'all' });
      gsap.from('.float', { scale: 0.7, duration: 1.4, ease: 'elastic.out(1, 0.7)', stagger: 0.14, delay: 0.25 });
      gsap.utils.toArray<HTMLElement>('.float').forEach((el, i) =>
        gsap.to(el, { y: i % 2 ? 12 : -12, duration: 3 + i * 0.7, ease: 'sine.inOut', repeat: -1, yoyo: true }));
    }, root);
    return () => ctx.revert();
  }, [still]);

  return (
    <section className="hero" id="top" ref={root}>
      <div className="hero-copy">
        <p className="tag">AI &amp; Data Generalist, based in Abuja</p>
        <h1>Practical <em>data &amp; AI</em> solutions, built end to end</h1>
        <p className="sub">I’m Goodness Lawal. I analyse data, engineer prompts, work with machine learning and ship websites, from requirements through delivery.</p>
        <div className="actions">
          <a className="soft" href="#work">See the work</a>
          <a className="soft round" href="#contact" aria-label="Go to contact">↓</a>
        </div>
      </div>
      <div className="stage">
        <Terminal still={still} />
        {portrait && <img className="person" src={portrait} alt="Goodness Lawal" />}
        <div className="float f-role"><RoleCard /></div>
        <div className="float f-skill"><SkillCard /></div>
        <div className="float f-project"><ProjectCard /></div>
      </div>
    </section>
  );
}
