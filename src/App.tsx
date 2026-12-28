import { lazy, Suspense, useEffect, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cinema } from './cinema';
import DemoPanel from './components/Demos';
import Icon, { type IconName } from './components/Icon';
import { contact, projects, roles, skills } from './content';
import { still } from './live';

const Globe = lazy(() => import('./components/Globe'));
gsap.registerPlugin(ScrollTrigger);
const links = [['Work', '#work'], ['Experience', '#experience'], ['Skills', '#skills'], ['Contact', '#contact']];
const out = { target: '_blank', rel: 'noreferrer' };

function Nav() {
  const [open, setOpen] = useState(false), [day, setDay] = useState(false), [moved, setMoved] = useState(false);
  useEffect(() => {
    // White text over the night sky, dark text over the white page.
    const read = () => { setMoved(scrollY > 40); const end = document.querySelector('#contact')!.getBoundingClientRect(); setDay(scrollY > innerHeight * 0.8 && end.top + end.height * 0.24 > 40); };
    read();
    addEventListener('scroll', read, { passive: true });
    return () => removeEventListener('scroll', read);
  }, []);
  const close = () => setOpen(false);
  return (
    <header className={`nav ${moved ? 'moved' : ''} ${day ? 'day' : ''} ${open ? 'open' : ''}`}>
      <a className="logo" href="#top" onClick={close}><svg viewBox="0 0 30 20" aria-hidden="true">{[[3, 17], [9, 17], [9, 11], [15, 5], [15, 11], [21, 11], [21, 17], [27, 17]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="2.3" />)}</svg>Goodness Lawal</a>
      <nav id="menu">{links.map(([t, h]) => <a key={h} href={h} onClick={close}>{t}</a>)}</nav>
      <a className="cta" href={`tel:${contact.phone.replace(/\s/g, '')}`}>Call me</a>
      <button className="burger" aria-expanded={open} aria-controls="menu" aria-label="Menu" onClick={() => setOpen(!open)}><i /><i /></button>
    </header>
  );
}

function Work() {
  const [n, setN] = useState(0), p = projects[n];
  return (
    <section id="work">
      <Heading title="Real problems, working tools">I’ve built {projects.length} projects for <b>health, trade, jobs, language and local services.</b></Heading>
      <div className="app">
        <div className="side" role="tablist" aria-label="Projects">
          {projects.map((x, k) => <button key={x.name} role="tab" id={`tab-${k}`} aria-selected={k === n} aria-controls="project" className={k === n ? 'on' : ''} onClick={() => setN(k)}><span>{k + 1}</span>{x.name}</button>)}
        </div>
        <div className="main" role="tabpanel" id="project" aria-labelledby={`tab-${n}`}>
          <div className="crumbs">
            <span><button aria-label="Previous project" onClick={() => setN((n + projects.length - 1) % projects.length)}>‹</button><button aria-label="Next project" onClick={() => setN((n + 1) % projects.length)}>›</button>All projects</span>
            <span>{p.name}<i>{n + 1} of {projects.length}</i></span>
          </div>
          <div className="body" key={p.name}>
            <div className="about">
              <ul className="chips"><li className="lang">{p.tech}</li>{p.parts.map((x) => <li key={x}>{x}</li>)}</ul>
              <h3>{p.name}</h3>
              <p>{p.blurb}</p>
              <a className="btn dark" href={`${contact.github}/${p.repo}`} {...out}>View on GitHub ↗</a>
            </div>
            <div className="try"><small>Try the idea</small><DemoPanel demo={p.demo} /></div>
          </div>
        </div>
      </div>
    </section>
  );
}

const Heading = ({ title, children }: { title: string; children: React.ReactNode }) => <div className="heading"><h2>{title}</h2><p>{children}</p></div>;
const Tile = ({ icon, title, children }: { icon: IconName; title: string; children: React.ReactNode }) => <div className="tile"><Icon name={icon} /><h3>{title}</h3>{children}</div>;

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
      <main>
        <section className="hero" id="top">
          <div className="sky" aria-hidden="true" />
          <Suspense fallback={null}><Globe still={still} wide={{ x: 0.5, y: 0.73, r: 0.165, text: 0.31 }} narrow={{ x: 0.5, y: 0.76, r: 0.4, text: 0.25 }} /></Suspense>
          <div className="words">
            <a className="news" href={`${contact.github}/${projects[0].repo}`} {...out}><i>Project</i>Sannu AI, for talking across languages ›</a>
            <h1>Turn messy data into tools people can use</h1>
            <p>I’m Goodness Lawal, an AI and data generalist in Abuja. I analyse data, engineer prompts, and build websites from start to finish.</p>
            <a className="btn" href="#work">See my work</a>
          </div>
        </section>

        <Work />

        <section id="experience">
          <Heading title="Where I’ve worked">Hands-on roles across <b>AI, data, IT and the web.</b></Heading>
          <div className="roles">
            {roles.map((r) => (
              <article key={r.title}><Icon name={r.icon} /><div><small>{r.org}</small><h3>{r.title}</h3></div><ul>{r.points.map((p) => <li key={p}>{p}</li>)}</ul></article>
            ))}
          </div>
        </section>

        <section id="skills">
          <Heading title="What I work with">The tools and methods <b>behind the projects.</b></Heading>
          <div className="grid">
            {skills.map((s) => <Tile key={s.title} icon={s.icon} title={s.title}><ul className="chips">{s.items.map((x) => <li key={x}>{x}</li>)}</ul></Tile>)}
            <Tile icon="cap" title="Education"><p><b>Bayero University Kano</b><br />University education, Kano, Nigeria</p></Tile>
            <Tile icon="award" title="Certifications"><p><b>Data Analyst</b>, Udemy<br /><b>Data Analyst</b>, Early Code Institute</p></Tile>
            <Tile icon="chat" title="Languages"><p><b>English</b>, spoken</p></Tile>
          </div>
        </section>

        <section className="contact" id="contact">
          <Suspense fallback={null}><Globe still={still} wide={{ x: 0.5, y: 1.0, r: 0.25, text: 0.54 }} narrow={{ x: 0.5, y: 0.96, r: 0.6, text: 0.44 }} /></Suspense>
          <div className="words">
            <h2>Have something in mind?</h2>
            <p>A dataset, a model or a website. Call or send a message.</p>
            <a className="btn" href={`tel:${contact.phone.replace(/\s/g, '')}`}>{contact.phone}</a>
            <div className="reach">
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
              <a href={contact.linkedin} {...out}>LinkedIn ↗</a>
              <a href={contact.github} {...out}>GitHub ↗</a>
            </div>
          </div>
          <footer><span>Goodness Lawal, Abuja, Nigeria</span><span><a href="#top">Back to top ↑</a></span></footer>
        </section>
      </main>
    </>
  );
}
