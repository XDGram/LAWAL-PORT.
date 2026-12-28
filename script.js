const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);
const clamp = v => Math.min(1, Math.max(0, v));
const progress = el => clamp(-el.getBoundingClientRect().top / (el.offsetHeight - innerHeight));

function fit(c) {
  const d = Math.min(devicePixelRatio, 2);
  c.width = c.clientWidth * d; c.height = c.clientHeight * d;
  const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
  return g;
}

// Two hands built from points: a soft human one and a networked machine one.
function handPoints(step) {
  const c = document.createElement('canvas'); c.width = 600; c.height = 300;
  const g = c.getContext('2d');
  g.lineCap = g.lineJoin = 'round';
  const line = (w, ...p) => { g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  line(62, 0, 215, 190, 170, 300, 150);          // forearm
  line(92, 310, 148, 370, 138);                  // palm
  line(30, 370, 112, 455, 108, 575, 150);        // index
  line(28, 380, 138, 455, 150, 525, 196);        // middle
  line(26, 372, 162, 425, 188, 470, 232);        // ring
  line(23, 355, 178, 385, 215, 412, 252);        // little
  line(34, 300, 135, 375, 72, 445, 66);          // thumb
  const data = g.getImageData(0, 0, 600, 300).data, pts = [];
  for (let y = 0; y < 300; y += step) for (let x = 0; x < 600; x += step) {
    const px = Math.round(x + (Math.random() - .5) * step), py = Math.round(y + (Math.random() - .5) * step);
    if (px >= 0 && px < 600 && py >= 0 && py < 300 && data[(py * 600 + px) * 4 + 3] > 128) pts.push([px, py]);
  }
  return pts;
}
const human = handPoints(5), machine = handPoints(11);
const links = [];
machine.forEach((a, i) => machine.slice(i + 1).forEach((b, j) => {
  if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 18) links.push([a, b]);
}));

const hands = $('#hands'), field = $('#field');
let hg, fg;
const resize = () => { hg = fit(hands); fg = fit(field); draw(performance.now()); };

function drawHands(t) {
  const w = hands.clientWidth, h = hands.clientHeight;
  hg.clearRect(0, 0, w, h);
  const intro = still ? 1 : 1 - Math.pow(1 - clamp(t / 2200), 3);
  const reach = progress($('.hero'));
  const s = Math.max(w * .47, 260) / 600;
  const offset = (1 - intro) * w * .5 + (1 - clamp(reach * 1.5)) * w * .06;
  const y = h * .5 - 140 * s + (w < 760 ? -h * .14 : 0);
  const bob = still ? 0 : Math.sin(t / 900) * 5;

  // human hand, from the left
  hg.save(); hg.translate(-offset, y + bob); hg.scale(s, s);
  for (const [x, py] of human) {
    hg.fillStyle = `hsl(${14 + py / 12} 34% ${38 + (300 - py) / 9}%)`;
    hg.beginPath(); hg.arc(x, py, 3.1, 0, 7); hg.fill();
  }
  hg.restore();

  // machine hand, mirrored from the right
  hg.save(); hg.translate(w + offset, y - bob + 10); hg.scale(-s, s);
  hg.strokeStyle = '#8a909c66'; hg.lineWidth = 1; hg.beginPath();
  for (const [a, b] of links) { hg.moveTo(a[0], a[1]); hg.lineTo(b[0], b[1]); }
  hg.stroke();
  machine.forEach(([x, py], i) => {
    hg.fillStyle = i % 13 ? '#2b2f38' : '#6c74ff';
    hg.beginPath(); hg.arc(x, py, i % 13 ? 2.6 : 4.2, 0, 7); hg.fill();
  });
  hg.restore();
}

// Bright flowing data terrain (the middle scene).
const words = ['ANALYSE', 'PROMPT', 'BUILD', 'DELIVER'];
function drawField(t) {
  const w = field.clientWidth, h = field.clientHeight, p = progress($('.flow'));
  fg.clearRect(0, 0, w, h);
  const time = (still ? 0 : t / 1400) + p * 8;
  for (let row = 0; row < 34; row++) {
    const depth = row / 33, scale = .25 + depth * depth * 1.3;
    for (let col = -30; col <= 30; col++) {
      const wave = Math.sin(col * .28 + time) * Math.cos(row * .3 - time * .7);
      const x = w / 2 + col * w * .028 * scale;
      const y = h * .42 + depth * depth * h * .6 + wave * 46 * scale;
      if (x < 0 || x > w) continue;
      fg.fillStyle = `hsl(${225 + col * 3 + wave * 40} 75% 62% / ${.2 + depth * .65})`;
      fg.beginPath(); fg.arc(x, y, 1 + scale * 1.8, 0, 7); fg.fill();
    }
  }
  // gentle depth: the portrait rises and turns as you scroll
  $('#portrait').style.transform = still ? 'none' : `perspective(900px) translateY(${(1 - clamp(p * 2.5)) * 50}px) rotateY(${(p - .5) * 12}deg) scale(${.95 + p * .07})`;
  const word = words[Math.min(3, Math.floor(p * 4))];
  if ($('#word').textContent !== word) $('#word').textContent = word;
}

const cards = [...document.querySelectorAll('.card')];
function scrollScenes() {
  const wide = innerWidth > 760;
  const enter = clamp(1 - $('.work').getBoundingClientRect().top / innerHeight);
  const settle = still ? 1 : clamp(enter * .4 + progress($('.work')) * .9);
  cards.forEach((c, i) => {
    const k = i - (cards.length - 1) / 2;
    c.style.transform = wide
      ? `translateY(${Math.abs(k) * 8 + (1 - settle) * (i % 2 ? 90 : -50)}px) rotateY(${-k * (7 + (1 - settle) * 18)}deg) rotateZ(${k * (1 - settle) * 5}deg)`
      : 'none';
  });
  const g = $('#giant');
  g.style.transform = `translateX(${-progress($('.outro')) * Math.max(0, g.offsetWidth - innerWidth)}px)`;
}

const visible = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
function draw(t) {
  if (visible($('.hero'))) drawHands(t);
  if (visible($('.flow'))) drawField(t);
  scrollScenes();
}
document.querySelectorAll('.bar').forEach(b =>
  new IntersectionObserver(([e]) => b.classList.toggle('on', e.isIntersecting), { threshold: 1, rootMargin: '0px 0px -15% 0px' }).observe(b));

addEventListener('resize', resize);
resize();
if (still) addEventListener('scroll', () => draw(performance.now()), { passive: true });
else requestAnimationFrame(function loop(t) { draw(t); requestAnimationFrame(loop); });
