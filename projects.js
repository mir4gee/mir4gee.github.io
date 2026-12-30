// The software catalogue: copy, links and one dithered scene per project.
const repo = n => [`https://github.com/mir4gee/${n}`, 'Repository'];
const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const noise = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

// Measured p95 time to first token (s) and cost ($ per million tokens), one point per 10 s from t = 20 s.
// inference-lab/day1/results: flood-1 and trickle-1.
const FLOOD = { alert: [18, 43], name: 'LATENCY', y: [.039,.038,.037,.036,.034,.029,.02,.019,.019,.019,.019,.909,.966,.972,.974,.976,.972,.967,.966,.967,.967,.966,.967,.966,.967,.967,.967,.967,.967,.967,.966,.967,.965,.966,.965,.966,.965,.966,.965,.961,.957,.941,.911,.036,.036,.036,.036,.036,.035,.034,.035,.034,.034,.035,.035], z: [2.23,1.44,1.06,.84,.7,.7,.69,.69,.68,.68,.68,.3,.05,.03,.02,.02,.01,.01,.01,.01,.01,.01,.01,.01,.01,.01,.01,.01,.01,.01,.01,.01,.01,.01,.01,.01,.01,.01,.01,.01,.02,.02,.04,.12,.7,.7,.7,.7,.7,.7,.69,.7,.69,.71,.86] };
const TRICKLE = { alert: [28, 38], name: 'COST', y: [.037,.037,.036,.036,.036,.035,.035,.035,.035,.034,.035,.036,.036,.035,.036,.036,.019,.019,.019,.019,.019,.019,.019,.019,.019,.019,.019,.019,.019,.019,.019,.019,.019,.019,.019,.019,.019,.019,.02,.035,.037,.037,.036,.035,.034,.029,.02,.019,.019,.019,.019,.019,.019,.019,.019], z: [2.96,1.68,1.18,.9,.73,.7,.71,.7,.71,.7,.71,.74,.89,1.12,1.52,2.36,4.98,7.38,6.98,6.98,7.47,6.98,6.98,7.47,6.98,6.98,7.47,6.98,6.98,7.47,6.98,6.98,7.1,6.98,6.98,6.98,7.3,6.98,6.54,2.67,1.61,1.17,.92,.75,.69,.69,.69,.68,.68,.68,.68,.68,.68,.68,.84] };

// Loudness of tiny-voice.mp3, 110 slices.
const VOICE = [.00,.00,.00,.00,.00,.00,.05,.72,.63,.74,.68,.48,.23,.00,.00,.00,.00,.00,.00,.00,.00,.00,.00,.00,.00,.14,.51,.93,.63,.26,.76,.58,.49,.23,.15,.58,.57,.43,.30,.12,.42,.14,.14,.10,.07,.00,.00,.00,.00,.00,.00,.00,.00,.00,.00,.00,.00,.00,.00,.48,.78,.74,.61,.24,1.00,.77,.34,.11,.62,.08,.14,.36,.50,.43,.47,.24,.14,.35,.37,.03,.41,.31,.28,.04,.03,.44,.40,.39,.14,.30,.23,.43,.39,.35,.25,.20,.16,.11,.03,.03,.00,.00,.00,.00,.00,.00,.00,.00,.00,.00];

export const PROJECTS = [
{ name: 'GPUPool', is: 'si', tag: 'Rust · Dec 2026', kind: 'Simulated', link: repo('gpupool'),
  desc: 'Idle laptops and desktops share their GPUs. If a machine leaves halfway through an answer, another one carries on from the same word.',
  how: ["A WebSocket hub in Rust (Tokio, axum) that routes work to whoever is online", "Splits a model's layers and KV cache between a laptop and a phone when one is too small", "Containers checkpoint on one machine and resume on another", "Credits move through a double-entry ledger, and jobs run in no-root containers"],
  fact: "Terminal app and Android app included. Usage is billed per GPU-second.",
  init: () => ({ on: 0, off: -9, k: 0 }),
  controls: (s, redraw) => [['Unplug the busy machine', () => { s.off = s.on; s.on = (s.on + 1) % 3; s.gap = .5; s.n = (s.n || 0) + 1; redraw(`Unplugged ${s.n}×. The answer never restarted.`); }]],
  draw(g, t, dt, s) {
    s.gap = Math.max(0, (s.gap || 0) - dt); if (!s.gap) s.k += dt * 7; if (!s.k) s.k = 26;
    const w = Math.min(34, (g.w - 16) / 3 | 0), gap = (g.w - w * 3) / 4;
    for (let i = 0; i < 3; i++) { const x = gap + i * (w + gap) | 0, y = g.h - 25, live = i === s.on, dead = i === s.off;
      if (dead) { for (let q = 0; q < w; q += 3) { g.set(x + q, y); g.set(x + q, y + 14); } for (let q = 0; q < 15; q += 3) { g.set(x, y + q); g.set(x + w - 1, y + q); } } else g.box(x, y, w, 15, 1, live ? 1 : 0); for (let r = 0; r < 9; r += 2) for (let c = 0; c < w - 6; c++) g.set(x + 3 + c, y + 3 + r, dead ? 0 : live ? (noise(c + r * 40 + (t * 9 | 0)) > .35 ? 1 : 0) : .2, live ? 1 : 0);
      g.rect(x - 2, y + 16, w + 4, 2, dead ? .3 : 1); if (live) for (let y2 = g.h - 36; y2 < y - 1; y2++) if ((y2 + (t * 16 | 0)) % 5 < 2) g.set(x + w / 2, y2, 1, 1); }
    const words = 70, n = Math.floor(s.k) % (words + 12); let x = 6, y = 5; for (let i = 0; i < Math.min(n, words); i++) { const l = 3 + noise(i) * 7 | 0; if (x + l > g.w - 6) { x = 6; y += 5; } if (y > g.h - 42) break; g.rect(x, y, l, 2, 1, i === n - 1 ? 1 : 0); x += l + 2; } } },

{ name: 'Chirplet TTS', is: 'ai', tag: 'NumPy, PyTorch · Dec 2026', kind: 'Real voice', link: repo('chirplet-tts'),
  desc: 'How small can a voice get and still be understood? This one speaks English with 4,993 learned numbers. Many speech models use millions.',
  how: ['Trained from random numbers, by copying a larger voice with a loss that listens to the words', 'Whisper misheard 30 of 1,056 words in a final test, run once on sentences never used before', 'A version of the whole voice fits in one QR code. It runs on a CPU with NumPy, offline'],
  fact: 'The clip is this voice. It still sounds a little robotic. Whisper is related to the listener it trained with. A separate listener, wav2vec 2.0, misheard 9 of 389 words in another set, against 4 from the 82-million-parameter teacher.',
  init: () => ({ a: Object.assign(new Audio('tiny-voice.mp3'), { preload: 'none' }) }),
  controls: (s, redraw) => [['Hear it', async () => { if (!s.a.paused) { s.a.pause(); s.a.currentTime = 0; return redraw('Stopped'); } try { s.a.onended = () => redraw('That was the whole voice.'); await s.a.play(); redraw('Playing'); } catch { redraw('This browser could not play the clip.'); } }]],
  draw(g, t, dt, s) { const n = VOICE.length, m = g.h / 2 | 0, W = g.w - 12, at = s.a.duration ? s.a.currentTime / s.a.duration : 0, live = !s.a.paused;
    for (let x = 0; x < W; x++) { const i = x / W * n | 0, v = VOICE[i], H = Math.max(1, v * (m - 6) * (live ? 1 : .92 + .08 * Math.sin(t * 2 + i * .4))) | 0, hot = at && x / W <= at ? 1 : 0; if (x % 3 < 2) for (let y = -H; y <= H; y++) g.set(6 + x, m + y, 1 - Math.abs(y) / (H + 1) * .55, hot); } } },

{ name: 'Ring AI', is: 'a', tag: 'In progress', now: true, kind: 'Concept', note: 'Early research, no results yet',
  desc: 'How much of your body can one ring feel? I want to find out which movements, and how small, a ring can pick up, and what it takes to rebuild the whole body from it.',
  how: ['Prior work is mapped: rings already track hands, and small sets of wearables track rough posture', 'First test: simulate a ring on motion-capture bodies and measure the error at every joint', 'Then real recordings, checked against video'],
  fact: 'A first use in mind: movement tracking for footballers without a sensor suit.',
  hint: 'Rings already do this in published work',
  init: () => ({ part: 'rh' }),
  controls: (s, say) => [['Hand', () => { s.part = 'rh'; say('Rings already do this in published work'); }, true], ['Knee', () => { s.part = 'rk'; say('So far this takes several devices, and it is rough'); }], ['Toe', () => { s.part = 'rf'; say('I found no published ring that does this'); }]],
  draw(g, t, dt, s) { const cx = g.w * .66 | 0, u = Math.min(1.25, g.h / 72), cy = g.h / 2 | 0, mv = Math.sin(t * 6), P = (x, y) => [cx + x * u, cy + y * u], h = s.part === 'rh' ? mv * 5 : 0, k = s.part === 'rk' ? Math.abs(mv) * 6 : 0, f = s.part === 'rf' ? Math.abs(mv) * 3 : 0;
    const J = { head: P(0, -25), neck: P(0, -17), hip: P(0, 2), le: P(-9, -9), re: P(9, -9), lh: P(-15, -1), rh: P(16, -5 + h), lk: P(-5, 14), rk: P(5 + k, 14 - k * .6), lf: P(-6, 27), rf: P(6 + k * .3, 27 - k * .4), toe: P(11 + k * .3, 27 - k * .4 - f) };
    for (const [a, b] of [['neck', 'hip'], ['neck', 'le'], ['le', 'lh'], ['neck', 're'], ['re', 'rh'], ['hip', 'lk'], ['lk', 'lf'], ['hip', 'rk'], ['rk', 'rf'], ['rf', 'toe']]) for (const o of [0, 1]) g.line(J[a][0] + o, J[a][1], J[b][0] + o, J[b][1], 1);
    g.disc(J.head[0], J.head[1], Math.round(5 * u), 1); const a = J[s.part === 'rf' ? 'toe' : s.part]; g.disc(a[0], a[1], 3, 1, 1); g.disc(J.lh[0], J.lh[1], 2, 1, 1);
    const rx = g.w * .24 | 0, r = Math.min(20, g.h * .27); for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) { const d = Math.hypot(x, y); if (d < r && d > r - 6) g.set(rx + x, cy + y, .45 + .5 * (x * Math.cos(t) + y * Math.sin(t)) / r); } g.rect(rx - 3, cy - r - 1, 7, 5, 1, 1);
    const amp = s.part === 'rh' ? 7 : s.part === 'rk' ? 3 : 0; for (let x = rx + r + 5; x < J.lh[0] - 5; x++) { const q = (x - rx) / (J.lh[0] - rx), y = cy + (J.lh[1] - cy) * q; if (amp) g.set(x, y + Math.sin(x * .5 + t * 9) * amp * Math.sin(q * Math.PI), 1, 1); else if (x % 4 === 0) g.set(x, y, 1); } if (!amp) g.text('?', (rx + r + J.lh[0]) / 2 - 2, cy - 12, 1, 1); } },

{ name: 'AI Clinical Trials Site', is: 'sa', tag: 'FastAPI, Next.js · Jun to Oct 2026', kind: 'Illustrative', note: 'Private client work',
  desc: 'Where should a clinical trial run? I built the feasibility module of this platform. It searches trial registries in parallel, merges duplicates and scores every site from 0 to 100.',
  how: ["Six registry searches run side by side behind one adapter interface", "The same study is matched across registries by ID, then by fuzzy title", "Long jobs run in Celery, with a human review step before anything counts"],
  fact: "22 REST endpoints and an audit log on every manual edit.",
  init: () => ({ w: .2, v: [] }),
  controls: (s, say) => [{ label: 'Experience', end: 'Recent activity', min: 0, max: 100, value: 20, name: 'What matters more when ranking sites', fn: v => { s.w = v / 100; say(''); } }],
  draw(g, t, dt, s, still) { const n = Math.floor(g.w / 9), base = g.h - 6, k = still ? 1 : Math.min(1, dt * 7); let best = 0; for (let i = 0; i < n; i++) { const goal = noise(i + 3) * (1 - s.w) + noise(i * 3 + 71) * s.w; s.v[i] = (s.v[i] || 0) + (goal - (s.v[i] || 0)) * k; if (s.v[i] > s.v[best]) best = i; }
    for (let i = 0; i < n; i++) { const v = s.v[i], H = 2 + v * (base - 16) | 0, hot = i === best ? 1 : 0; g.rect(2 + i * 9, base - H, 6, H, .2 + v * .75, hot); if (hot) g.text((v * 100) | 0, Math.max(0, i * 9 - 1), base - H - 9, 1, 1); g.rect(2 + i * 9, base + 2, 6, 1, 1); } } },

{ name: 'NiPra', is: 'sa', tag: 'Flutter, FastAPI · Dec 2026', kind: 'Illustrative', note: 'Private repository',
  desc: 'Walk through a metro gate with your face, or a QR code when you would rather not. A working lab prototype: rider app, gate app and admin console.',
  how: ["FastAPI and Postgres behind two Flutter apps built from one codebase", "Face matching runs as its own service, with templates encrypted at rest", "More than 1,300 automated tests across the backend and the apps"],
  fact: "Consent first, delete any time. English and Hindi.",
  hint: 'Hands free',
  init: () => ({ qr: false, t0: null }),
  controls: (s, say) => [['Face', () => { s.qr = false; s.t0 = null; say('Hands free'); }, true], ['QR code', () => { s.qr = true; s.t0 = null; say('Same gate, no face needed'); }]],
  draw(g, t, dt, s, still) { if (s.t0 === null) s.t0 = t; const p = still ? .4 : ((t - s.t0) % 6) / 6, open = ease((p - .3) * 6) * (1 - ease((p - .82) * 7)), cx = g.w / 2 | 0, fl = g.h - 6, d = open * 13 | 0;
    g.rect(0, fl, g.w, 6, .22); for (const m of [-1, 1]) { g.rect(cx + m * 25 - 5, fl - 30, 10, 30, .75); g.rect(m < 0 ? cx - 20 : cx + 1 + d, fl - 22, 19 - d, 16, .4); }
    const x = -8 + (p < .28 ? ease(p / .28) * (cx - 30) : p < .42 ? cx - 30 : cx - 30 + ease((p - .42) / .5) * (g.w - cx + 50)) | 0, y = fl - 26;
    g.disc(x, y, 5); g.rect(x - 4, y + 7, 9, 12); g.rect(x - 4 + (t * 5 % 2 | 0), y + 19, 3, 7); g.rect(x + 2 - (t * 5 % 2 | 0), y + 19, 3, 7);
    if (s.qr) for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) g.set(x + 8 + i, y + 5 + j, i % 6 === 0 || j % 6 === 0 || noise(i * 7 + j) > .5 ? 1 : 0, p > .24 && p < .46 ? 1 : 0); else if (p > .24 && p < .46) { g.box(x - 9, y - 8, 19, 17, 1, 1); g.line(x - 8, y - 7 + (p * 90 % 15), x + 8, y - 7 + (p * 90 % 15), 1, 1); } g.rect(cx + 23, fl - 26, 5, 5, open > .4 ? 1 : .2, open > .4 ? 1 : 0); } },

{ name: 'Inference Lab', is: 'i', tag: 'vLLM, Prometheus · Dec 2026', kind: 'Measured', link: repo('inference-lab'),
  desc: 'I put monitoring around a language model server, then broke it on purpose. A flood trips the latency alarm. A trickle trips the cost alarm. Neither alarm catches both.',
  how: ["vLLM sends metrics to Prometheus and traces to Jaeger", "The alert rules have their own unit tests", "A killed server is detected in about 35 seconds"],
  fact: 'One 4 GB laptop GPU, every fault run twice. Cost uses a placeholder $0.50 per GPU-hour.',
  init: () => ({ d: FLOOD, t0: null }),
  controls: (s, redraw) => [['Flood', () => { s.d = FLOOD; s.t0 = null; redraw('12 workers sending long prompts'); }, true], ['Trickle', () => { s.d = TRICKLE; s.t0 = null; redraw('one tiny request every 3.7 s'); }]],
  hint: '12 workers sending long prompts',
  draw(g, t, dt, s, still) { if (s.t0 === null) s.t0 = t; const d = s.d, N = d.y.length, k = still ? N : Math.min(N, (t - s.t0) * 14), L = 6, W = g.w - 12, base = g.h - 8, top = 16, X = i => L + i / (N - 1) * W;
    if (k > d.alert[0]) { const a = X(d.alert[0]), b = X(Math.min(k, d.alert[1] + 1)); g.rect(a, top - 3, b - a, base - top + 3, .14, 1); g.text(d.name + ' ALERT', Math.min(a, g.w - (d.name.length + 6) * 6 - 2), 3, 1, 1); }
    for (let x = L; x < L + W; x += 3) g.set(x, base + 1, .9);
    const flood = d === FLOOD, main = flood ? d.y : d.z, max = flood ? 1.05 : 8.2, other = flood ? d.z : d.y, omax = flood ? 8.2 : 1.05;
    for (let i = 1; i < k; i++) { const Y = (v, m) => base - v / m * (base - top); g.line(X(i - 1), Y(other[i - 1], omax), X(i), Y(other[i], omax), .5); for (const o of [0, 1]) g.line(X(i - 1), Y(main[i - 1], max) + o, X(i), Y(main[i], max) + o, 1); } } },

{ name: 'Restro AI', is: 's', tag: 'Next.js, Supabase · Dec 2026', kind: 'Illustrative', note: 'Private repository',
  desc: 'Scan a code at the table, order, and the kitchen sees it. Built for cafés with bad Wi-Fi: orders queue on the phone and sync when the line returns.',
  how: ["Orders go to an IndexedDB outbox first, then a sync engine sends them", "Row-level security keeps each restaurant's data apart", "One app with four parts: customer, kitchen, admin and owner"],
  fact: "Rebuilt with GST bills, payments recorded at the counter, bookings and stock. Not in a café yet, and no payment gateway is connected.",
  init: () => ({ off: false, wait: 2, go: [], got: 0, tick: 0 }),
  controls: (s, say) => [['Place an order', () => { s.off ? s.wait++ : s.go.push(0); say(s.off ? `${s.wait} waiting on the phone` : 'Straight to the kitchen'); }], ['Cut the Wi-Fi', b => { s.off = !s.off; b.textContent = s.off ? 'Bring it back' : 'Cut the Wi-Fi'; say(s.off ? 'Offline. You can still order.' : 'Back online. Nothing was lost.'); }]], free: true,
  draw(g, t, dt, s, still) { const m = g.h / 2 | 0, a = 31, e = g.w - 34; s.tick -= dt; if (!s.off && s.wait && s.tick <= 0) { s.wait--; s.go.push(0); s.tick = .35; } s.go = s.go.map(z => still ? 1 : z + dt * .9); if (s.off) s.go = s.go.filter(z => { if (z < .5) { s.wait++; return false; } return true; }); s.got += s.go.filter(z => z >= 1).length; s.go = s.go.filter(z => z < 1);
    g.box(5, m - 20, 24, 40); for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) if ((i < 3 && j < 3) || (i > 5 && j < 3) || (i < 3 && j > 5) || noise(i * 9 + j) > .55) g.rect(8 + i * 2, m - 9 + j * 2, 2, 2);
    g.box(e, m - 20, 30, 40); const n = s.got && (s.got % 4 || 4); for (let i = 0; i < n; i++) g.rect(e + 4, m - 16 + i * 9, 22, 5, .8, i === n - 1 ? 1 : 0);
    for (let x = a + 4; x < e - 3; x++) if (x % 3 && (!s.off || Math.abs(x - (a + e) / 2) > 9)) g.set(x, m, s.off ? .35 : .8);
    if (s.off) { const c = (a + e) / 2 | 0; g.line(c - 5, m - 5, c + 5, m + 5, 1, 1); g.line(c + 5, m - 5, c - 5, m + 5, 1, 1); } for (let i = 0; i < Math.min(8, s.wait); i++) g.rect(33, m - 6 - i * 4, 9, 3, 1, 1); for (const z of s.go) g.rect(a + 4 + z * (e - a - 16), m - 2, 9, 5, 1, 1); } },

{ name: 'CPH for LeetCode', is: 's', tag: 'TypeScript, Python · Oct 2026', kind: 'Illustrative', link: repo('LeetCodeExtension-CPH-OpenProject'),
  desc: 'A VS Code extension that judges LeetCode solutions on your own machine. When the examples pass, it stress-tests against a brute force until it finds the input that breaks you.',
  how: ["Generates the C++ or Python harness, so you only write the method", "Every run gets its own process group, so a timeout kills everything it started", "Time and memory limits are enforced on Linux and macOS"],
  fact: "Rebuilt from a 2024 prototype, now with 66 tests.",
  hint: 'It finds the input that breaks you',
  init: () => ({ bug: true, t0: null }),
  controls: (s, say) => [['Buggy solution', () => { s.bug = true; s.t0 = null; say('It finds the input that breaks you'); }, true], ['Correct solution', () => { s.bug = false; s.t0 = null; say('Every test accepted'); }]],
  draw(g, t, dt, s, still) { if (s.t0 === null) s.t0 = t; const cols = Math.floor((g.w - 4) / 16), rows = Math.floor((g.h - 4) / 11), n = cols * rows, bad = s.bug ? Math.floor(n * .72) : n, k = still ? bad : Math.min((t - s.t0) * 26, bad);
    for (let i = 0; i < n; i++) { const x = 4 + (i % cols) * 16, y = 4 + (i / cols | 0) * 11; if (i < Math.floor(k)) g.text('AC', x, y, 1); else if (i === bad && k >= bad) { g.rect(x - 2, y - 2, 15, 11, 1, 1); g.text('WA', x, y, 0); } else for (let q = 0; q < 11; q += 3) g.set(x + q, y + 3); } } },

{ name: 'MiraComix', is: 'sa', tag: 'Flask, Gemini, FLUX · 2025', kind: 'Illustrative', link: repo('Comic-Generator-MIRANETWORK'),
  desc: 'Send a chat, get back a four-panel comic starring the people in it. Works on the web and as a Telegram bot.',
  how: ["Gemini writes the script as structured JSON, FLUX draws the panels", "Model calls get their own thread pool, so waiting jobs cannot starve them", "Progress streams to the browser over server-sent events"],
  fact: "Began as a team project at Geek Gazette.",
  init: () => ({ n: 0, t0: null }),
  controls: (s, say) => [['Draw another', () => { s.n++; s.t0 = null; say('Four panels, side by side'); }]],
  draw(g, t, dt, s, still) { if (s.t0 === null) s.t0 = t; const p = still ? 9 : t - s.t0, w = (g.w - 9) / 2 | 0, h = (g.h - 9) / 2 | 0; [0, 1, 2, 3].forEach(i => { const x = 3 + (i % 2) * (w + 3), y = 3 + (i >> 1) * (h + 3), a = ease((p - .4 - [.2, 1.6, 1, 2.4][(i + s.n) % 4]) / 1.2); g.box(x, y, w, h);
      for (let j = 1; j < h - 1; j++) for (let k = 1; k < w - 1; k++) g.set(x + k, y + j, a * (.1 + .32 * ((i + s.n) % 2 ? j / h : 1 - j / h))); if (a < .5) return;
      const m = x + w / 2 | 0, b = y + h - 2; for (const q of [[-11, 11], [0], [-14, 0, 14], [-8, 8]][(i + s.n * 3) % 4]) { g.disc(m + q, b - 9, 4, 1); g.rect(m + q - 5, b - 4, 11, 5, 1); g.set(m + q - 2, b - 9, 0); g.set(m + q + 2, b - 9, 0); }
      if (a > .9 && (i + s.n) % 4 !== 2) { g.rect(x + 3, y + 3, 15, 5, 1, 1); g.set(x + 15, y + 8, 1, 1); } }); } },

{ name: 'QuantAI', is: 's', tag: 'FastAPI, React · Sep 2026', kind: 'Illustrative', note: 'Private repository',
  desc: 'A backtester and market mood dashboard for Indian stocks. It runs a moving-average strategy on real daily prices.',
  fact: 'Prices are real. The mood feed runs on simulated posts by default.',
  hint: '9-day average',
  init: () => ({ n: 9 }),
  controls: (s, say) => [{ label: 'Quick', end: 'Smooth', min: 2, max: 30, value: 9, name: 'Days in the moving average', fn: v => { s.n = v; say(`${v}-day average`); } }],
  draw(g, t, dt, s) { const n = Math.floor(g.w / 5), o = Math.floor(t * 3), P = i => g.h * .5 + Math.sin(i * .16) * g.h * .2 + Math.sin(i * .43) * g.h * .09 + (noise(i) - .5) * 7, avg = (i, k) => { let s = 0; for (let j = 0; j < k; j++) s += P(i - j); return s / k; };
    for (let i = 0; i < n; i++) { const a = P(i + o), b = P(i + o + 1), x = i * 5 + 1; g.line(x + 1, Math.min(a, b) - 3, x + 1, Math.max(a, b) + 3, .8); g.rect(x, Math.min(a, b), 3, Math.max(2, Math.abs(a - b)), b < a ? .95 : .4); if (i) g.line(x - 4, avg(i + o - 1, s.n), x + 1, avg(i + o, s.n), 1, 1); } } },

{ name: 'Krishi Mitra AI', is: 'sa', tag: 'Flask, React, Prophet · 2025', kind: 'Illustrative', link: repo('Krishi-Mitra-AI'),
  desc: 'Sell the wheat now, or wait? Farmers ask in Hindi or English, by text or voice. Separate agents check price, news and spoilage, then a supervisor gives one answer.',
  fact: '15-day price forecasts, with the reasons shown.',
  hint: 'Day 7 of 15',
  init: () => ({ d: 7 }),
  controls: (s, say) => [{ label: 'Tomorrow', end: 'Two weeks', min: 1, max: 15, value: 7, name: 'Days ahead', fn: v => { s.d = v; say(`Day ${v} of 15`); } }],
  draw(g, t, dt, s) { const h = g.h * .62 | 0; g.disc(g.w * .14 | 0, h * .24 | 0, 7, (x, y) => .9 - (y + 1) * .2); for (let y = h; y < g.h; y++) for (let x = 0; x < g.w; x++) { const d = (y - h + 2) / (g.h - h), u = (x - g.w / 2) / d; g.set(x, y, Math.sin(u * .22) > 0 ? .55 : .12); }
    const n = g.w - 12, cut = n * .6, k = cut + (n - cut) * s.d / 15 | 0; for (let i = 0; i < k; i++) { const v = h * .62 - Math.sin(i * .07) * 4 - Math.sin(i * .19) * 2 - i * .1; if (i < cut) { g.set(6 + i, v); g.set(6 + i, v + 1); } else { const f = (i - cut) * .11; for (let j = -f; j <= f; j++) g.set(6 + i, v + j, .3, 1); g.set(6 + i, v, 1, 1); } } } },

{ name: 'Stock sentiment', is: 'a', tag: 'Python · Summer 2024', kind: 'Illustrative', link: repo('OpenProject_Finance_Stock_Sentiment_Analysis'),
  desc: 'Can headlines hint at tomorrow’s price? This one reads the news with TextBlob and VADER, adds technical indicators and trains models to call buy or sell.',
  fact: 'Finance Club open project, IIT Roorkee.',
  init: () => ({ b: 0, v: 0 }),
  controls: (s, say) => [['Bad news', () => { s.b = -.55; say('Leaning towards sell'); }], ['Mixed', () => { s.b = 0; say('No clear call'); }, true], ['Good news', () => { s.b = .55; say('Leaning towards buy'); }]],
  hint: 'No clear call',
  draw(g, t, dt, s, still) { s.v += (s.b - s.v) * (still ? 1 : Math.min(1, dt * 6)); const n = Math.floor((g.h - 6) / 5), c = g.w / 2 | 0; for (let i = 0; i < n; i++) { const q = Math.max(-1, Math.min(1, Math.sin(i * 2.4 + 1) * .5 + Math.sin(t * .8 + i) * .2 + s.v)), l = Math.abs(q) * (c - 8); g.rect(q > 0 ? c + 2 : c - 1 - l, 4 + i * 5, l, 3, q > 0 ? 1 : .45, q > 0 ? 1 : 0); } g.rect(c, 2, 1, g.h - 4, .9); } },

{ name: 'Movie Chain', is: 's', tag: 'Solidity, Flutter · Jul 2024', kind: 'Illustrative', link: repo('HackOnBlocks24'),
  desc: 'Film rights and ownership kept on a blockchain, so every licence and transfer leaves a public record. Built for HackOnBlocks 2024.',
  fact: 'One of several Solidity projects from that summer, with a voting app and a lottery.',
  init: () => ({ n: 3, x: 0, own: 1 }),
  controls: (s, say) => [['Transfer the rights', () => { s.n++; s.own = s.n - 1; say(`Block ${s.n} added. The old ones stay.`); }]],
  draw(g, t, dt, s, still) { const m = g.h / 2 | 0, fit = Math.max(1, Math.floor((g.w - 8) / 32)), goal = Math.max(0, s.n - fit) * 32; s.x += (goal - s.x) * (still ? 1 : Math.min(1, dt * 6));
    for (let i = Math.max(0, s.n - fit - 2); i < s.n; i++) { const x = 6 + i * 32 - s.x | 0, hot = i === s.own ? 1 : 0; g.box(x, m - 14, 26, 28, 1, hot); for (let k = 0; k < 5; k++) { g.rect(x + 3 + k * 5, m - 11, 2, 2, .8, hot); g.rect(x + 3 + k * 5, m + 9, 2, 2, .8, hot); } for (let j = 0; j < 14; j++) for (let k = 0; k < 20; k++) g.set(x + 3 + k, m - 7 + j, .1 + .7 * noise((i + 99) * 7 + (k >> 2) + (j >> 2) * 9), hot); if (i < s.n - 1) g.rect(x + 27, m - 1, 4, 2, 1); } } }
];
