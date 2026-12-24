// Shared canvas helpers: a visible-only animation loop, a 5x7 dot font, and a dithered pixel grid.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const motion = { paused: reduced.matches };
const stages = new Set();
export function setPaused(p) { motion.paused = p; stages.forEach(s => s.kick()); }

export function css(el, name) { return getComputedStyle(el).getPropertyValue(name).trim(); }
export function palette(el) { return { fg: css(el, '--fg'), dim: css(el, '--dim'), line: css(el, '--line'), hot: css(el, '--hot') }; }

// draw(ctx, w, h, t, dt, colours). When motion is paused it is drawn once per change, at a settled time.
export function stage(canvas, draw, { still = 4 } = {}) {
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, seen = false, raf = 0, last = 0, t = 0, colours = palette(canvas);
  const paint = dt => { if (!w || !h) return; ctx.clearRect(0, 0, w, h); draw(ctx, w, h, motion.paused && !t ? still : t, dt, colours); };
  const frame = now => { raf = 0; const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; t += dt; paint(dt); if (seen && !motion.paused) raf = requestAnimationFrame(frame); };
  const api = {
    kick() { colours = palette(canvas); if (motion.paused) { cancelAnimationFrame(raf); raf = 0; paint(0); } else if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } },
    restart() { t = 0; api.kick(); }
  };
  new ResizeObserver(() => {
    const r = Math.min(devicePixelRatio || 1, 2); w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); ctx.setTransform(r, 0, 0, r, 0, 0); colours = palette(canvas); paint(0);
  }).observe(canvas);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) api.kick(); }, { rootMargin: '80px' }).observe(canvas);
  stages.add(api);
  return api;
}

// Rows of a 5x7 font, five bits each, top to bottom.
const F = {
  A: '0E11111F111111', B: '1E11111E11111E', C: '0E11101010110E', D: '1E11111111111E', E: '1F10101E10101F', F: '1F10101E101010', G: '0E11101711110F', H: '1111111F111111',
  I: '0E04040404040E', J: '0702020202120C', K: '11121418141211', L: '1010101010101F', M: '111B1515111111', N: '11191513111111', O: '0E11111111110E', P: '1E11111E101010',
  Q: '0E11111115120D', R: '1E11111E141211', S: '0F10100E01011E', T: '1F040404040404', U: '1111111111110E', V: '11111111110A04', W: '11111115151B11', X: '11110A040A1111',
  Y: '11110A04040404', Z: '1F01020408101F', 0: '0E11131519110E', 1: '040C040404040E', 2: '0E11010608101F', 3: '1F02040201110E', 4: '02060A121F0202', 5: '1F101E0101110E',
  6: '0608101E11110E', 7: '1F010204080808', 8: '0E11110E11110E', 9: '0E11110F01020C', '.': '00000000000C0C', '-': '0000001F000000', '+': '0004041F040400', ':': '000C0C000C0C00', '/': '00010204081000', '$': '040F140E051E04', '%': '18190204081303', '>': '08040201020408', ' ': '00000000000000'
};
export function glyph(ch, x, y) { const g = F[ch] || F[' ']; return (parseInt(g.slice(y * 2, y * 2 + 2), 16) >> (4 - x)) & 1; }

export function digits(canvas, text, hot) {
  const ctx = canvas.getContext('2d'), r = Math.min(devicePixelRatio || 1, 2), W = canvas.clientWidth, H = canvas.clientHeight, c = palette(canvas);
  if (!W) return;
  canvas.width = W * r; canvas.height = H * r; ctx.setTransform(r, 0, 0, r, 0, 0);
  const s = Math.min(H / 7, W / (text.length * 6 - 1));
  [...text].forEach((ch, i) => { for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++) {
    const on = glyph(ch, x, y); ctx.fillStyle = on ? (hot ? c.hot : c.fg) : c.line;
    ctx.beginPath(); ctx.arc((i * 6 + x + .5) * s, (y + .5) * s, s * (on ? .42 : .15), 0, 7); ctx.fill();
  } });
}

const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export class Grid {
  constructor(ctx, w, h, cell) { this.ctx = ctx; this.s = cell; this.w = Math.ceil(w / cell); this.h = Math.ceil(h / cell); this.a = new Float32Array(this.w * this.h); this.k = new Uint8Array(this.w * this.h); }
  set(x, y, v = 1, hot = 0) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = y * this.w + x; this.a[i] = v; this.k[i] = hot; }
  rect(x, y, w, h, v = 1, hot = 0) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, v, hot); }
  box(x, y, w, h, v = 1, hot = 0) { for (let i = 0; i < w; i++) { this.set(x + i, y, v, hot); this.set(x + i, y + h - 1, v, hot); } for (let j = 0; j < h; j++) { this.set(x, y + j, v, hot); this.set(x + w - 1, y + j, v, hot); } }
  line(x0, y0, x1, y1, v = 1, hot = 0) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) this.set(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), v, hot); }
  disc(cx, cy, r, v = 1, hot = 0) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) this.set(cx + x, cy + y, typeof v === 'function' ? v(x / r, y / r) : v, hot); }
  disc2(cx, cy, r) { for (let y = Math.max(0, cy - r | 0); y < Math.min(this.h, cy + r); y++) for (let x = Math.max(0, cx - r | 0); x < Math.min(this.w, cx + r); x++) if ((x - cx) ** 2 + (y - cy) ** 2 < r * r) this.k[y * this.w + x] = 1; }
  text(s, x, y, v = 1, hot = 0) { [...String(s)].forEach((ch, i) => { for (let b = 0; b < 7; b++) for (let a = 0; a < 5; a++) if (glyph(ch, a, b)) this.set(x + i * 6 + a, y + b, v, hot); }); }
  // near = cells under the pointer turn to the accent; reveal < 1 fades the picture in dot by dot.
  paint(c, near, reveal = 1) { const { ctx, s } = this;
    if (near && near.x > 0) this.disc2(near.x / s, near.y / s, 6);
    if (reveal < 1) for (let i = 0; i < this.a.length; i++) { const r = Math.sin(i * 12.9898) * 43758.5453; if (r - Math.floor(r) > reveal) this.a[i] = 0; }
    for (const hot of [0, 1]) { ctx.fillStyle = hot ? c.hot : c.fg; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const i = y * this.w + x; if (this.k[i] === hot && this.a[i] > (B[(y & 3) * 4 + (x & 3)] + .5) / 16) ctx.fillRect(x * s, y * s, s - 1, s - 1); } } }
}
