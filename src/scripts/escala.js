// Onde cada hora cai na barra (0 a 1). A madrugada é comprimida: 5h a 20h usam 70% da largura.
import { MIN, MAX } from '../lib/dia.js';
import { CASA, geracao } from '../lib/energia.js';
const NO = 20, F = 0.7;
export const fracao = (h) => (h <= NO ? ((h - MIN) / (NO - MIN)) * F : F + ((h - NO) / (MAX - NO)) * (1 - F));
export const horaEm = (f) => (f <= F ? MIN + (f / F) * (NO - MIN) : NO + ((f - F) / (1 - F)) * (MAX - NO));
const TOPO = geracao((CASA.nascer + CASA.por) / 2);
/** Altura do sol na barra: a própria curva de geração da casa de exemplo, de 0 a 1. */
export const altura = (h) => geracao(h) / TOPO;
export const PONTE = (CASA.nascer + CASA.por) / 2;
