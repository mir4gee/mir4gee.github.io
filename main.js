import { stage, digits, Grid, glyph, motion, setPaused } from './dots.js';
import { CPU } from './cpu.js';
import { PROJECTS } from './projects.js';
import { JOBS, paintJob } from './jobs.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const press = (group, btn) => group.forEach(b => b.setAttribute('aria-pressed', b === btn));
const root = document.documentElement;

/* Navigation, theme, motion */
const nav = $('#nav'), menuBtn = $('#menu-btn');
const openMenu = o => { nav.classList.toggle('open', o); menuBtn.setAttribute('aria-expanded', o); menuBtn.textContent = o ? 'Close' : 'Menu'; };
menuBtn.onclick = () => openMenu(!nav.classList.contains('open'));
$$('#menu a').forEach(a => a.onclick = () => openMenu(false));
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { openMenu(false); menuBtn.focus(); } });

const sections = $$('main > section'), links = $$('#menu a'), articles = $$('.work'), toc = $$('.toc a');
function onScroll() {
  const under = sections.findLast(s => s.getBoundingClientRect().top <= 30) || sections[0];
  nav.classList.toggle('paper', under.classList.contains('paper')); nav.classList.toggle('ink', under.classList.contains('ink'));
  const here = sections.findLast(s => s.getBoundingClientRect().top <= innerHeight * .4);
  links.forEach(a => a.classList.toggle('on', a.hash === '#' + here?.id));
  const art = articles.findLast(s => s.getBoundingClientRect().top <= innerHeight * .4) || articles[0];
  toc.forEach(a => a.classList.toggle('on', a.hash === '#' + art.id));
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();

const themeBtn = $('#theme'), motionBtn = $('#motion');
const labelTheme = () => themeBtn.setAttribute('aria-label', `Switch to ${root.dataset.theme === 'dark' ? 'light' : 'dark'} theme`);
themeBtn.onclick = () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('theme', root.dataset.theme); } catch {} labelTheme(); setPaused(motion.paused); drawDigits(); };
const labelMotion = () => { motionBtn.setAttribute('aria-pressed', motion.paused); motionBtn.setAttribute('aria-label', motion.paused ? 'Play motion' : 'Pause motion'); };
motionBtn.onclick = () => { setPaused(!motion.paused); labelMotion(); };
labelTheme(); labelMotion();

const beat = v => { const d = v - Math.floor(v) - .5; return Math.exp(-260 * d * d); };
const eeg = (u, ch, t) => Math.sin(u * 9 + ch * 1.7 - t * 2.1) * .45 + Math.sin(u * 23 + ch * 4.1 - t * 3.7) * .3 + Math.sin(u * 51 - ch * 2.3 - t * 6) * .2 + beat(u * 3 - t * .35 + ch * .13) * 1.5;
const pointer = (el, p = { x: -999, y: -999 }) => { el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); p.x = e.clientX - r.left; p.y = e.clientY - r.top; }); el.addEventListener('pointerleave', () => p.x = p.y = -999); return p; };

/* Hero: requests flow into three servers. Click one to take it down: its lanes move over and nothing is lost. */
{ const N = 15, lane = Array.from({ length: N }, (_, i) => ({ home: Math.floor(i / 5), at: Math.floor(i / 5) })), down = [false, false, false], cv = $('#hero-canvas'), btn = $('#unplug'), out = $('#served'), p = pointer(cv);
  let auto = true, timer = 3.5, turn = 0, flow = 2.2, served = 0, box = [], shown = '';
  const up = () => down.filter(d => !d).length;
  const label = () => { btn.textContent = up() ? 'Unplug a server' : 'Plug them back in'; const s = `${Math.floor(served).toLocaleString('en-IN')} answered, 0 lost${up() ? '' : ', the rest are waiting'}`; if (s !== shown) out.textContent = shown = s; };
  const flip = i => { auto = false; down[i] = !down[i]; label(); art.kick(); };
  const hit = e => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return box.findIndex(b => x > b[0] - 8 && x < b[0] + b[2] + 8 && y > b[1] - 8 && y < b[1] + b[3] + 8); };
  cv.addEventListener('click', e => { const i = hit(e); if (i >= 0) flip(i); }); cv.addEventListener('pointermove', e => cv.style.cursor = hit(e) >= 0 ? 'pointer' : '');
  btn.onclick = () => { if (up()) { flip([1, 0, 2].find(i => !down[i])); } else { down.fill(false); auto = false; label(); art.kick(); } };
  const art = stage(cv, (c, w, h, t, dt, k) => {
    if (auto && !motion.paused && (timer -= dt) < 0) { if (up() === 3) { down[turn++ % 3] = true; timer = 3; } else { down.fill(false); timer = 3.5; } }
    const live = up(); if (live) { flow += dt; served += dt * 42; } label();
    const small = w < 700, step = small ? 6 : 8, sw = small ? 58 : Math.min(170, w * .13), cell = sw / 17, sh = cell * 7, X = w * (small ? .6 : .68), cy = i => h * (.2 + .3 * i), end = X + sw + (small ? 40 : 120); box = [0, 1, 2].map(i => [X, cy(i) - sh / 2, sw, sh]); const over = box.findIndex(b => p.x > b[0] - 8 && p.x < b[0] + b[2] + 8 && p.y > b[1] - 8 && p.y < b[1] + b[3] + 8);
    lane.forEach((l, i) => {
      const goal = !down[l.home] || !live ? l.home : [0, 1, 2].filter(j => !down[j]).sort((a, b) => Math.abs(a - l.home) - Math.abs(b - l.home) || (i % 2 ? a - b : b - a))[0], moved = goal !== l.home; l.at = motion.paused ? goal : l.at + (goal - l.at) * Math.min(1, dt * 5);
      const y0 = h * (.06 + .88 * i / (N - 1)), y1 = cy(l.at) + ((i % 5) - 2) * cell * 1.1;
      for (let x = step / 2; x < X - 6; x += step) {
        const u = x / X, e = u * u * u * (u * (6 * u - 15) + 10), f = (x / step - flow * (9 + i % 4 * 2) + i * 7.3) % 19, on = (f + 19) % 19 < 6, s = step * (on ? .6 : .26); let y = y0 + (y1 - y0) * e;
        const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy); if (d < 70 && over < 0) y += (dy < 0 ? -1 : 1) * (1 - d / 70) ** 2 * 34;
        c.fillStyle = on && (moved || !live) ? k.hot : k.fg; c.globalAlpha = on ? 1 : .35; c.fillRect(x, y - s / 2, s, s);
      }
    });
    c.globalAlpha = 1;
    for (let i = 0; i < 3; i++) { const top = cy(i) - sh / 2, dead = down[i], lit = over === i;
      for (let a = 0; a < 17; a++) for (let b = 0; b < 7; b++) { const edge = !a || !b || a === 16 || b === 6; let z = .78, f = lit && edge ? k.hot : k.fg;
        if (dead) { if (!edge || (a + b) % 2) continue; f = lit ? k.hot : k.dim; z = .5; } else if (!edge) { const v = Math.sin(a * 12.9 + b * 78.2 + i * 37 + Math.floor(t * 7)) * 43758.5; z = a > 13 ? .7 : v - Math.floor(v) > .55 ? .62 : .2; if (a > 13 && b === 3) f = k.hot; }
        c.fillStyle = f; c.fillRect(X + a * cell, top + b * cell, cell * z, cell * z); }
      if (!dead) for (let x = X + sw + 8; x < end; x += step) { const u = (x - X - sw) / (end - X - sw), e = u * u * (3 - 2 * u); c.fillStyle = k.fg; c.globalAlpha = .6; c.fillRect(x, cy(i) + (h / 2 - cy(i)) * e - 1.5, 3, 3); c.globalAlpha = 1; } }
    if (live) for (let x = end + (flow * 40) % (step * 1.6); x < w; x += step * 1.6) { c.fillStyle = k.fg; const s = step * .7; c.fillRect(x, h / 2 - s / 2, s, s); }
  }, { still: 2.2 }); }

/* Shared: buttons and sliders under a dot picture. list items are [name, onclick, pressed] or a slider object. */
function controls(ctl, spec, state, kick) {
  ctl.replaceChildren(); if (!spec.controls) return; const msg = document.createElement('span'); msg.setAttribute('aria-live', 'polite'); msg.textContent = spec.hint || '';
  const list = spec.controls(state, m => { msg.textContent = m; kick(); }), group = !spec.free && list.length > 1, bs = [];
  for (const x of list) if (Array.isArray(x)) { const [name, fn, on] = x, b = document.createElement('button'); b.textContent = name; if (group) b.setAttribute('aria-pressed', !!on); b.onclick = () => { fn(b); if (group) press(bs, b); kick(); }; bs.push(b); ctl.append(b); }
    else { const l = document.createElement('label'), i = document.createElement('input'); Object.assign(i, { type: 'range', min: x.min, max: x.max, value: x.value }); i.setAttribute('aria-label', x.name); i.oninput = () => { x.fn(+i.value); kick(); }; l.append(x.label, i, x.end); ctl.append(l); }
  ctl.append(msg);
}

/* Internship pictures */
$$('.job-fig').forEach(f => { const job = JOBS[f.dataset.job], state = job.init(), cv = $('canvas', f), p = pointer(cv), paint = paintJob(job, state); const s = stage(cv, (c, w, h, t, dt, k) => paint(c, w, h, t, dt, k, motion.paused, p), { still: 2 }); controls($('.v-ctl', f), job, state, () => s.kick()); });

/* Quantisation experiment. Post-training AUROC, seed 0, from the paper's generated values. */
const AUROC = { 32: { 32: .893, 8: .893, 4: .892, 3: .892, 2: .865 }, 8: { 32: .641, 8: .642, 4: .634, 3: .612, 2: .491 } };
const q = { w: 32, a: 32 };
const qStage = stage($('#quant-canvas'), (c, w, h, t, dt, k) => {
  const rows = 11, step = 6, H = h / rows, lev = q.w === 32 ? 0 : q.w === 8 ? 18 : q.w === 4 ? 9 : q.w === 3 ? 6 : 3;
  for (let r = 0; r < rows; r++) for (let x = 3; x < w; x += step) {
    let v = eeg(x / 760, r * 1.3, t * .6); const spike = v > .95;
    if (lev) v = Math.round(v * lev / 2) / lev * 2;
    if (q.a === 8) { const j = Math.sin(x * 12.9 + r * 78.2 + Math.floor(t * 8)) * 43758.5; v = v * .35 + (j - Math.floor(j) - .5) * 2.1; }
    const hot = spike && q.a === 32; c.fillStyle = hot ? k.hot : k.fg; c.globalAlpha = hot ? 1 : .72; const s = hot ? 4.5 : 3; c.fillRect(x, H * (r + .55) - v * H * .52, s, s);
  }
  c.globalAlpha = 1;
}, { still: 3 });
function updateQuant() {
  const s = AUROC[q.a][q.w], bad = s < .7, text = s.toFixed(3); digits($('#auroc'), text, bad); $('#auroc').setAttribute('aria-label', text);
  const v = $('#verdict'); v.textContent = `${text} · ${s < .5 ? 'no better than a coin flip' : bad ? 'mostly lost' : s < .89 ? 'still works' : q.w === 32 ? 'full precision' : 'no real loss'}`; v.classList.toggle('bad', bad);
  $('#quant-note').textContent = q.a === 8
    ? (q.w === 2 ? 'Both at their lowest, and the model is guessing. The paper traces most of this damage to the activations, and recovers it by calibrating them better.' : 'There it is. The weights were never the problem: rounding the activations to 8 bits is what breaks this model.')
    : (q.w === 2 ? 'One sixteenth of the bits, and it still works. So the weights are not what breaks. Now try the activations.' : q.w === 32 ? 'Start with the weights. Take them all the way down to 2 bits.' : 'Hardly a scratch. Keep going down.');
  qStage.kick();
}
for (const [id, key] of [['#wbits', 'w'], ['#abits', 'a']]) $$(id + ' button').forEach((b, i, all) => b.onclick = () => { q[key] = +b.dataset.v; press(all, b); updateQuant(); });

/* Dot numerals */
function drawDigits() { $$('.counts .digits').forEach(c => digits(c, c.dataset.n)); updateQuant(); }
drawDigits(); let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(drawDigits, 120); });


/* Run something the first time it is seen */
const once = (el, fn) => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); fn(); } }, { threshold: .5 }); o.observe(el); };

/* Record numbers count up once */
$$('.counts .digits').forEach(c => once(c, () => { if (motion.paused) return; const n = c.dataset.n, d = (n.split('.')[1] || '').length, t0 = performance.now(); const f = now => { const u = Math.min(1, (now - t0) / 1100), v = (n * (1 - (1 - u) ** 3)).toFixed(d); digits(c, u < 1 ? v.padStart(n.length, '0') : n, u < 1); if (u < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }));

/* Latency race, at true speed */
{ const fig = $('#race'), bars = $$('.bars li', fig).map(li => ({ ms: +li.dataset.ms, i: $('i', li) })); let id = 0;
  bars.forEach(b => b.i.style.setProperty('--w', b.ms / 17 + '%'));
  const run = () => { const me = ++id, t0 = performance.now(); const f = now => { if (me !== id) return; const e = now - t0; bars.forEach(b => b.i.style.setProperty('--p', Math.max(0, Math.min(1, e / b.ms)))); if (e < 1700) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  $('button', fig).onclick = run; once(fig, () => motion.paused || run()); }

/* Neuro-GPT: session-E accuracy per user, cross-subject against calibrated */
{ const fig = $('#calib'), A = [.663, .431, .778, .514, .499, .472, .649, .712, .572], Z = [.810, .568, .911, .723, .325, .627, .825, .852, .754], pos = v => (v - .25) / .75 * 100 + '%';
  $('.people', fig).innerHTML = A.map((a, i) => `<li><span>P${i + 1}</span><span class="t"><i class="g" style="left:${pos(a)}"></i><i style="left:${pos(a)}"></i></span><b></b></li>`).join('');
  const li = $$('.people li', fig), btn = $$('button', fig);
  const show = c => { press(btn, btn[+c]); li.forEach((l, i) => { const v = c ? Z[i] : A[i]; $('i:last-child', l).style.left = pos(v); $('b', l).textContent = Math.round(v * 100) + '%'; l.classList.toggle('up', c && v > A[i]); }); $('.say', fig).textContent = c ? 'average 71.1%; P5 got worse' : 'average 58.8%'; };
  btn[0].onclick = () => show(false); btn[1].onclick = () => show(true); show(false); once(fig, () => setTimeout(() => btn[0].ariaPressed === 'true' && show(true), 900)); }

/* Curved spaces */
{ const fig = $('#geometry'), btn = $$('button', fig); let tree = true;
  const s = stage($('canvas', fig), (c, w, h, t, dt, k) => {
    const R = Math.min(w, h) / 2 - 6, X = w / 2, Y = h / 2, dot = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }; c.lineWidth = 1.3;
    if (tree) { c.strokeStyle = k.line; for (const r of [.462, .762, .905, 1]) { c.beginPath(); c.arc(X, Y, R * r, 0, 7); c.stroke(); }
      const P = (d, a) => { const r = Math.tanh(d * .62) * R; return [X + Math.cos(a) * r, Y + Math.sin(a) * r]; };
      const grow = (d, a, span, n) => { const [x, y] = P(d, a); if (d < 5) for (let i = 0; i < n; i++) { const b = a + ((i + .5) / n - .5) * span, [u, v] = P(d + 1, b); c.strokeStyle = d < 1 ? k.hot : k.fg; c.globalAlpha = d < 1 ? 1 : .75; c.beginPath(); c.moveTo(x, y); c.lineTo(u, v); c.stroke(); c.globalAlpha = 1; grow(d + 1, b, span / n, 2); } dot(x, y, Math.max(1.2, 6 - d * 1.1), d < 2 ? k.hot : k.fg); };
      grow(0, t * .12, Math.PI * 2, 3);
    } else { const tilt = .42, pr = (la, lo) => { const x = Math.cos(la) * Math.sin(lo), y = Math.sin(la), z = Math.cos(la) * Math.cos(lo); return [X + x * R, Y - (y * Math.cos(tilt) - z * Math.sin(tilt) * -1) * R, z * Math.cos(tilt) - y * Math.sin(tilt)]; };
      c.strokeStyle = k.line; c.beginPath(); c.arc(X, Y, R, 0, 7); c.stroke();
      for (let a = -75; a <= 75; a += 15) for (let o = 0; o < 360; o += 7.5) { const [x, y, z] = pr(a * Math.PI / 180, o * Math.PI / 180 + t * .25); if (z > 0) dot(x, y, 1.1, k.dim); }
      const ring = Array.from({ length: 9 }, (_, i) => pr(.32 * Math.sin(i * 1.4), i / 9 * Math.PI * 2 + t * .25)); ring.forEach((p, i) => { const n = ring[(i + 1) % 9]; c.strokeStyle = k.hot; c.globalAlpha = p[2] > 0 && n[2] > 0 ? 1 : .22; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(n[0], n[1]); c.stroke(); dot(p[0], p[1], 5, k.hot); }); c.globalAlpha = 1; }
  });
  btn.forEach((b, i) => b.onclick = () => { tree = !i; press(btn, b); $('.say', fig).textContent = tree ? 'hyperbolic space' : 'spherical space'; s.kick(); }); }

/* RISC-V */
{ const fig = $('#cpu'), say = $('.say', fig), run = $('[data-a=run]', fig), st = $$('.stages li', fig), out = $$('.out td', fig); let cpu = new CPU(), on = false, id = 0;
  const show = (pc = cpu.pc, ins = cpu.ins.s) => { st.forEach((l, i) => l.classList.toggle('on', cpu.cycle > 0 && i === cpu.stage)); $('.pc', fig).textContent = '0x' + pc.toString(16).padStart(3, '0'); $('.ins', fig).textContent = ins; $('.cyc b', fig).textContent = cpu.cycle; cpu.result.forEach((v, i) => { out[i].textContent = v ?? '·'; out[i].classList.toggle('set', v !== null); }); };
  const stop = m => { on = false; id++; run.textContent = cpu.done ? 'Run again' : 'Run'; say.textContent = m; };
  const tick = () => { const pc = cpu.pc, s = cpu.ins.s; cpu.tick(); show(pc, s); if (cpu.done) stop('halted, all four correct'); };
  const start = () => { if (cpu.done) cpu = new CPU(); on = true; const me = ++id; run.textContent = 'Pause'; say.textContent = 'running'; let last = performance.now(), debt = 0; const f = now => { if (me !== id) return; debt += Math.min(100, now - last) * .1; last = now; while (debt >= 1 && on) { debt--; tick(); } if (on) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  run.onclick = () => on ? stop('paused') : start();
  $('[data-a=step]', fig).onclick = () => { if (cpu.done) cpu = new CPU(); if (on) stop('paused'); tick(); if (!cpu.done) say.textContent = 'one clock cycle'; };
  $('[data-a=reset]', fig).onclick = () => { cpu = new CPU(); stop('ready'); show(); };
  show(); once(fig, () => motion.paused || cpu.cycle || start()); }

let openProject;
/* Software catalogue. On a phone the panel opens under the row it belongs to. */
{ const rows = $('#rows'), view = $('#view'), home = view.parentElement, small = matchMedia('(max-width:860px)'); let cur = 0, state = {};
  PROJECTS.forEach((p, i) => { const li = document.createElement('li'), b = document.createElement('button'), n = document.createElement('span'), g = document.createElement('span'); n.textContent = p.name; g.textContent = p.tag; g.className = p.now ? 'mono now' : 'mono dim'; b.append(n, g); b.setAttribute('aria-controls', 'view'); b.onclick = () => pick(i, true); li.append(b); rows.append(li); });
  const vp = pointer($('#v-canvas')); const s = stage($('#v-canvas'), (c, w, h, t, dt, k) => { const g = new Grid(c, w, h, w < 500 ? 3 : 4); PROJECTS[cur].draw(g, t, dt, state, motion.paused); g.paint(k, vp, motion.paused ? 1 : t / .5); }, { still: 3.4 });
  const place = () => small.matches ? rows.children[cur].append(view) : home.append(view);
  function pick(i, user) {
    const p = PROJECTS[i], before = rows.children[i].getBoundingClientRect().top; cur = i; state.a?.pause(); state = p.init?.() ?? {};
    $$('#rows > li > button').forEach((b, j) => b.setAttribute('aria-expanded', j === i)); place();
    if (user && small.matches) scrollBy({ top: rows.children[i].getBoundingClientRect().top - before, behavior: 'instant' });
    $('#v-name').textContent = p.name; $('#v-tag').textContent = p.kind; $('#v-desc').textContent = p.desc; $('#v-how').replaceChildren(...(p.how || []).map(x => { const li = document.createElement('li'); li.textContent = x; return li; })); $('#v-fact').textContent = p.fact; $('#v-canvas').setAttribute('aria-label', `Moving dot picture of ${p.name}`);
    const link = $('#v-link'); link.textContent = p.note || ''; if (p.link) { const a = document.createElement('a'); a.href = p.link[0]; a.textContent = p.link[1] + ' ↗'; link.append(a); }
    controls($('#v-ctl'), p, state, () => s.kick());
    s.restart();
  }
  small.addEventListener('change', place); pick(0);
  rows.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d || !e.target.matches('#rows > li > button')) return; const seen = [...rows.children].filter(l => !l.hidden), i = seen.indexOf(rows.children[cur]) + d; if (!seen[i]) return; e.preventDefault(); const b = $('button', seen[i]); pick([...rows.children].indexOf(seen[i]), true); b.focus({ preventScroll: true }); });
  openProject = i => { if (rows.children[i].hidden) $('#filter button').click(); pick(i); rows.children[i].scrollIntoView({ block: small.matches ? 'start' : 'center' }); $('button', rows.children[i]).focus({ preventScroll: true }); };
  const chips = $$('#filter button');
  chips.forEach(b => b.onclick = () => { press(chips, b); const f = b.dataset.f; PROJECTS.forEach((p, i) => rows.children[i].hidden = !p.is.includes(f)); if (rows.children[cur].hidden) pick(PROJECTS.findIndex(p => p.is.includes(f))); }); }

/* Contact */
{ const mail = 'kushagraiitr2027@gmail.com', bs = $$('#topics button'), copy = $('#copy');
  bs.forEach(b => b.onclick = () => { press(bs, b); $('#write').href = `mailto:${mail}?subject=${encodeURIComponent(b.dataset.s)}`; });
  copy.onclick = async () => { try { await navigator.clipboard.writeText(mail); copy.textContent = 'Copied'; } catch { copy.textContent = 'Select the address to copy it'; } setTimeout(() => copy.textContent = 'Copy', 1800); }; }

/* The name, in dots that get out of the way */
{ const cv = $('#name'), p = pointer(cv); let pts = [], size = 0;
  const lay = () => { const w = cv.clientWidth, lines = w < 700 ? ['KUSHAGRA', 'AGRAWAL'] : ['KUSHAGRA AGRAWAL'], u = w / (Math.max(...lines.map(l => l.length)) * 6 - 1), tall = w < 700 ? 1.35 : 1.9; cv.style.height = lines.length * u * 7 * tall + (lines.length - 1) * u * 1.6 + 'px'; pts = []; size = u / 2;
    lines.forEach((l, r) => [...l].forEach((ch, i) => { for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++) if (glyph(ch, x, y)) { const ny = tall > 1.5 ? 4 : 3; for (let a = 0; a < 2; a++) for (let b = 0; b < ny; b++) { const X = (i * 6 + x + a / 2 + .25) * u, Y = r * u * (7 * tall + 1.6) + (y + (b + .5) / ny) * u * tall; pts.push({ X, Y, x: X, y: Y, vx: 0, vy: 0 }); } } })); };
  lay(); let lw = cv.clientWidth; new ResizeObserver(() => { if (cv.clientWidth !== lw) { lw = cv.clientWidth; lay(); } }).observe(cv);
  stage(cv, (c, w, h, t, dt, k) => { const R = Math.max(60, w * .07), z = size * .36; for (const o of pts) { if (!motion.paused) { const dx = o.x - p.x, dy = o.y - p.y, d = Math.hypot(dx, dy) || 1; if (d < R) { const f = (1 - d / R) * 2600 * dt; o.vx += dx / d * f; o.vy += dy / d * f; } o.vx += (o.X - o.x) * 60 * dt; o.vy += (o.Y - o.y) * 60 * dt; const damp = Math.exp(-7 * dt); o.vx *= damp; o.vy *= damp; o.x += o.vx * dt * 6; o.y += o.vy * dt * 6; } else { o.x = o.X; o.y = o.Y; } const away = Math.hypot(o.x - o.X, o.y - o.Y); c.fillStyle = away > 5 ? k.hot : k.fg; c.beginPath(); c.arc(o.x, o.y, z, 0, 7); c.fill(); } }); }

/* Sections rise once as they enter */
{ const els = $$('.split-head > *, .panel, .work-text, .work figure, .cat, .job, .counts li, .two > div, .record > h2, .write'); const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); o.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }); els.forEach(e => { e.classList.add('rise'); o.observe(e); }); }

/* Search: Ctrl K, / or the magnifier */
{ const box = $('#palette'), q = $('#pal-q'), ul = $('#pal-list'); let hits = [], at = 0;
  const go = h => () => { location.hash = h; };
  const all = [...PROJECTS.map((p, i) => [p.name, p.tag, () => openProject(i)]), ...$$('#menu a').map(a => [a.textContent, 'Section', go(a.hash)]), ...$$('.toc a').map(a => [a.firstChild.textContent, 'Research', go(a.hash)]), ['Download CV', 'PDF', () => $('.cv').click()], ['Write to me', 'Email', () => $('#write').click()], ['GitHub', 'Link', () => open('https://github.com/mir4gee', '_blank', 'noopener')], ['LinkedIn', 'Link', () => open('https://www.linkedin.com/in/kushagraiitr2027/', '_blank', 'noopener')], ['Switch theme', 'Light or dark', () => themeBtn.click()], ['Pause or play motion', 'Setting', () => motionBtn.click()]];
  const mark = () => { [...ul.children].forEach((l, i) => l.setAttribute('aria-selected', i === at)); q.setAttribute('aria-activedescendant', hits.length ? 'pal-' + at : ''); ul.children[at]?.scrollIntoView({ block: 'nearest' }); };
  const run = i => { const h = hits[i]; if (!h) return; box.close(); h[2](); };
  const list = () => { const w = q.value.toLowerCase().split(/\s+/).filter(Boolean); hits = all.filter(a => w.every(x => (a[0] + ' ' + a[1]).toLowerCase().includes(x))); at = 0; ul.replaceChildren(...hits.map((h, i) => { const l = document.createElement('li'), s = document.createElement('span'); l.id = 'pal-' + i; l.setAttribute('role', 'option'); s.className = 'mono dim'; s.textContent = h[1]; l.append(h[0], s); l.onclick = () => run(i); l.onpointermove = () => { if (at !== i) { at = i; mark(); } }; return l; })); if (!hits.length) { const l = document.createElement('li'); l.textContent = 'Nothing by that name. Try "rust" or "research".'; l.className = 'none'; ul.append(l); } mark(); };
  const show = () => { if (box.open) return; q.value = ''; box.showModal(); list(); };
  $('#find').onclick = show; q.oninput = list; box.onclick = e => { if (e.target === box) box.close(); };
  q.onkeydown = e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d && hits.length) { e.preventDefault(); at = (at + d + hits.length) % hits.length; mark(); } else if (e.key === 'Enter') { e.preventDefault(); run(at); } };
  addEventListener('keydown', e => { if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !e.target.closest('input'))) { e.preventDefault(); show(); } }); }
