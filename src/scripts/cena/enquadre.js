// Enquadramento: a casa cabe no retângulo livre que a abertura publica (evento `livre`), e o chão sangra até a borda.
// A mesma conta está no CSS de Cena.astro, para a imagem de reserva coincidir com o 3D.
import { HORIZONTE, SUBIDA } from './medidas.js';
export const CAIXA = { largura: 13.2, meio: 0.35, altura: 8.2, pe: 2.3 }; // metros que precisam caber: do pé da calçada à caixa d'água
const FOLGA = .12; // em tela larga o título passa um pouco da coluna: o beiral começa depois dele
const largo = typeof matchMedia !== 'undefined' && matchMedia('(min-width: 900px), (min-width: 600px) and (max-height: 500px)');
export function enquadrar(w, h, livre) {
  const tem = livre?.l > 0 && livre?.a > 0, paisagem = tem ? livre.x > 1 : !!largo?.matches; // duas colunas: a área livre começa depois do texto
  let r = tem ? livre : paisagem ? { x: w * .5, y: h * .3, l: w * .5, a: h * .57 } : { x: 0, y: h * .56, l: w, a: h * .3 };
  if (paisagem) r = { ...r, x: r.x + r.l * FOLGA, l: r.l * (1 - FOLGA) };
  const s = Math.min(r.l / CAIXA.largura, r.a / CAIXA.altura), ox = r.x + r.l / 2 - CAIXA.meio * s, oy = r.y + r.a - CAIXA.pe * s, raio = paisagem ? .95 : 1;
  // em tela larga o horizonte passa numa das frestas do texto (livre.frestas), nunca atrás de uma linha
  const fundo = (y) => (oy - y) / s / SUBIDA, boas = (livre?.frestas || []).map(fundo).filter((f) => f > 6 && f < 12.5).sort((a, b) => Math.abs(a - 9) - Math.abs(b - 9));
  const horizonte = paisagem ? boas[0] ?? 9 : HORIZONTE;
  // o sol pode passar acima do retângulo só em tela larga, onde à direita do título é céu
  const teto = paisagem ? (oy - (livre?.ceu || h * .13)) / s : r.a / s - CAIXA.pe;
  // o coqueiro encolhe até caber abaixo do menu ou do texto (na tela, o pé fica a 2,1 m e a copa cheia a 9,2 m)
  const cabe = paisagem || teto <= 7 ? teto : 99, palma = Math.min(1, Math.max(.5, (cabe - 2.1) / 7.1));
  return { modo: paisagem ? 'paisagem' : 'retrato', s, ox, oy, w, h, horizonte, raio, teto, palma, arco: [paisagem ? 5.5 : 5.1, 3.05], topo: Math.min(8.1, Math.max(5.9, teto - raio)) };
}
