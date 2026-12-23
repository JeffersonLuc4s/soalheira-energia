// O relógio do site. Única fonte da hora e das opções. Todo componente ouve `aoMudar`.
import { cores, css, repouso } from './paleta.js';
import { estado, relogio } from './energia.js';
export const MIN = 5, MAX = 29;
export const PARADAS = { manha: 8, meiodia: 12, tarde: 17, noite: 20 };
export const periodo = (h) => { const r = relogio(h); return r < 5.6 || r >= 17.95 ? 'noite' : r < 10.5 ? 'manha' : r < 14.5 ? 'meiodia' : 'tarde'; };
export const rotulo = (h) => { const m = Math.round((relogio(h) * 60) / 5) * 5; return `${Math.floor(m / 60) % 24}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}`; };
const calmo = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)');
const limita = (h) => Math.min(MAX, Math.max(MIN, h));
export const horaDoVisitante = () => { const d = new Date(), h = d.getHours() + d.getMinutes() / 60; return repouso(h < MIN ? h + 24 : h); };
let hora = 12, opcoes = { sistema: 'bateria', tempo: 'sol', queda: false }, quadro = 0;
const ouvintes = new Set();
export const agora = () => ({ hora, opcoes, periodo: periodo(hora), cores: cores(hora, opcoes.tempo), energia: estado(hora, opcoes) });
/** fn({hora, opcoes, periodo, cores, energia, movendo}) — chamada já na inscrição. Devolve função para sair. */
export function aoMudar(fn) { ouvintes.add(fn); fn({ ...agora(), movendo: false }); return () => ouvintes.delete(fn); }
function avisa(movendo) {
  const e = { ...agora(), movendo }, r = document.documentElement;
  for (const [n, v] of Object.entries(e.cores)) if (typeof v === 'string') r.style.setProperty(css(n), v);
  r.dataset.periodo = e.periodo; r.dataset.tom = e.cores.escuro ? 'escuro' : 'claro'; r.style.colorScheme = e.cores.escuro ? 'dark' : 'light';
  ouvintes.forEach((f) => f(e));
}
/** Arrastando: mudar(h, true). Ao soltar: mudar(h). */
export function mudar(h, movendo = false) { cancelAnimationFrame(quadro); hora = movendo ? limita(h) : repouso(limita(h)); avisa(movendo); }
/** Vai até a hora passando por todas as do caminho. */
export function irPara(h, ms = 1400) {
  h = repouso(limita(h)); if (calmo?.matches) return mudar(h);
  cancelAnimationFrame(quadro); const de = hora, t0 = performance.now();
  const passo = (t) => { const p = Math.min(1, Math.max(0, (t - t0) / ms)), s = p * p * (3 - 2 * p); hora = de + (h - de) * s; if (p < 1) { avisa(true); quadro = requestAnimationFrame(passo); } else mudar(h); };
  quadro = requestAnimationFrame(passo);
}
export function opcao(muda) { opcoes = { ...opcoes, ...muda }; avisa(false); }
export function iniciar() { mudar(horaDoVisitante()); }
