// Medidas da cena, em metros. x: ao longo da rua, y: altura, z: em direção à rua.
const g = Math.PI / 180;
export const AZ = 29 * g, EL = 16 * g; // câmera: 29° para a esquerda, 16° de altura
const ca = Math.cos(AZ), sa = Math.sin(AZ), ce = Math.cos(EL), se = Math.sin(EL);
export const DIREITA = [ca, 0, sa], CIMA = [sa * se, ce, -ca * se], OLHO = [-sa * ce, se, ca * ce];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Ponto do mundo -> metros na tela (x para a direita, y para cima, a partir da origem) */
export const naTela = (p) => [dot(p, DIREITA), dot(p, CIMA)];
/** Ponto do chão a partir de (direita, fundo) vistos da câmera */
export const doOlho = (d, f, y = 0) => [d * ca + f * sa, y, d * sa - f * ca];

export const HORIZONTE = 7.4;                    // distância do fim do chão (o fundo desliza a partir daqui, ver enquadre.js)
export const SUBIDA = se;                         // quanto um metro de fundo sobe na tela

export const CASA3D = { x0: -4.7, x1: 4.7, z0: -3, z1: 3, piso: 0.22, pe: 2.9, par: 0.18, agua: Math.tan(20 * g), beiral: 0.6, fundo: 0.7 };
export const CUMEEIRA = CASA3D.pe + CASA3D.x1 * CASA3D.agua;
/** Altura do telhado (face de baixo) em x */
export const telhado = (x) => CUMEEIRA - Math.abs(x) * CASA3D.agua;
export const COMODOS = [[-4.52, -0.92], [-0.78, 1.72], [1.86, 4.52]]; // sala, cozinha, quarto
export const LAMPADAS = [[-1.35, 2.42, 1.85], [0.55, 2.42, 1.85], [3.2, 2.42, 1.7]];
export const VENTILADOR = [-3.2, 2.45, 1.8];
export const INVERSOR = { z0: 0.72, z1: 1.55, y0: 1.05, y1: 1.75, fora: 0.2 };
export const BATERIA = { z0: 1.8, z1: 2.85, y0: 0.32, y1: 1.98, fora: 0.32 };
// alpendre: o telhado desce além da parede do nascente e faz sombra no inversor e na bateria; o ripado segura o sol baixo da manhã
export const ALPENDRE = { x: -6.4, z0: -0.2, ripado: -6.25 };
// na parede do fundo da sala: quadro de luz da casa e, com bateria, o quadro do circuito de reserva
export const ARANDELA = [-4.86, 2.2, 1.72];
export const QUADRO = { x0: -1.53, x1: -1.02, y0: 1.35, y1: 2.0, fora: 0.09 };
export const RESERVA = { x0: -2.07, x1: -1.62, y0: 1.35, y1: 1.78, fora: 0.09 };
export const PALMEIRA = [7.5, 0, -4.4];
export const PADRAO = { x: 2.95, z: 6.2, alt: 1.95 };
export const POSTE = { x: 2.98, z: 8.3, alt: 8 };
export const LUMINARIA = [2.98, 6.9, 10.1];
/** Ponto de um fio frouxo entre a e b (f: barriga, t: 0 a 1) */
export const pontoDoFio = (a, b, f, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - f * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
