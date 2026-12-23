// Terreiro, calçada, rua de pedra tosca, muro, padrão de entrada, poste, coqueiro, caixa d'água e o bairro.
import { D, sorteio } from './malha.js';
import { COR } from './casa.js';
import { doOlho, HORIZONTE, PADRAO as P, POSTE as T, LUMINARIA as U, pontoDoFio } from './medidas.js?cena';

export function chao(m) {
  // o chão é um campo inteiro: da borda do quadro até o horizonte
  const F = 4; m.face([doOlho(-60, -34), doOlho(60, -34), doOlho(60, F), doOlho(-60, F)], '#FFFFFF', { d: D.areia });
  const faixa = (z0, z1, y, d) => m.face([[-80, y, z1], [80, y, z1], [80, y, z0], [-80, y, z0]], '#FFFFFF', { d });
  faixa(8.95, 15.2, .012, D.rua); faixa(6.35, 8.75, .02, D.calcada); faixa(8.75, 8.95, .02, D.calcada); faixa(15.2, 40, .02, D.areia);
  m.linha([-60, .03, 8.75], [60, .03, 8.75], 1); m.linha([-60, .03, 8.96], [60, .03, 8.96], 1.6); m.linha([-60, .03, 15.2], [60, .03, 15.2], 1.4); m.linha([-60, .03, 6.35], [60, .03, 6.35], 1);
}

export function terreno(m) {
  const muro = '#F3DCC0';
  // muro da direita, com o padrão (medidor e pontalete) na ponta
  m.caixa(P.x + .32, 0, 6.05, 40, 1.7, 6.25, muro, { fr: { d: D.reboco } }); m.caixa(P.x + .32, 1.7, 6.0, 40, 1.8, 6.3, COR.concreto, { l: 1 });
  m.caixa(P.x - .32, 0, 5.95, P.x + .32, P.alt, 6.35, '#FBF1DF', { l: 1.1 });
  m.caixa(P.x - .2, 1.05, 6.35, P.x + .2, 1.62, 6.46, '#E9EDF2', { l: 1.1 }); m.barra([P.x, 1.42, 6.46], [P.x, 1.42, 6.5], .12, .12, '#24305E', { lados: 14, tampa: { cor: '#FFFFFF' } });
  m.barra([P.x + .2, P.alt, 6.15], [P.x + .2, 4.3, 6.15], .045, .045, COR.metal, { lados: 6 }); m.linha([P.x + .2, 4.3, 6.15], [P.x + .05, 4.18, 6.25], 1.6);
  // mureta de cobogó à esquerda
  const a = -11, b = -6.75; m.caixa(a + .14, 0, 6.05, b - .14, .22, 6.25, muro, { l: 1 }); m.caixa(a + .14, .92, 6.02, b - .14, 1.02, 6.28, COR.concreto, { l: 1 });
  for (let x = a + .26; x < b - .2; x += .25) m.caixa(x - .03, .22, 6.08, x + .03, .92, 6.22, '#FBF1DF'); for (const y of [.42, .68]) m.caixa(a + .14, y - .03, 6.08, b - .14, y + .03, 6.22, '#FBF1DF');
  for (const x of [a, b]) m.caixa(x - .14, 0, 6.0, x + .14, 1.2, 6.3, muro, { l: 1 });
  // caixa d'água na torre
  m.caixa(1.5, 0, -5.0, 3.0, 3.9, -3.6, COR.parede, { l: 1, fr: { d: D.reboco } }); m.caixa(1.35, 3.9, -5.15, 3.15, 4.05, -3.45, COR.concreto, { l: 1 });
  m.barra([2.25, 4.05, -4.3], [2.25, 5.05, -4.3], .62, .76, COR.caixa, { lados: 22 }); m.barra([2.25, 5.05, -4.3], [2.25, 5.22, -4.3], .82, .5, '#7DBBE8', { lados: 22, tampa: true });
  for (const y of [4.35, 4.7]) anel(m, [2.25, y, -4.3], .645 + (y - 4.05) * .14);
  anel(m, [2.25, 5.05, -4.3], .81);
  
  poste(m); cadeira(m, -.9, 7.15); cadeira(m, .2, 7.3);
}
/** Cadeira de macarrão, de boca para a rua */
function cadeira(m, x, z) {
  const c = '#D9503F', f = '#3B4470', t = (...p) => { for (let i = 0; i < p.length - 1; i++) m.barra(p[i], p[i + 1], .022, .022, f, { lados: 4 }); };
  for (const u of [x, x + .5]) { t([u, .02, z + .5], [u, .44, z + .42], [u, .4, z], [u, .95, z - .2]); t([u, .4, z + .06], [u, .02, z - .12]); t([u, .66, z - .08], [u, .66, z + .44], [u, .44, z + .42]); }
  for (let i = 0; i < 8; i++) { const a = z + .02 + i * .053, y = .4 + i * .005; m.face([[x, y, a + .036], [x + .5, y, a + .036], [x + .5, y, a], [x, y, a]], c, { n: [0, 1, 0] }); const k = i / 8, h = .46 + k * .48, v = z - .03 - k * .165; m.face([[x, h, v], [x + .5, h, v], [x + .5, h + .038, v - .013], [x, h + .038, v - .013]], c, { n: [0, .3, .95] }); }
}
function anel(m, [x, y, z], r) { const p = (k) => [x + r * Math.cos(k / 24 * 6.2832), y, z + r * Math.sin(k / 24 * 6.2832)]; for (let k = 0; k < 24; k++) m.linha(p(k), p(k + 1), .9); }

function coqueiro(m, [x, y, z], h, sem, k = 1) {
  const s = sorteio(sem), curva = (t) => [x + .9 * k * t * t, y + h * t, z + .25 * t * t]; const N = 9;
  for (let i = 0; i < N; i++) { const r = (t) => k * (.17 - .07 * t) * (t < .06 ? 1.35 : 1); m.barra(curva(i / N), curva((i + 1) / N), r(i / N), r((i + 1) / N), COR.tronco, { lados: 8 }); if (i) { const c = curva(i / N); m.linha([c[0] - .12, c[1], c[2] + .09], [c[0] + .1, c[1] - .03, c[2] + .12], .8); } }
  const o = curva(1);
  for (let f = 0; f < 15; f++) { // palma: nervura em arco e folíolos caídos dos dois lados
    const an = f / 15 * 6.2832 + s() * .3, up = .3 + s() * .95, L = k * (2.1 + s() * .5), dx = Math.cos(an), dz = Math.sin(an), cor = f % 3 ? COR.folha : COR.folhaEsc;
    const p = (t) => [o[0] + dx * L * t * (1 - .12 * t), o[1] + L * (up * t - (1.05 + up * .35) * t * t), o[2] + dz * L * t * (1 - .12 * t)], M = 20;
    for (let i = 1; i < M; i++) { const t0 = i / M, a = p(t0), b = p(t0 + .058), l = k * (.16 + .62 * Math.sin(Math.PI * Math.min(1, t0 * .8 + .14))), ab = .62 - .3 * t0;
      for (const q of [-1, 1]) m.face([a, b, [a[0] + (-dz * q * ab + dx * .62) * l, a[1] - l * (.42 + .3 * t0), a[2] + (dx * q * ab + dz * .62) * l]], cor, { d: D.folha }); }
    for (let i = 0; i < 6; i++) m.linha(p(i / 6), p((i + 1) / 6), .9);
  }
  for (const [a, b] of [[.12, .1], [-.13, .08], [.02, .17]]) m.barra([o[0] + a, o[1] - .08, o[2] + b], [o[0] + a, o[1] - .32, o[2] + b], .1, .07, '#8FAE55', { lados: 7, tampa: true });
}

function poste(m) {
  const c = '#CFC9BF', { x, z, alt } = T; m.caixa(x - .13, 0, z - .1, x + .13, alt, z + .1, c, { l: 1 });
  m.caixa(x - .06, 7.35, z - .95, x + .06, 7.47, z + .95, COR.madeira, { l: 1 }); // cruzeta
  for (const d of [-.85, -.3, .3, .85]) m.barra([x, 7.47, z + d], [x, 7.64, z + d], .05, .035, '#8A5A44', { lados: 6 });
  m.barra([x, 6.5, z + .1], [U[0], U[1] + .1, U[2] - .3], .035, .035, COR.metal, { lados: 5 }); m.caixa(U[0] - .11, U[1], U[2] - .4, U[0] + .11, U[1] + .12, U[2] + .2, '#E4E8EE', { l: .9 });
  m.face([[U[0] - .11, U[1] + .005, U[2] + .205], [U[0] + .11, U[1] + .005, U[2] + .205], [U[0] + .11, U[1] + .07, U[2] + .205], [U[0] - .11, U[1] + .07, U[2] + .205]], '#FFF0C4', { d: D.janela, luz: [17.7, 29.8, .5] });
  // fim de linha: os fios só seguem para a direita
  const vao = 26; for (const [d, y] of [[-.85, 7.64], [-.3, 7.64], [.3, 7.64], [.85, 7.64]]) catenaria(m, [x, y, z + d], [x + vao, y, z + d], .9);
  for (const y of [6.1, 5.85]) catenaria(m, [x, y, z], [x + vao, y, z], .8);
}
function catenaria(m, a, b, f) { for (let i = 0; i < 20; i++) m.linha(pontoDoFio(a, b, f, i / 20), pontoDoFio(a, b, f, (i + 1) / 20), 1, 1); }

/** Modelado na origem: palco.js põe no lugar e encolhe conforme o céu livre */
export const palmeira = (m) => coqueiro(m, [0, 0, 0], 6.4, 5);

/** Vizinhos: porta e janela na frente, telhado de barro ou platibanda. As luzes têm hora de acender e de dormir. */
export function bairro(m) {
  const s = sorteio(29), tons = ['#F6C9B4', '#BFE0D0', '#F8DE9C', '#C6DDF0', '#FBF1DF', '#EBC4CF'];
  const janela = () => { const dorme = 21.2 + s() * 4.2; return [17.65 + s() * .7, s() < .12 ? 29.7 : dorme, .12 + s() * .5]; };
  const abertura = (eixo, a, b, y0, y1, q, luz, perto) => { // vão numa face z (frente) ou x (lado esquerdo)
    const e = .03, pt = (u, y, k = e) => (eixo === 'z' ? [u, y, q + k] : [q - k, y, u]);
    m.face([pt(a, y0), pt(b, y0), pt(b, y1), pt(a, y1)], s() < .22 ? '#FFE3A8' : '#FFC560', { d: D.janela, luz });
    if (perto) { m.traco([pt(a, y0, .05), pt(b, y0, .05), pt(b, y1, .05), pt(a, y1, .05)], 1, 1, true); const c = (a + b) / 2; m.linha(pt(c, y0, .05), pt(c, y1, .05), 1); }
  };
  const vizinho = (x, z, w, p, h, tipo, perto, lados = 1) => {
    const nt = Math.floor(s() * 6), cor = tons[nt], barra = ['#D9776B', '#5FA892', '#E0A23F', '#6A9CC8', '#5E9BC4', '#B8708A'][nt], z0 = z - p, l = perto ? 1 : 0;
    m.caixa(x, 0, z0, x + w, h, z, cor, { l, fr: { d: perto ? D.reboco : 0 } });
    if (perto) { m.face([[x, 0, z + .012], [x + w, 0, z + .012], [x + w, .7, z + .012], [x, .7, z + .012]], barra); m.face([[x - .012, 0, z0], [x - .012, 0, z], [x - .012, .7, z], [x - .012, .7, z0]], barra); m.linha([x, .7, z + .015], [x + w, .7, z + .015], .9); }
    if (tipo === 'platibanda') { m.caixa(x - .06, h, z0, x + w + .06, h + .12, z + .06, COR.concreto, { l }); }
    else { const c = z - p / 2, H = h + p / 2 * .36, b = .35; // cumeeira ao longo da rua
      const L = Math.hypot(p / 2 + b, (p / 2 + b) * .36), yb = h - b * .36 + .1, A = [x - b, yb, z + b], B = [x + w + b, yb, z + b], C = [x + w + b, H + .1, c], E = [x - b, H + .1, c];
      m.face([A, B, C, E], COR.barro, { d: D.telha, uv: [[A[0], L], [B[0], L], [B[0], 0], [A[0], 0]] }); m.face([[x + w + b, yb, z0 - b], [x - b, yb, z0 - b], E, C], COR.barro);
      m.face([[x, h, z0], [x, h, z], [x, H, c]], cor); if (perto) { m.linha(A, B, 1); m.linha(E, C, 1.2); m.linha(A, E, 1); } }
    const n = Math.max(2, Math.round(w / 2.6)); for (let i = 0; i < n; i++) { const u = x + (i + .5) * w / n, porta = i === (n >> 1); abertura('z', u - (porta ? .45 : .55), u + (porta ? .45 : .55), porta ? .05 : 1, 2.15, z, porta && s() < .6 ? [99, 99, 0] : janela(), perto); }
    for (let i = 0; i < lados; i++) abertura('x', z - 1.35 - i * 2, z - .45 - i * 2, 1, 2.1, x, janela(), perto);
    if (perto) { const lz = janela(); lz[1] = 29.7; m.face([[x + w * .3, .03, z + 2.6], [x + w * .62, .03, z + 2.6], [x + w * .56, .03, z + .02], [x + w * .36, .03, z + .02]], '#000000', { d: D.poca, luz: [18, 25, .3], n: [0, 1, 0] }); }
  };
  vizinho(8.2, 1.2, 9, 6.6, 2.9, 'platibanda', true, 2);
}
/** O fundo desliza inteiro com o horizonte: casas miúdas, cidade, resto do chão e mar */
export function fundo(m) {
  const s = sorteio(41), tons = ['#F6C9B4', '#BFE0D0', '#F8DE9C', '#C6DDF0', '#FBF1DF', '#EBC4CF'];
  const janela = () => [17.65 + s() * .7, s() < .12 ? 29.7 : 21.2 + s() * 4.2, .12 + s() * .5];
  // fileira de trás: casas miúdas, de longe, dos dois lados da nossa
  for (let d = -7.9; d < 16;) {
    const w = .95 + s() * .5, h = .5 + s() * .12, f = HORIZONTE - 1.2 + s() * .25, [x, , z] = doOlho(d, f), nt = Math.floor(s() * 6), p = .8, H = h + .2, b = .07, A = [x - b, h - .02, z + b], B = [x + w + b, h - .02, z + b], C = [x + w + b, H, z - p / 2], E = [x - b, H, z - p / 2];
    m.caixa(x, 0, z - p, x + w, h, z, tons[nt]); m.face([A, B, C, E], COR.barro); m.face([[x, h, z - p], [x, h, z], [x, H - .02, z - p / 2]], tons[nt]); m.linha(A, B, .7);
    for (const u of [.2, .62]) { const a = x + w * u, o = u < .5 ? .14 : .3; m.face([[a, o, z + .01], [a + .19, o, z + .01], [a + .19, .4, z + .01], [a, .4, z + .01]], '#FFC560', { d: D.janela, luz: janela() }); }
    d += w * .87 + .12 + s() * .35;
  }
  // a cidade na beira do mar, baixa: à noite é ela que acende, e na queda é ela que some
  for (let d = -8.2; d < 22;) {
    const w = .26 + s() * .42, h = .3 + s() * .3 + Math.min(1, (d + 8.6) / 4) * s() * s() * 1.1, [x, , z] = doOlho(d, HORIZONTE - .35);
    if (s() < .86) m.caixa(x, 0, z - .25, x + w, h, z, ['#FFFFFF', '#F9EBDA', '#F9DCCB', '#E4EEF3'][Math.floor(s() * 4)], { d: D.cidade }); d += w * .98 + (s() < .2 ? s() * .4 : 0);
  }
}
/** Chão até o horizonte e o mar numa faixa só */
export function longe(m) {
  const F = HORIZONTE, y = .42; m.face([doOlho(-60, F - 9), doOlho(60, F - 9), doOlho(60, F), doOlho(-60, F)], '#FFFFFF', { d: D.areia });
  m.face([doOlho(-60, F + .1), doOlho(60, F + .1), doOlho(60, F + .1, y), doOlho(-60, F + .1, y)], '#FFFFFF', { d: D.mar, uv: [[-60, 0], [60, 0], [60, y], [-60, y]] }); m.linha(doOlho(-60, F, y), doOlho(60, F, y), 1);
}
