import { useEffect, useState } from 'react';
import Lenis from 'lenis';
import DataDisc from './components/DataDisc';
import Glass from './components/Glass';
import Hero from './components/Hero';
import Work from './components/Work';
import { contact, roles, skills } from './content';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const links = [['Work', '#work'], ['Experience', '#experience'], ['Skills', '#skills']];

export default function App() {
  const [open, setOpen] = useState(0);

  useEffect(() => {
    if (still) return;
    const lenis = new Lenis({ autoRaf: true, anchors: true });
    return () => lenis.destroy();
  }, []);

  return (
    <>
      <DataDisc still={still} />
      <header className="nav">
        <a className="logo" href="#top" aria-label="Goodness Lawal, back to top"><i /></a>
        <Glass radius={99} className="menu"><nav>{links.map(([t, h]) => <a key={h} href={h}>{t}</a>)}</nav></Glass>
        <a className="soft small" href="#contact">Contact</a>
      </header>

      <main>
        <Hero still={still} />
        <Work />

        <section className="experience" id="experience">
          <h2>Where I’ve <em>worked</em></h2>
          <Glass radius={32} className="roles">
            {roles.map((r, i) => (
              <article key={r.title} className={open === i ? 'on' : ''}>
                <h3><button aria-expanded={open === i} aria-controls={`role-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
                  <span>{r.title}</span><small>{r.org}</small><i className={`plus ${open === i ? 'on' : ''}`} aria-hidden="true" />
                </button></h3>
                <div className={`fold ${open === i ? 'on' : ''}`} id={`role-${i}`} inert={open !== i}><ul>{r.points.map((p) => <li key={p}>{p}</li>)}</ul></div>
              </article>
            ))}
          </Glass>
        </section>

        <section className="skills" id="skills">
          <h2>What I <em>work with</em></h2>
          <div className="grid">
            {skills.map((s) => (
              <Glass key={s.key} radius={28} className="tile"><h3>{s.title}</h3><ul className="chips">{s.items.map((x) => <li key={x}>{x === 'RAG' ? 'Retrieval-augmented generation (RAG)' : x}</li>)}</ul></Glass>
            ))}
            <Glass radius={28} className="tile"><h3>Education</h3><p>Bayero University Kano<br />University education, Kano, Nigeria</p></Glass>
            <Glass radius={28} className="tile"><h3>Certifications</h3><p>Data Analyst, Udemy<br />Data Analyst, Early Code Institute</p></Glass>
            <Glass radius={28} className="tile"><h3>Languages</h3><p>English, spoken</p></Glass>
          </div>
        </section>

        <section className="contact" id="contact">
          <h2>Have a dataset, a model or a website <em>in mind?</em></h2>
          <p>Call or send a message.</p>
          <div className="contact-links">
            <a className="dark" href={`tel:${contact.phone.replace(/\s/g, '')}`}>{contact.phone}</a>
            <a className="soft" href={contact.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
            <a className="soft" href={contact.github} target="_blank" rel="noreferrer">GitHub ↗</a>
          </div>
          <footer>Goodness Lawal, Abuja, Nigeria</footer>
        </section>
      </main>
    </>
  );
}
