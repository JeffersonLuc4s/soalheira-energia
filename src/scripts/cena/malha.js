// Construtor de malha: junta tudo numa geometria só, com cor, desenho de superfície e luz por vértice.
import { BufferGeometry, BufferAttribute, InstancedBufferGeometry, InstancedBufferAttribute } from 'three';
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const vet = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const uni = (a) => { const n = Math.hypot(...a) || 1; return a.map((v) => v / n); };
const rgb = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16));
/** Desenhos de superfície (o número vai para o shader) */
export const D = { liso: 0, telha: 1, tabua: 2, painel: 3, pedra: 4, areia: 5, calcada: 6, janela: 7, poca: 8, nivel: 9, mar: 10, lampada: 11, corte: 12, rede: 13, rua: 14, folha: 15, reboco: 16, azulejo: 17, cidade: 18 };
const NUNCA = [99, 99, 0];
export class Malha {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.d = []; this.l = []; this.a = []; this.b = []; this.e = []; }
  /** Face plana. o = {d: desenho, z: cômodo, luz: [acende, apaga, limiar da queda], uv, n} */
  face(pts, cor, o = {}) {
    const n = o.n || uni(vet(sub(pts[1], pts[0]), sub(pts[2], pts[0]))), c = rgb(cor), eixo = Math.abs(n[1]) > 0.7 ? 1 : Math.abs(n[0]) > Math.abs(n[2]) ? 0 : 2;
    const uv = o.uv || pts.map((p) => (eixo === 1 ? [p[0], p[2]] : eixo === 0 ? [p[2], p[1]] : [p[0], p[1]]));
    for (let i = 1; i < pts.length - 1; i++) for (const k of [0, i, i + 1]) {
      this.p.push(...pts[k]); this.n.push(...(o.ns ? o.ns[k] : n)); this.c.push(...c); this.u.push(...uv[k]);
      this.d.push(o.d || 0, o.z || 0); this.l.push(...(o.luz || NUNCA));
    }
    return this;
  }
  linha(a, b, esp = 1, tom = esp > 1.05 ? .85 : .6) { this.a.push(...a); this.b.push(...b); this.e.push(esp, tom); return this; }
  traco(pts, esp = 1, tom = .6, fecha) { for (let i = 0; i < pts.length - 1; i++) this.linha(pts[i], pts[i + 1], esp, tom); if (fecha) this.linha(pts[pts.length - 1], pts[0], esp, tom); return this; }
  /** Caixa. o.fr / o.le / o.ci / o.di / o.tr: opções próprias de cada face; o.l: espessura do contorno */
  caixa(x0, y0, z0, x1, y1, z1, cor, o = {}) {
    const f = (k, pts) => { const q = { ...o, ...(o[k] || {}) }; if (o[k] !== null) this.face(pts, q.cor || cor, q); };
    f('fr', [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]);
    f('tr', [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]]);
    f('le', [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]]);
    f('di', [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]]);
    f('ci', [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]]);
    if (o.baixo) f('ba', [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]);
    if (o.l) { // só as nove arestas que a câmera vê
      const [A, B, C, E, F, G, H] = [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]];
      for (const [i, j] of [[A, B], [B, C], [C, E], [E, A], [A, F], [F, G], [G, E], [G, H], [H, C]]) this.linha(i, j, o.l, o.lt);
    }
    return this;
  }
  /** Barra redonda (n lados) entre dois pontos, com raios r0 e r1 */
  barra(a, b, r0, r1, cor, o = {}) {
    const n = o.lados || 6, e = uni(sub(b, a)), s = uni(vet(e, Math.abs(e[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), t = vet(s, e);
    const an = (c, r, k) => { const w = (k / n) * 2 * Math.PI, x = Math.cos(w), y = Math.sin(w); return [0, 1, 2].map((i) => c[i] + (s[i] * x + t[i] * y) * r); };
    const nr = (k) => { const w = (k / n) * 2 * Math.PI; return [0, 1, 2].map((i) => s[i] * Math.cos(w) + t[i] * Math.sin(w)); };
    for (let k = 0; k < n; k++) this.face([an(a, r0, k + 1), an(a, r0, k), an(b, r1, k), an(b, r1, k + 1)], cor, { ...o, ns: [nr(k + 1), nr(k), nr(k), nr(k + 1)] });
    if (o.tampa) this.face([...Array(n)].map((_, k) => an(b, r1, n - k)), cor, { ...o, n: e, ...(o.tampa === true ? {} : o.tampa) });
    return this;
  }
  geometria() {
    const g = new BufferGeometry(), at = (n, v, k, T = Float32Array, norm) => g.setAttribute(n, new BufferAttribute(new T(v), k, norm));
    at('position', this.p, 3); at('normal', this.n, 3); at('cor', this.c, 3, Uint8Array, true); at('uv', this.u, 2); at('desenho', this.d, 2); at('aceso', this.l, 3);
    return g;
  }
  linhas() {
    const g = new InstancedBufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('pa', new InstancedBufferAttribute(new Float32Array(this.a), 3)); g.setAttribute('pb', new InstancedBufferAttribute(new Float32Array(this.b), 3));
    g.setAttribute('et', new InstancedBufferAttribute(new Float32Array(this.e), 2)); g.instanceCount = this.e.length / 2;
    return g;
  }
}
/** Sorteio com semente: a rua é sempre a mesma */
export function sorteio(s) { return () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
