// The 2x2 matrix program from riscv-cpu-logisim (asm/matmul2.hex) on a small RV32I + MUL interpreter.
const HEX = '00100293 10502023 00200293 10502223 00300293 10502423 00400293 10502623 00500293 10502823 00600293 10502a23 00700293 10502c23 00800293 10502e23 10000093 11000113 12000193 00200213 00000293 00008493 00010713 00000313 00000413 00000393 00048613 00070693 00062783 0006a803 030788b3 01140433 00460613 00868693 00138393 fe43c2e3 0081a023 00418193 00470713 00130313 fc4340e3 00848493 00128293 fa42c6e3 0000006f';
export const PROGRAM = HEX.split(' ').map(h => parseInt(h, 16) | 0);

export function decode(i) {
  const f = (hi, lo) => (i >>> lo) & ((1 << (hi - lo + 1)) - 1);
  const op = f(6, 0), rd = f(11, 7), f3 = f(14, 12), a = f(19, 15), b = f(24, 20);
  if (op === 0x13 && f3 === 0) return { n: 'addi', rd, a, imm: i >> 20, s: `addi x${rd}, x${a}, ${i >> 20}` };
  if (op === 0x33 && f3 === 0) { const n = f(31, 25) === 1 ? 'mul' : 'add'; return { n, rd, a, b, s: `${n} x${rd}, x${a}, x${b}` }; }
  if (op === 0x03) return { n: 'lw', rd, a, imm: i >> 20, s: `lw x${rd}, ${i >> 20}(x${a})` };
  if (op === 0x23) { const imm = ((i >> 25) << 5) | rd; return { n: 'sw', a, b, imm, s: `sw x${b}, ${imm}(x${a})` }; }
  if (op === 0x63) { const imm = ((i >> 31) << 12) | (f(7, 7) << 11) | (f(30, 25) << 5) | (f(11, 8) << 1); return { n: 'blt', a, b, imm, s: `blt x${a}, x${b}, ${imm}` }; }
  return { n: 'halt', s: 'jal x0, 0 (halt)' };
}

export class CPU {
  constructor() { this.pc = 0; this.x = new Int32Array(32); this.mem = new Int32Array(1024); this.cycle = 0; this.stage = 0; this.loops = 0; this.done = false; this.wrote = new Set(); }
  get ins() { return decode(PROGRAM[this.pc >> 2]); }
  // One clock tick. Results land in the last of the five stages, stores in the fourth.
  tick() {
    if (this.done) return;
    const d = this.ins, x = this.x;
    this.stage = this.cycle % 5; this.cycle++;
    if (this.stage === 3 && d.n === 'sw') { const w = (x[d.a] + d.imm) >> 2; this.mem[w] = x[d.b]; this.wrote.add(w); }
    // The original logger stops when it sees the halt loop a second time, just before its last write-back.
    if (d.n === 'halt' && this.loops === 1 && this.stage === 3) { this.done = true; return; }
    if (this.stage < 4) return;
    let next = this.pc + 4;
    if (d.n === 'addi') x[d.rd] = x[d.a] + d.imm;
    else if (d.n === 'add') x[d.rd] = x[d.a] + x[d.b];
    else if (d.n === 'mul') x[d.rd] = Math.imul(x[d.a], x[d.b]);
    else if (d.n === 'lw') x[d.rd] = this.mem[(x[d.a] + d.imm) >> 2];
    else if (d.n === 'blt' && x[d.a] < x[d.b]) next = this.pc + d.imm;
    else if (d.n === 'halt') { this.loops++; next = this.pc; }
    x[0] = 0; this.pc = next;
  }
  get result() { return [0x48, 0x49, 0x4a, 0x4b].map(w => this.wrote.has(w) ? this.mem[w] : null); }
}
