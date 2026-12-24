// One small working picture per internship. All three are illustrations, not the companies' systems.
import { Grid } from './dots.js';
const noise = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

export const JOBS = {
  google: { hint: 'Ordinary events pass straight through.', init: () => ({ ev: [], next: 0, hit: -1, n: 0 }),
    controls: (s, say) => [['Send a bad event', () => { s.ev.push({ x: -.02, bad: true, stop: s.n % 2 ? .84 : .6 }); say('On its way. Watch the gates.'); s.say = say; }]],
    draw(g, t, dt, s, still) {
      const m = g.h / 2 | 0, w = Math.min(27, (g.w - 14) / 4 | 0), at = i => (g.w - w * 4) / 5 * (i + 1) + w * i | 0, names = ['LOG', 'BUF', 'RULE', 'LLM'];
      if ((s.next -= dt) < 0) { s.next = .16 + noise(t) * .3; s.ev.push({ x: 0, y: (noise(t * 3) * 9 | 0) - 4 }); }
      if (still) { const b = s.ev.find(e => e.bad); if (b) { b.x = b.stop; } if (!s.ev.length) for (let i = 0; i < 9; i++) s.ev.push({ x: i / 9, y: i % 5 - 2 }); }
      s.hit = Math.max(0, s.hit - dt);
      for (const e of s.ev) { e.x += dt * (e.bad ? .3 : .42); if (e.bad && e.x >= e.stop) { s.gate = e.stop < .7 ? 2 : 3; s.hit = 1.6; s.n++; e.dead = true; s.say?.(s.gate === 2 ? 'Caught by a rule, straight away.' : 'It got past the rules. The model caught it.'); } }
      s.ev = s.ev.filter(e => !e.dead && e.x < 1.02);
      for (const e of s.ev) if (!e.bad) g.rect(e.x * g.w, m + e.y, 2, 2, 1); for (const e of s.ev) if (e.bad) g.rect(e.x * g.w - 2, m - 2, 5, 5, 1, 1);
      names.forEach((n, i) => { const x = at(i), hot = s.hit > 0 && s.gate === i ? 1 : 0; g.rect(x, m - 11, w, 23, 0); g.box(x, m - 11, w, 23, 1, hot); if (hot) for (let k = 0; k < 2; k++) g.box(x - 2 - k * 2, m - 13 - k * 2, w + 4 + k * 4, 27 + k * 4, s.hit / 1.6, 1); g.text(n, x + (w - n.length * 6 + 1) / 2 | 0, m - 3, 1, hot); });
    } },
  athira: { hint: 'It follows your pointer.', init: () => ({ talk: 0, ex: 0, ey: 0 }),
    controls: (s, say) => [['Make it talk', () => { s.talk = 3.2; say('Speech and lips, frame by frame.'); }]],
    draw(g, t, dt, s, still, p) {
      const cx = g.w * .36 | 0, cy = g.h / 2 | 0, R = Math.min(27, g.h * .42) | 0; s.talk = Math.max(0, s.talk - dt); const on = s.talk > 0, open = on ? Math.abs(Math.sin(t * 9) * .6 + Math.sin(t * 15.7) * .4) : 0;
      const gx = p.x < 0 ? Math.sin(t * .7) * .6 : Math.max(-1, Math.min(1, (p.x - cx) / 40)), gy = p.x < 0 ? 0 : Math.max(-1, Math.min(1, (p.y - cy) / 30)), k = still ? 1 : Math.min(1, dt * 9); s.ex += (gx - s.ex) * k; s.ey += (gy - s.ey) * k;
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const d = Math.hypot(x / .84, y) / R; if (d <= 1) g.set(cx + x, cy + y, d > .94 ? 1 : .1 + .3 * Math.max(0, (x / R - s.ex * .4) * .5 + d * .5)); }
      const blink = t % 3.7 < .13, fx = s.ex * 3, fy = s.ey * 2;
      for (const q of [-9, 9]) if (blink) g.rect(cx + q - 3 + fx, cy - 6 + fy, 7, 1); else { g.disc(cx + q + fx | 0, cy - 6 + fy | 0, 3, 0); g.disc(cx + q + fx + s.ex * 1.6 | 0, cy - 6 + fy + s.ey * 1.4 | 0, 2, 1); }
      const mh = 1 + open * 7 | 0; g.rect(cx - 6 + fx, cy + 9 + fy - mh / 2, 13, mh, 1, on ? 1 : 0);
      for (let i = 0, x = cx + R + 7; x < g.w - 5; x += 3, i++) { const h = on ? 1 + Math.abs(Math.sin(i * .9 - t * 12) * Math.sin(i * .31 - t * 4)) * 17 * Math.min(1, s.talk) : 1; g.rect(x, cy - h / 2, 2, h, 1, on ? 1 : 0); }
    } },
  finrep: { hint: '11 queries for ten rows', init: () => ({ batch: false, t0: null }),
    controls: (s, say) => [['One by one', () => { s.batch = false; s.t0 = null; say('11 queries for ten rows'); }, true], ['Batched', () => { s.batch = true; s.t0 = null; say('2 queries for the same ten rows'); }]],
    draw(g, t, dt, s, still) {
      if (s.t0 === null) s.t0 = t; const e = still ? 99 : (t - s.t0) % 7.5, n = 10, gap = (g.h - 8) / n, L = Math.min(48, g.w * .36) | 0, X = g.w - 30, m = g.h / 2 | 0;
      for (let y = -15; y <= 15; y++) for (let x = 0; x < 24; x++) if (Math.abs(y) < 13 || (x - 12) ** 2 / 144 + ((Math.abs(y) - 13) / 3) ** 2 < 1) g.set(X + x, m + y, Math.abs(y) % 9 === 4 ? 0 : .75);
      for (let i = 0; i < n; i++) { const y = 4 + i * gap | 0, start = s.batch ? .7 : .4 + i * .5, u = Math.max(0, Math.min(1, (e - start) / (s.batch ? .7 : .5))), done = u >= 1; g.rect(4, y, 4, 4, 1, done ? 1 : 0); g.rect(11, y + 1, done ? L - 14 - (noise(i) * 12 | 0) : 5, 2, done ? 1 : .4);
        if (s.batch ? i === 0 : true) { const b = s.batch ? m - 1 : y + 1; if (u > 0 && u < 1) { const go = u < .5 ? u * 2 : 2 - u * 2, h = s.batch ? 6 : 3; for (let x = L; x < X - 2; x += 3) g.set(x, b + (m - b) * (x - L) / (X - L), .9); const px = L + go * (X - L - 6); g.rect(px, b + (m - b) * go - h / 2, h + 2, h, 1, 1); } } }
      if (s.batch) for (let y = 4; y < g.h - 4; y += 2) g.set(L - 1, y, 1);
    } }
};
export const paintJob = (job, state, cell = 3) => (c, w, h, t, dt, k, still, p) => { const g = new Grid(c, w, h, cell); job.draw(g, t, dt, state, still, { x: p.x / cell, y: p.y / cell }); g.paint(k); };
