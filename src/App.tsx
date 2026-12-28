import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cinema } from './cinema';
import DemoPanel from './components/Demos';
import { contact, projects, roles, skills } from './content';

const Cubes = lazy(() => import('./components/Cubes'));
gsap.registerPlugin(ScrollTrigger);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const links = [['Home', '#top'], ['Work', '#work'], ['Experience', '#experience'], ['Skills', '#skills']];

function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <header className={`nav ${open ? 'open' : ''}`}>
      <a className="logo" href="#top" aria-label="Goodness Lawal, back to top">lawal</a>
      <nav id="menu">{links.map(([t, h]) => <a key={h} href={h} onClick={() => setOpen(false)}>{t}</a>)}</nav>
      <a className="cta" href="#contact" onClick={() => setOpen(false)}>Let’s Talk</a>
      <button className="burger" aria-expanded={open} aria-controls="menu" aria-label="Menu" onClick={() => setOpen(!open)}><i /><i /></button>
    </header>
  );
}

function Hero() {
  return (
    <section className="hero" id="top">
      <p className="tag">AI &amp; Data Generalist</p>
      <h1>Goodness Lawal<br />data into action</h1>
      <p className="sub">I analyse data, engineer prompts, work with machine learning and ship websites end to end.</p>
      <a className="btn" href="#work">See My Work</a>
      <a className="proof" href={contact.github} target="_blank" rel="noreferrer">
        <span aria-hidden="true">{['Py', 'SQL', 'TS', 'JS'].map((t) => <i key={t}>{t}</i>)}</span>
        <small><b>{projects.length} projects</b> built and<br />shared on GitHub</small>
      </a>
      <div className="stage">
        <img src="./goodness.webp" width="1115" height="1881" alt="Goodness Lawal wearing a black cap and a checked shirt, holding a phone" fetchPriority="high" draggable={false} />
        <Suspense fallback={null}><Cubes still={still} /></Suspense>
      </div>
    </section>
  );
}

function Mini({ kind, label }: { kind: 'data' | 'prompt' | 'web'; label: string }) {
  return (
    <span className={`mini ${kind}`} aria-hidden="true">
      <span className="frame"><s /><s /><s /><span>{Array.from({ length: kind === 'data' ? 5 : 3 }, (_, n) => <i key={n} />)}</span></span>
      <span className="cursor"><svg viewBox="0 0 16 16"><path d="M1 1l5.200 14 2.500-6.300L15 6.200z" /></svg><b>{label}</b></span>
    </span>
  );
}

const words = (t: string) => t.split(' ').map((w, n) => <span className="w" key={w + n}>{w} </span>);
function About() {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (still) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.w', { color: '#b4b4b4', filter: 'blur(5px)' }, { color: '#1b1b1b', filter: 'blur(0px)', stagger: 0.1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 78%', end: 'bottom 45%', scrub: 0.4 } });
      gsap.from('.mini', { scale: 0.4, opacity: 0, rotate: 14, stagger: 0.15, duration: 0.8, ease: 'back.out(1.8)', scrollTrigger: { trigger: ref.current, start: 'top 75%' } });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <section className="about"><p ref={ref}>
      {words('I’m a data and AI generalist')}<Mini kind="data" label="Data" /> {words('focused on clear, useful')}<Mini kind="prompt" label="Prompts" /> {words('answers. I turn messy data and ideas into tools people can use.')}<Mini kind="web" label="Web" />
    </p></section>
  );
}

function Experience() {
  const [open, setOpen] = useState(0);
  return (
    <section id="experience">
      <Heading title="Where I’ve worked" sub="Data, prompts, IT and the web. Open a role to see what I did." />
      <div className="roles">
        {roles.map((r, i) => (
          <article key={r.title} className={open === i ? 'on' : ''}>
            <h3><button aria-expanded={open === i} aria-controls={`role-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
              <i className="num">{i + 1}</i><span>{r.title}</span><small>{r.org}</small><i className="plus" aria-hidden="true" />
            </button></h3>
            <div className="fold" id={`role-${i}`} inert={open !== i}><ul>{r.points.map((p) => <li key={p}>{p}</li>)}</ul></div>
          </article>
        ))}
      </div>
    </section>
  );
}

const Heading = ({ title, sub }: { title: string; sub: string }) => <div className="heading"><h2>{title}</h2><p>{sub}</p></div>;

export default function App() {
  useEffect(() => {
    if (still) return;
    const lenis = new Lenis({ autoRaf: true, anchors: true });
    lenis.on('scroll', ScrollTrigger.update);
    const stop = cinema();
    return () => { stop(); lenis.destroy(); };
  }, []);

  return (
    <>
      <Nav />
      <div className="lens top" aria-hidden="true" /><div className="lens bottom" aria-hidden="true" />
      <main>
        <Hero />
        <About />

        <section id="work">
          <Heading title="Selected work" sub="Six projects, all on GitHub. Each panel is a small sketch of the idea, so go ahead and tap it." />
          <div className="cards">
            {projects.map((p, n) => (
              <article className="card" key={p.name}>
                <div className="info">
                  <i className="num">{n + 1}</i>
                  <h3>{p.name}</h3>
                  <p>{p.blurb}</p>
                  <div><span className="tech">{p.tech}</span><a href={`${contact.github}/${p.repo}`} target="_blank" rel="noreferrer" aria-label={`${p.name} on GitHub`}>View on GitHub ↗</a></div>
                </div>
                <DemoPanel demo={p.demo} />
              </article>
            ))}
          </div>
        </section>

        <Experience />

        <section id="skills">
          <Heading title="What I work with" sub="The tools and methods behind the projects." />
          <div className="grid">
            {skills.map((s) => <div className="tile" key={s.key}><h3>{s.title}</h3><ul className="chips">{s.items.map((x) => <li key={x}>{x}</li>)}</ul></div>)}
            <div className="tile"><h3>Education</h3><p>Bayero University Kano<br />University education, Kano, Nigeria</p></div>
            <div className="tile"><h3>Certifications</h3><p>Data Analyst, Udemy<br />Data Analyst, Early Code Institute</p></div>
            <div className="tile"><h3>Languages</h3><p>English, spoken</p></div>
          </div>
        </section>

        <section className="contact" id="contact">
          <h2>Have something<br />in mind?</h2>
          <p>A dataset, a model or a website. Call or send a message.</p>
          <a className="btn light" href={`tel:${contact.phone.replace(/\s/g, '')}`}>{contact.phone}</a>
          <footer><span>Goodness Lawal, Abuja, Nigeria</span><span><a href={contact.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a><a href={contact.github} target="_blank" rel="noreferrer">GitHub ↗</a></span></footer>
        </section>
      </main>
    </>
  );
}
