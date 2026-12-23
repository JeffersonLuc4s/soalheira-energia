// Liga tudo: reserva primeiro, 3D depois da primeira pintura, um quadro por mudança, nada fora da tela.
import { aoMudar } from '../../lib/dia.js';
import { enquadrar } from './enquadre.js';
import { fios } from './fios.js';
import { astro } from './astro.js';
import { comodosAcesos } from './acesos.js';
import { frase } from './frase.js';
export function iniciarCena(raiz) {
  let e, palco, pulsos, visivel = false, pedido = 0, queda = 0, alvo = 0, t0 = 0, de = 0, sujo = true, tamanho = '', carregando = false, perdido = false, livre;
  const gl = raiz.querySelector('[data-gl]'), fio = raiz.querySelector('.fios'), calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const vale = () => visivel && !document.hidden;
  const pedir = () => { sujo = true; if (palco && vale() && !pedido) pedido = requestAnimationFrame(quadro); };
  function quadro(t) {
    pedido = 0; if (perdido) return; const w = raiz.clientWidth, h = raiz.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w || !h) return;
    const k = [w, h, d, livre?.x, livre?.y, livre?.l, livre?.a, livre?.frestas, livre?.ceu].join(); if (k !== tamanho) { tamanho = k; palco.medir(enquadrar(w, h, livre), d); }
    if (queda !== alvo) { const p = Math.min(1, (t - t0) / (alvo ? 900 : 450)); queda = p < 1 ? de + (alvo - de) * p : alvo; }
    palco.pintar(e, queda); sujo = false; if (queda !== alvo) pedido = requestAnimationFrame(quadro);
    if (!raiz.dataset.pronta) raiz.dataset.pronta = '';
  }
  // a abertura diz onde a casa cabe; sem ela, enquadre.js usa uma área padrão
  const dono = raiz.closest('#abertura');
  if (dono) {
    const frestas = () => ['#estado', '.pedido'].map((n) => dono.querySelector(n)?.getBoundingClientRect()).filter((r) => r?.height).map((r) => r.top - raiz.getBoundingClientRect().top - 4);
    const ceu = () => { const t = document.querySelector('#topo'); return t ? Math.max(0, t.getBoundingClientRect().bottom - raiz.getBoundingClientRect().top) : 0; };
    const v = (n) => parseFloat(dono.style.getPropertyValue(`--livre-${n}`)); if (v('l') > 0) livre = { x: v('x'), y: v('y'), l: v('l'), a: v('a'), frestas: frestas(), ceu: ceu() };
    dono.addEventListener('livre', (ev) => { livre = { ...ev.detail, frestas: frestas(), ceu: ceu() }; if (e) { ajustar(); pedir(); } });
  }
  function ajustar() { const w = raiz.clientWidth, h = raiz.clientHeight; if (pulsos && w && h) { pulsos.medir(enquadrar(w, h, livre), Math.min(2, devicePixelRatio || 1)); pulsos.mudar(e); raiz.dataset.fios = ''; } }
  aoMudar((novo) => {
    e = novo; const q = e.opcoes.queda ? 1 : 0;
    if (q !== alvo) { alvo = q; de = queda; t0 = performance.now(); if (calmo.matches || !e.cores.escuro) queda = q; }
    if (!e.movendo) { const f = frase(e); if (raiz.getAttribute('aria-label') !== f) raiz.setAttribute('aria-label', f); }
    pulsos?.mudar(e); pedir();
  });
  async function carregar() {
    if (carregando) return; carregando = true;
    pulsos = fios(fio); ajustar(); pulsos.ligar(vale()); // leve: vale também sobre a imagem de reserva
    try {
      const { montar } = await import('./palco.js'); palco = montar(gl, { astro, comodosAcesos, sombra: Math.max(raiz.clientWidth, raiz.clientHeight) * devicePixelRatio > 1500 ? 3072 : 2048 });
      gl.addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); perdido = true; delete raiz.dataset.pronta; }); gl.addEventListener('webglcontextrestored', () => { perdido = false; tamanho = ''; pedir(); });
      pedir();
    } catch { palco = undefined; } // sem WebGL: fica a imagem de reserva
  }
  const depois = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 1200 }) : (f) => setTimeout(f, 200);
  const estado = () => { pulsos?.ligar(vale()); if (vale()) { if (!carregando) requestAnimationFrame(() => depois(carregar)); if (sujo) pedir(); } };
  new IntersectionObserver((l) => { visivel = l.at(-1).isIntersecting; estado(); }, { rootMargin: '80px' }).observe(raiz);
  document.addEventListener('visibilitychange', estado); new ResizeObserver(() => { ajustar(); pedir(); }).observe(raiz);
}
