// A energia andando: canvas 2D por cima do 3D, só na caixa dos fios. Direção, passo e quantidade vêm de dia.js.
import { naTela, DIREITA, telhado, CASA3D as K, CUMEEIRA, INVERSOR as I, BATERIA as B, QUADRO as Q, RESERVA as R, LAMPADAS as L, PADRAO as P, POSTE as T, VENTILADOR as V, pontoDoFio } from './medidas.js';
import { comodosAcesos } from './acesos.js';

const x = K.x0, f = x - I.fora - .02, c = x - .06, fb = x - B.fora - .02, zf = K.fundo + .03, zq = K.fundo + Q.fora, zd = I.z0 + .45;
const agua = (d) => [-d, CUMEEIRA + .3 - d * K.agua, .89], corte = (px) => [px, telhado(px) + .085, 3.03];
const acima = (p) => corte((naTela(p)[0] - 3.03 * DIREITA[2]) / DIREITA[0]); // ponto do telhado cortado que fica, na tela, bem em cima de p
const arco = (a, b, q, n = 10) => [...Array(n + 1)].map((_, i) => pontoDoFio(a, b, q, i / n));
const cabeca = [P.x + .2, 4.3, 6.15], topo = [T.x, 6.1, T.z], ALTO = 2.66;
const chega = [Q.x0 + .09, Q.y1, zq], sai = [Q.x1 - .09, Q.y1, zq], chegaR = [R.x0 + .09, R.y1, zq], saiR = [R.x1 - .06, R.y1, zq];
const doInversor = (ate) => [[c, 1.45, I.z1], [c, 1.45, 1.66], [c, 2.1, 1.66], [x - .02, 2.1, 3.03], [x + .08, 2.1, 3.03], corte(x + .08), acima(ate), ate];
// O caminho da energia, como na instalação de verdade. Cada linha é desenhada no sentido em que a potência é positiva.
// placas > inversor <> bateria; inversor > quadro de luz <> medidor <> rua; quadro > cômodos.
// Na queda, inversor > quadro de reserva > sala e cozinha. A rua nunca chega ao inversor.
const CAMINHOS = {
  sol: [agua(.75), agua(4.55), [c, 1.97, 1.27], [c, I.y1, 1.27]], // o segundo trecho passa por baixo do telhado
  bateria: [[f, I.y0, zd], [f, .74, zd], [f, .74, B.z0 - .1], [fb, .74, B.z0 + .27]],
  inversor: doInversor(chega), inversorReserva: doInversor(chegaR),
  rede: [[Q.x1, 1.75, zq], [-.93, 1.75, zq], [-.93, 1.75, 3.03], [-.85, 1.75, 3.04], [-.85, .06, 3.12], [P.x - .75, .06, 3.12], [P.x - .75, .06, 6.75], [P.x, .06, 6.75], [P.x, 1.34, 6.5], [P.x + .2, 1.62, 6.4], cabeca, ...arco(cabeca, topo, .18, 6), ...arco(topo, [T.x + 26, 6.1, T.z], .8, 16)],
  tronco: [sai, [sai[0], ALTO, zf], [4.4, ALTO, zf]], troncoReserva: [saiR, [saiR[0], ALTO, zf], [4.4, ALTO, zf]],
};
// descidas: [cômodo, onde chega]. Saem do ponto do tronco que está bem em cima, na tela.
const DESCIDAS = { sala: [L[0][0], L[0][1] + .16, L[0][2]], cozinha: [1.36, 1.95, 1.8], quarto: [L[2][0], L[2][1] + .16, L[2][2]] };
const RAMO = { sala: 1, cozinha: 1, quarto: 1 };
const GAPS = [54, 40, 28, 20];

export function fios(canvas) {
  const g = canvas.getContext('2d'); let q, caixa, linhas = {}, est = {}, cores = {}, esc = false, fase = {}, giro = 0, ventila = false, so = false, dpr = 1, quadro = 0, antes = 0, ativo = false; const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  function medir(novo, d) {
    q = novo; dpr = d; let a = 1e9, b = 1e9, c = -1e9, e = -1e9;
    for (const [n, pts] of Object.entries(CAMINHOS)) linhas[n] = pts.map((p) => { const [u, v] = naTela(p), X = q.ox + u * q.s, Y = q.oy - v * q.s; a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); e = Math.max(e, Y); return [X, Y]; });
    const [, i, j] = linhas.tronco, no = (X) => [X, i[1] + (j[1] - i[1]) * (X - i[0]) / (j[0] - i[0])];
    for (const [n, p] of Object.entries(DESCIDAS)) { const [u, v] = naTela(p), X = q.ox + u * q.s; linhas[n] = [no(X), [X, q.oy - v * q.s]]; }
    linhas.tronco[2] = linhas.quarto[0]; linhas.troncoReserva[2] = linhas.cozinha[0];
    a = Math.max(0, a - 8); b = Math.max(0, b - 8); c = Math.min(q.w, c + 8); e = Math.min(q.h, e + 8);
    caixa = [a, b]; canvas.width = Math.round((c - a) * dpr); canvas.height = Math.round((e - b) * dpr);
    for (const [p, v] of [['left', a], ['top', b], ['width', c - a], ['height', e - b]]) canvas.style.setProperty(p, v + 'px');
  }
  function mudar(e) {
    const n = e.energia, ac = comodosAcesos(e), cas = n.ligada ? n.consumo : 0; esc = e.cores.escuro;
    cores = esc ? { cabo: e.cores.sombra, pulso: e.cores.acao } : { cabo: e.cores.acao, pulso: e.cores.sol }; cores.pa = esc ? e.cores.luz : e.cores.sombra;
    est = { sol: n.geracao, bateria: e.opcoes.sistema === 'bateria' ? n.bateria : null, inversor: Math.max(0, n.geracao - n.bateria), rede: n.rede, tronco: cas, sala: ac[0] || cas ? cas * .4 : 0, cozinha: cas * .5, quarto: n.so_prioridade ? null : cas * .3 };
    ventila = n.ligada; so = n.so_prioridade; desenhar();
  }
  const pts = (n) => linhas[so && (n === 'tronco' || n === 'inversor') ? n + 'Reserva' : n];
  const linha = (n) => { g.beginPath(); pts(n).forEach(([X, Y], i) => (i ? g.lineTo(X, Y) : g.moveTo(X, Y))); };
  function desenhar() {
    if (!q) return; const k = Math.min(1.1, Math.max(.62, q.s / 60)); g.setTransform(dpr, 0, 0, dpr, -caixa[0] * dpr, -caixa[1] * dpr); g.clearRect(caixa[0], caixa[1], q.w, q.h); g.lineJoin = 'round';
    ventilador();
    for (const n in est) { // cabo
      const v = est[n]; if (v === null) continue; const on = Math.abs(v) > .02; g.setLineDash([]); g.globalAlpha = on ? 1 : .4; g.strokeStyle = cores.cabo; g.lineWidth = (!on ? 1.4 : RAMO[n] ? 3.8 : 5.2) * k;
      if (n === 'sol') { const [a, b, c, d] = linhas.sol; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.moveTo(...c); g.lineTo(...d); } else linha(n);
      g.stroke();
    }
    g.globalAlpha = 1; g.strokeStyle = cores.pulso;
    for (const n in est) { const v = est[n], p = Math.abs(v || 0); if (p <= .02) continue; // pulsos
      const t = 11 * k, vao = GAPS[Math.min(3, Math.floor(p * 1.4))] * k * .62; linha(n); g.setLineDash([t, vao]); g.lineDashOffset = -((fase[n] || 0) % (t + vao)); g.lineWidth = (RAMO[n] ? 1.9 : Math.min(3.4, 2.3 + p * .35)) * k; g.stroke();
      if (calmo.matches && linhas[n].length > 2) seta(n, v, k); }
    g.setLineDash([]);
  }
  function seta(n, v, k) { const l = pts(n), tam = l.map((p, m) => (m ? Math.hypot(p[0] - l[m - 1][0], p[1] - l[m - 1][1]) : 0)), i = tam.indexOf(Math.max(...tam)), a = l[i - 1], b = l[i], an = Math.atan2(b[1] - a[1], b[0] - a[0]) + (v < 0 ? Math.PI : 0), X = (a[0] + b[0]) / 2, Y = (a[1] + b[1]) / 2, r = 8 * k; g.beginPath(); for (const [w, s] of [[0, 1.2], [2.4, 1], [-2.4, 1]]) g.lineTo(X + Math.cos(an + w) * r * s, Y + Math.sin(an + w) * r * s); g.closePath(); g.fillStyle = cores.pulso; g.setLineDash([]); g.fill(); g.save(); g.strokeStyle = cores.cabo; g.lineWidth = 1.5; g.stroke(); g.restore(); }
  function ventilador() { g.fillStyle = cores.pa; for (let i = 0; i < 3; i++) { const an = giro + i * 2.094, pt = (r, w) => { const [u, v] = naTela([V[0] + Math.cos(an + w) * r, V[1], V[2] + Math.sin(an + w) * r]); return [q.ox + u * q.s, q.oy - v * q.s]; }; g.beginPath(); for (const p of [pt(.08, -.5), pt(.48, -.15), pt(.5, .15), pt(.08, .5)]) g.lineTo(...p); g.closePath(); g.fill(); } }
  function passo(t) {
    quadro = requestAnimationFrame(passo); if (t - antes < 30) return; const dt = Math.min(.08, (t - antes) / 1000); antes = t;
    for (const n in est) if (est[n]) fase[n] = (fase[n] || 0) + Math.sign(est[n]) * (26 + Math.min(4, Math.abs(est[n])) * 20) * dt * Math.max(.7, q.s / 60);
    if (ventila) giro += dt * 5.2; desenhar();
  }
  const ligar = (sim) => { sim = sim && !calmo.matches; if (sim === ativo) return; ativo = sim; cancelAnimationFrame(quadro); if (sim) { antes = performance.now(); quadro = requestAnimationFrame(passo); } };
  return { medir, mudar, ligar };
}
