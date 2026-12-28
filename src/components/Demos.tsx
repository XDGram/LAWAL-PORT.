import { useEffect, useRef, useState } from 'react';
import type { Demo } from '../content';

/** Becomes true the first time the element is on screen. */
function useSeen() {
  const ref = useRef<HTMLDivElement>(null), [seen, setSeen] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); o.disconnect(); } }, { threshold: 0.45 });
    o.observe(ref.current!);
    return () => o.disconnect();
  }, []);
  return [ref, seen] as const;
}

const lines = [['HA', 'Ina kasuwa take?', 'Where is the market?'], ['EN', 'Tana kusa.', 'It’s close by.'], ['HA', 'Na gode!', 'Thank you!']];
function Chat() {
  const [en, setEn] = useState(false);
  return (
    <div className="chat">
      {lines.map(([who, ha, eng], n) => (
        <div key={who + n} className={`line ${who === 'EN' ? 'me' : ''}`} style={{ transitionDelay: `${n * 0.35}s` }}><i>{who}</i><p key={String(en)}>{en ? eng : ha}</p></div>
      ))}
      <button className="pill" onClick={() => setEn(!en)}>{en ? 'Show Hausa' : 'Translate to English'}</button>
    </div>
  );
}

function Orders() {
  const [done, setDone] = useState([true, false, false, false]);
  return (
    <div className="window">
      <aside><b>GenServe</b>{['Assets', 'Work orders', 'Maintenance', 'Reports'].map((x, n) => <span key={x} className={n === 1 ? 'on' : ''}>{x}</span>)}</aside>
      <div className="pane"><b>Work orders</b>
        {['Oil and filter change', 'Battery check', 'Load test', 'Coolant top-up'].map((x, n) => (
          <button key={x} aria-pressed={done[n]} className={done[n] ? 'tick on' : 'tick'} onClick={() => setDone(done.map((d, k) => (k === n ? !d : d)))}><i />{x}</button>
        ))}
        <div className="bar"><u style={{ width: `${done.filter(Boolean).length * 25}%` }} /></div>
      </div>
    </div>
  );
}

function Queue() {
  const [n, setN] = useState(12);
  return (
    <div className="queue">
      <div className="ticket"><small>Now serving</small><strong key={n}>A{n}</strong></div>
      <ul>{[1, 2, 3].map((k) => <li key={n + k}><span>A{n + k}</span><small>{k === 1 ? 'Next' : 'Waiting'}</small></li>)}</ul>
      <button className="pill" onClick={() => setN(n >= 95 ? 12 : n + 1)}>Call next</button>
    </div>
  );
}

const ages = [['Current', 88], ['30 days', 62], ['60 days', 40], ['90+ days', 24]] as const;
function Ledger() {
  const [on, setOn] = useState(3);
  return (
    <div className="ledger"><b>Unpaid invoices by age</b>
      <div className="bars">{ages.map(([t, h], n) => (
        <button key={t} aria-pressed={on === n} className={on === n ? 'on' : ''} onClick={() => setOn(n)}><u style={{ height: `${h}%`, transitionDelay: `${n * 0.08}s` }} /><span>{t}</span></button>
      ))}</div>
      <p>{['Not due yet. Nothing to chase.', 'Send a friendly reminder.', 'Call the customer.', 'Start here. These are the oldest.'][on]}</p>
    </div>
  );
}

function Verify() {
  const [state, setState] = useState<'idle' | 'busy' | 'ok'>('idle'), timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const run = () => { setState('busy'); clearTimeout(timer.current); timer.current = window.setTimeout(() => setState('ok'), 1100); };
  return (
    <div className="verify">
      <div className={`pack ${state}`}><i /><b>Sample tablets</b><small>Reg. no. 00-0000</small></div>
      <p role="status">{state === 'idle' ? 'Check the number on the pack' : state === 'busy' ? 'Looking it up…' : 'Sample number found'}</p>
      <button className="pill" onClick={run}>{state === 'ok' ? 'Check again' : 'Check pack'}</button>
    </div>
  );
}

const jobs: [string, number[]][] = [['Data analyst', [94, 58, 35]], ['Prompt engineer', [61, 96, 48]], ['Web developer', [38, 52, 95]]];
function Match() {
  const [k, setK] = useState(0);
  const order = [...jobs].sort((a, b) => b[1][k] - a[1][k]).map((j) => j[0]);
  return (
    <div className="match">
      <div className="tabs">{['Data', 'AI', 'Web'].map((t, n) => <button key={t} aria-pressed={k === n} className={k === n ? 'on' : ''} onClick={() => setK(n)}>{t}</button>)}</div>
      <div className="jobs">{jobs.map(([t, m]) => <div key={t} style={{ transform: `translateY(${order.indexOf(t) * 112}%)` }}><span>{t}</span><div className="bar"><u style={{ width: `${m[k]}%` }} /></div></div>)}</div>
    </div>
  );
}

const demos: Record<Demo, () => React.JSX.Element> = { chat: Chat, orders: Orders, queue: Queue, ledger: Ledger, verify: Verify, match: Match };
export default function DemoPanel({ demo }: { demo: Demo }) {
  const [ref, seen] = useSeen(), Body = demos[demo];
  return <div ref={ref} className={`panel ${seen ? 'seen' : ''}`}><Body /></div>;
}
