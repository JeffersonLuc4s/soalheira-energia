// A casa: corte pela frente, telhado de barro com placas na água da manhã, inversor e bateria na parede de fora.
import { D } from './malha.js';
import { CASA3D as K, CUMEEIRA, telhado, COMODOS, LAMPADAS, INVERSOR as I, BATERIA as B, VENTILADOR, ALPENDRE as A, QUADRO as Q, RESERVA as R, ARANDELA } from './medidas.js?cena';
export const COR = { corte: '#2A2558', parede: '#FBF1DF', barrado: '#4F8FC4', barro: '#E07E50', barroFundo: '#B95A36', madeira: '#A9683F', madeiraClara: '#D9A066', branco: '#FFFFFF', piso: '#E9C9A0', concreto: '#D9D2C6', metal: '#C9D1DC', folha: '#5FA36B', folhaEsc: '#3F7F5C', tronco: '#B99673', caixa: '#5AA3DC' };
const ESP = 0.17;                                     // espessura do telhado
const agua = (d, s = -1, ex = 0) => [s * d, CUMEEIRA + ESP + ex - d * K.agua]; // ponto na água, a d metros da cumeeira
const c20 = Math.cos(Math.atan(K.agua));

export function casa(m) {
  const { x0, x1, z0, z1, piso, pe, par, fundo } = K, bx = x1 + K.beiral;
  // laje e paredes cortadas: um campo só, cheio
  m.caixa(x0, 0, z0, x1, piso, z1, COR.corte, { d: D.corte, ci: null, le: null });
  const cortada = (a, b, h0, h1) => m.face([[a, h0, z1], [b, h0, z1], [b, h1, z1], [a, h1, z1]], COR.corte, { d: D.corte });
  cortada(x0, x0 + par, piso, telhado(x0) + .06); cortada(x1 - par, x1, piso, telhado(x1) + .06);
  cortada(COMODOS[0][1], COMODOS[1][0], piso, 2.62); cortada(COMODOS[1][1], COMODOS[2][0], piso, 2.62);
  // telhado: banda cortada, as duas águas e a testeira
  const zt = z0 - .45;
  for (const s of [-1, 1]) {
    const [a, ay] = agua(0, s), [b, by] = agua(bx, s), [e, ey] = s < 0 ? agua(-A.x, s) : [b, by];
    const banda = [[a, ay - ESP, z1], [e, ey - ESP, z1], [e, ey, z1], [a, ay, z1]]; m.face(s > 0 ? banda : banda.reverse(), COR.corte, { d: D.corte });
    const L = bx / c20, q = [[b, by, zt], [b, by, z1], [a, ay, z1], [a, ay, zt]];
    m.face(s < 0 ? q : q.reverse(), COR.barro, { d: D.telha, uv: s < 0 ? [[zt, L], [z1, L], [z1, 0], [zt, 0]] : [[zt, 0], [z1, 0], [z1, L], [zt, L]] });
    m.face([[b, by - ESP, zt], [b, by - ESP, z1], [b, by, z1], [b, by, zt]], COR.barroFundo, { n: [s, 0, 0] });
  }
  m.linha([0, agua(0)[1], z1], [0, agua(0)[1], zt], 1.4); m.linha([-bx, agua(bx)[1], A.z0], [-bx, agua(bx)[1], zt], 1);
  alpendre(m, bx);
  m.barra([0, agua(0)[1] + .02, z1], [0, agua(0)[1] + .02, zt], .12, .12, COR.barro, { lados: 8, tampa: { d: D.corte, cor: COR.corte } });
  for (const x of [-3.6, -1.9, 1.9, 3.6]) m.caixa(x - .06, telhado(x) - .16, fundo, x + .06, telhado(x), z1, COR.madeira, { z: 4, fr: { d: D.corte, cor: COR.corte } });
  // parede de fora, à esquerda (a da bateria), com barrado pintado
  for (const [a, b, z] of [[z0, A.z0, 0], [A.z0, z1, 5]]) { // 5: o trecho embaixo do alpendre, com luz própria
    m.face([[x0, .92, a], [x0, .92, b], [x0, pe, b], [x0, pe, a]], COR.parede, { d: D.reboco, z }); m.face([[x0, 0, a], [x0, 0, b], [x0, .92, b], [x0, .92, a]], COR.barrado, { z });
  } m.linha([x0, .92, z0], [x0, .92, z1]);
  m.face([[x1, 0, z1], [x1, 0, z0], [x1, pe, z0], [x1, pe, z1]], COR.parede); m.face([[x1, 0, z0], [x0, 0, z0], [x0, pe, z0], [0, CUMEEIRA, z0], [x1, pe, z0]], COR.parede);
  placas(m, bx);
  equipamento(m);
  dentro(m);
}

/** O telhado continua sobre o inversor e a bateria, apoiado em dois esteios, com ripado do lado do nascente */
function alpendre(m, bx) {
  const z1 = K.z1, d = -A.x, [b, by] = agua(bx), [e, ey] = agua(d), L = bx / c20, M = d / c20, r = A.ripado;
  m.face([[e, ey, A.z0], [e, ey, z1], [b, by, z1], [b, by, A.z0]], COR.barro, { d: D.telha, uv: [[A.z0, M], [z1, M], [z1, L], [A.z0, L]] });
  m.face([[e, ey - ESP, A.z0], [e, ey - ESP, z1], [e, ey, z1], [e, ey, A.z0]], COR.barroFundo, { n: [-1, 0, 0] }); m.linha([e, ey, z1], [e, ey, A.z0], 1); m.linha([e, ey, A.z0], [b, by, A.z0], 1);
  m.caixa(r - .12, 0, -.1, K.x0, .1, z1, COR.concreto, { l: 1, z: 5, fr: { d: D.corte, cor: COR.corte } });
  const [lx, ly, lz] = ARANDELA; m.caixa(lx - .04, ly, lz - .09, K.x0, ly + .12, lz + .09, '#FFF3D0', { l: .8, d: D.lampada, z: 1 });
  const alto = telhado(r);
  for (const z of [0, 2.86]) m.caixa(r - .06, .1, z - .06, r + .06, alto, z + .06, COR.madeira, { l: 1 });
  for (let y = .24; y < alto - .16; y += .16) m.caixa(r - .02, y, .06, r + .02, y + .13, 2.8, COR.madeiraClara);
}

function placas(m, bx) {
  const W = 1.08, H = 2.1, ini = -2.98, alto = .11;
  for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) {
    const s0 = (.62 + r * (H + .05)) * c20, s1 = s0 + H * c20, a = ini + c * (W + .03), b = a + W;
    const [ax, ay] = agua(s0, -1, alto), [cx, cy] = agua(s1, -1, alto), e = .05;
    m.face([[cx, cy, a], [cx, cy, b], [ax, ay, b], [ax, ay, a]], '#24305E', { d: D.painel, uv: [[c, r + 1], [c + 1, r + 1], [c + 1, r], [c, r]] });
    m.face([[cx, cy - e, b], [ax, ay - e, b], [ax, ay, b], [cx, cy, b]], COR.metal); m.face([[cx, cy - e, a], [cx, cy - e, b], [cx, cy, b], [cx, cy, a]], COR.metal);
  }
}

function equipamento(m) {
  const x = K.x0;
  // inversor, com visor e dissipador
  const z = I.z0, fr = x - I.fora - .005, y = I.y0, c = x - .05;
  m.caixa(x - I.fora, y, z, x, I.y1, I.z1, '#F4F6F8', { l: 1.1, z: 5 });
  m.face([[fr, y + .41, z + .13], [fr, y + .41, z + .48], [fr, y + .57, z + .48], [fr, y + .57, z + .13]], '#26315C', { z: 5 });
  for (const k of [.1, .16, .22]) m.linha([fr, y + k, z + .1], [fr, y + k, z + .55], .8);
  // eletrodutos: o que desce das placas e o que vai para o quadro
  const cano = (...p) => { for (let i = 0; i < p.length - 1; i++) m.barra(p[i], p[i + 1], .03, .03, COR.metal, { lados: 5 }); };
  cano([c, 2.8, 1.27], [c, I.y1, 1.27]); cano([c, 1.45, I.z1], [c, 1.45, 1.66], [c, 2.1, 1.66], [c, 2.1, 3]);
}
/** Bateria e quadro de reserva em malha separada, para sair de cena no sistema sem bateria */
export function bateria(m) {
  const x = K.x0 - B.fora, c = K.x0 - .05, z = I.z0 + .45;
  caixaDeLuz(m, R, 1); m.linha([R.x1 - .06, R.y1, K.fundo + .02], [R.x1 - .06, 2.66, K.fundo + .02], 1);
  m.barra([c, I.y0, z], [c, .74, z], .03, .03, COR.metal, { lados: 5 }); m.barra([c, .74, z], [c, .74, B.z0], .03, .03, COR.metal, { lados: 5 });
  m.caixa(x + .04, .1, B.z0 + .06, K.x0, B.y0, B.z1 - .06, '#8D94A6', { z: 5 });
  m.caixa(x, B.y0, B.z0, K.x0, B.y1, B.z1, '#F7F8FA', { l: 1.2, z: 5 });
  const f = x - .006, a = B.z0 + .3, b = B.z1 - .3; m.face([[f, B.y0 + .2, a], [f, B.y0 + .2, b], [f, B.y1 - .2, b], [f, B.y1 - .2, a]], '#FFFFFF', { d: D.nivel, uv: [[0, 0], [1, 0], [1, 1], [0, 1]] });
}

/** Quadro embutido, com a porta aberta e os disjuntores à vista */
function caixaDeLuz(m, q, filas) {
  const z = K.fundo + q.fora, o = { z: 1 }, w = q.x1 - q.x0, h = q.y1 - q.y0, f = (a, b, c, d, cor, k) => m.face([[a, b, z + k], [c, b, z + k], [c, d, z + k], [a, d, z + k]], cor, o);
  m.caixa(q.x0, q.y0, K.fundo, q.x1, q.y1, z, '#FFFFFF', { ...o, l: 1.2 }); f(q.x0 + .05, q.y0 + .05, q.x1 - .05, q.y1 - .05, '#33406E', .004);
  for (let r = 0; r < filas; r++) {
    const y0 = q.y0 + .05 + (h - .1) * (r + .22) / filas, y1 = q.y0 + .05 + (h - .1) * (r + .78) / filas, p = (w - .16) / 4;
    for (let i = 0; i < 4; i++) f(q.x0 + .08 + i * p + .012, y0, q.x0 + .08 + (i + 1) * p - .012, y1, i === 0 && r === filas - 1 ? '#F2B04A' : '#F4F6F8', .008);
  }
}

function dentro(m) {
  const { z1, piso, fundo } = K, alto = 2.62;
  const pisos = [COR.piso, '#EFE6D8', COR.piso], paredes = ['#F7E3C2', '#EAF0EC', '#DDE6F2'];
  COMODOS.forEach(([a, b], i) => {
    const z = i + 1, o = { z };
    m.face([[a, piso, z1], [b, piso, z1], [b, piso, fundo], [a, piso, fundo]], pisos[i], { ...o, d: i === 1 ? D.azulejo : D.liso });
    m.face([[a, piso, fundo], [b, piso, fundo], [b, alto, fundo], [a, alto, fundo]], paredes[i], o);
    m.face([[b, piso, z1], [b, piso, fundo], [b, alto, fundo], [b, alto, z1]], paredes[i], o);
    m.linha([a, piso, fundo], [b, piso, fundo]); m.linha([b, piso, fundo], [b, alto, fundo]); m.linha([b, piso, fundo], [b, piso, z1]);
    // pendente
    const [lx, ly, lz] = LAMPADAS[i]; m.linha([lx, telhado(lx), lz], [lx, ly + .14, lz], 1); m.barra([lx, ly + .16, lz], [lx, ly, lz], .05, .2, '#F2F2EE', { lados: 10, z }); m.barra([lx, ly + .01, lz], [lx, ly - .07, lz], .13, .06, '#FFFFFF', { lados: 10, d: D.lampada, z });
  });
  // oitão do fundo, acima das meias-paredes
  const L = K.x1 - K.par; m.face([[-L, alto, fundo], [L, alto, fundo], [L, telhado(L), fundo], [0, CUMEEIRA, fundo], [-L, telhado(L), fundo]], '#F3E2C6', { z: 4 });
  m.face([[L, alto, z1], [L, alto, fundo], [L, telhado(L), fundo], [L, telhado(L), z1]], '#F3E2C6', { z: 4 });
  for (const i of [0, 1]) m.face([[COMODOS[i][1], alto, z1], [COMODOS[i + 1][0], alto, z1], [COMODOS[i + 1][0], alto, fundo], [COMODOS[i][1], alto, fundo]], '#F7EBD6', { z: 4 });
  sala(m); cozinha(m); quarto(m);
}
function sala(m) {
  const [vx, vy, vz] = VENTILADOR; m.linha([vx, telhado(vx), vz], [vx, vy, vz], 1.6); m.barra([vx, vy + .12, vz], [vx, vy - .06, vz], .09, .11, '#F2F2EE', { lados: 10, z: 1 });
  const o = { z: 1, l: .9 }, p = K.piso, f = K.fundo;
  m.caixa(-3.0, p, f + .06, -1.25, p + .42, 1.55, '#2F7F86', o); m.caixa(-3.0, p + .42, f + .06, -1.25, p + .85, f + .3, '#2F7F86', o); // sofá
  m.caixa(-1.42, p, f + .06, -1.22, p + .62, 1.6, '#2A7078', o); m.caixa(-2.75, p + .42, 1.0, -2.15, p + .5, 1.5, '#3C97A0', o);
  m.caixa(-1.32, p, 1.95, -.93, p + .5, 2.85, COR.madeira, o); m.caixa(-1.1, p + .62, 1.98, -1.02, p + 1.2, 2.82, '#1C2140', o); // móvel e tv
  m.caixa(-1.2, p + .5, 2.35, -1.0, p + .62, 2.45, '#1C2140', { z: 1 });
  m.caixa(-2.95, 1.3, f, -2.42, 1.72, f + .04, '#E77E5B', o); m.face([[-2.88, 1.37, f + .045], [-2.49, 1.37, f + .045], [-2.6, 1.55, f + .045], [-2.73, 1.48, f + .045]], '#FBE6C4', { z: 1 });
  caixaDeLuz(m, Q, 2);
  m.face([[-3.5, p + .01, 2.75], [-1.7, p + .01, 2.75], [-1.7, p + .01, 1.75], [-3.5, p + .01, 1.75]], '#D96B52', { z: 1 }); m.traco([[-3.4, p + .012, 2.67], [-1.8, p + .012, 2.67], [-1.8, p + .012, 1.83], [-3.4, p + .012, 1.83]], .9, 1, true);
}
function cozinha(m) {
  const o = { z: 2, l: .9 }, p = K.piso, f = K.fundo;
  m.face([[-.78, p + .9, f + .004], [1.72, p + .9, f + .004], [1.72, p + 1.5, f + .004], [-.78, p + 1.5, f + .004]], '#8CC3CF', { z: 2, d: D.azulejo });
  m.caixa(-.78, p, f, 1.0, p + .88, 1.22, '#F6F2EA', o); m.caixa(-.78, p + .88, f, 1.02, p + .94, 1.26, '#7E8AA0', o); for (const x of [.05, .55]) m.linha([x, p + .05, 1.225], [x, p + .85, 1.225], .9);
  m.caixa(.1, p + 1.6, f, 1.72, p + 2.15, f + .32, '#E9A15F', o); m.linha([.9, p + 1.6, f + .325], [.9, p + 2.15, f + .325], .9);
  m.barra([.62, p + .94, .98], [.62, p + 1.2, .98], .13, .13, '#CF7247', { lados: 10, z: 2, tampa: true }); m.barra([.62, p + 1.21, .98], [.62, p + 1.44, .98], .13, .13, '#CF7247', { lados: 10, z: 2, tampa: true }); // filtro de barro
  // geladeira, de lado para o corte
  m.caixa(1.02, p, 1.42, 1.7, p + 1.72, 2.12, '#FDFEFF', { z: 2, l: 1.1 }); m.linha([1.015, p + 1.18, 1.42], [1.015, p + 1.18, 2.12], 1); m.linha([1.0, p + 1.28, 2.0], [1.0, p + 1.55, 2.0], 1.6); m.linha([1.0, p + .75, 2.0], [1.0, p + 1.08, 2.0], 1.6); m.linha([1.02, p + 1.18, 2.125], [1.7, p + 1.18, 2.125], .9);
  m.caixa(-.35, p + .4, 2.1, .1, p + .45, 2.5, COR.madeiraClara, o); for (const [x, z] of [[-.32, 2.47], [.07, 2.47], [.07, 2.13]]) m.linha([x, p, z], [x, p + .4, z], 1.4); // banco
}
function quarto(m) {
  const p = K.piso, f = K.fundo, o = { z: 3, l: .9 };
  m.caixa(3.35, p, f, 4.45, p + 1.95, f + .5, COR.madeiraClara, o); m.linha([3.9, p + .08, f + .505], [3.9, p + 1.9, f + .505], .9); // guarda-roupa
  // rede armada de parede a parede
  const a = [1.88, 2.12, 2.0], b = [4.5, 2.12, 2.0], N = 18, S = 6, pt = (i, j) => { const t = i / N, x = a[0] + .42 + t * (b[0] - a[0] - .84), s = j / S * 2 - 1, k = Math.sin(Math.PI * (.12 + .76 * t)); return [x, 1.82 - 1.02 * Math.sin(Math.PI * t) * .92 + .24 * s * s * k, 2.0 + s * .46 * k]; };
  for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) m.face([pt(i, j + 1), pt(i + 1, j + 1), pt(i + 1, j), pt(i, j)], '#FBF3E2', { z: 3, d: D.rede, uv: [[(j + 1) / S, i / N], [(j + 1) / S, (i + 1) / N], [j / S, (i + 1) / N], [j / S, i / N]] });
  for (let j = 0; j <= S; j += 2) { m.linha(a, pt(0, j), .9); m.linha(b, pt(N, j), .9); }
  for (let i = 0; i < N; i++) { const u = pt(i, S), v = pt(i + 1, S), k = i % 2 ? .2 : .26; m.linha(u, v, 1); m.face([[u[0], u[1], u[2] + .01], [(u[0] + v[0]) / 2, u[1] - k, u[2] + .01], [v[0], v[1], v[2] + .01]], '#FFFFFF', { z: 3, n: [0, 0, 1] }); }
}
