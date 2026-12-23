// A barra do sol. O controle de verdade é o input range (teclado e leitor de tela); o arraste é daqui.
import { aoMudar, mudar, irPara, agora, rotulo, PARADAS, MIN, MAX } from '../lib/dia.js';
import { CASA } from '../lib/energia.js';
import { fracao, horaEm, altura, PONTE } from './escala.js';
const $ = (id) => document.getElementById(id);
const barra = $('barra-sol'), trilho = $('trilho'), entrada = $('hora-do-dia'), numero = $('hora-grande'), convite = $('convite');
const paradas = [...barra.querySelectorAll('[data-parada]')], raiz = document.documentElement;
const NOME = { manha: 'manhã', meiodia: 'meio-dia', tarde: 'tarde', noite: 'noite' };
const calmo = matchMedia('(prefers-reduced-motion: reduce)');

paradas.forEach((b) => b.style.setProperty('--p', fracao(PARADAS[b.dataset.parada])));
barra.style.setProperty('--p-hora', fracao(PONTE));
barra.style.setProperty('--p-noite', fracao(CASA.por));

aoMudar(({ hora, periodo, movendo }) => {
  trilho.style.setProperty('--p', fracao(hora).toFixed(5));
  trilho.style.setProperty('--a', altura(hora).toFixed(4));
  const t = rotulo(hora);
  if (numero.textContent !== t) numero.textContent = t;
  entrada.value = hora;
  if (!movendo) entrada.setAttribute('aria-valuetext', `${t}, ${NOME[periodo]}`);
  for (const b of paradas) { const sim = b.dataset.parada === periodo; if (sim !== (b.getAttribute('aria-current') === 'true')) sim ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); }
});

// teclado: setas de meia em meia hora, PageUp e PageDown de três em três, Home e End nas pontas
entrada.addEventListener('input', () => { aprendeu(); mudar(+entrada.value); });
entrada.addEventListener('keydown', (e) => {
  const d = { PageUp: 3, PageDown: -3 }[e.key]; if (!d) return;
  e.preventDefault(); aprendeu(); irPara(Math.min(MAX, Math.max(MIN, Math.round(agora().hora * 2) / 2 + d)), 500);
});
paradas.forEach((b) => b.addEventListener('click', () => { aprendeu(); irPara(PARADAS[b.dataset.parada]); }));

// arraste: só começa depois de 5 px na horizontal, para a rolagem vertical do celular continuar da página
let toque = null, alvo = 0, quadro = 0;
const horaNoX = (x) => { const r = trilho.getBoundingClientRect(); return horaEm(Math.min(1, Math.max(0, (x - r.left) / r.width))); };
const solNoX = () => { const r = trilho.getBoundingClientRect(); return r.left + fracao(agora().hora) * r.width; };
function segue() {
  const h = agora().hora, d = alvo - h;
  mudar(calmo.matches || Math.abs(d) < 0.01 ? alvo : h + d * 0.4, true);
  quadro = toque?.arrasta ? requestAnimationFrame(segue) : 0;
}
barra.addEventListener('pointerdown', (e) => {
  if (e.button || toque) return;
  const dx = solNoX() - e.clientX, noSol = Math.abs(dx) < 36;
  toque = { id: e.pointerId, x: e.clientX, y: e.clientY, folga: noSol ? dx : 0, noSol, arrasta: false, botao: e.target.closest('button') };
  if (noSol && !toque.botao) { barra.classList.add('pega'); mudar(agora().hora, true); } // segura o sol no lugar, mesmo em voo
});
addEventListener('pointermove', (e) => {
  if (e.pointerId !== toque?.id) return;
  if (e.pointerType === 'mouse' && !e.buttons) return solta(e); // o botão subiu fora da janela
  if (!toque.arrasta) {
    const dx = Math.abs(e.clientX - toque.x), dy = Math.abs(e.clientY - toque.y);
    if (dx < 5 || dy > dx) return;
    toque.arrasta = true; barra.setPointerCapture(toque.id); barra.classList.add('pega'); raiz.classList.add('arrastando'); aprendeu();
    alvo = agora().hora; quadro = requestAnimationFrame(segue);
  }
  const antes = alvo; alvo = horaNoX(e.clientX + toque.folga);
  // no Android, um toque leve ao passar por uma parada
  if (e.pointerType === 'touch' && Object.values(PARADAS).some((p) => (antes - p) * (alvo - p) < 0)) navigator.vibrate?.(8);
});
function solta(e) {
  if (e.pointerId !== toque?.id) return;
  const t = toque; toque = null; barra.classList.remove('pega'); raiz.classList.remove('arrastando'); cancelAnimationFrame(quadro);
  if (t.arrasta) { mudar(alvo); barra.addEventListener('click', engole, { capture: true, once: true }); setTimeout(() => barra.removeEventListener('click', engole, true)); }
  else if (e.type === 'pointerup' && !t.botao && !t.noSol) { aprendeu(); irPara(horaNoX(e.clientX), 600); }
  else if (t.noSol && !t.botao) mudar(agora().hora);
}
const engole = (e) => { e.stopPropagation(); e.preventDefault(); };
addEventListener('pointerup', solta); addEventListener('pointercancel', solta);

// convite da primeira visita: some no primeiro uso e não volta
const CHAVE = 'soalheira-sol'; let usou = false;
try { usou = !!localStorage.getItem(CHAVE); } catch {}
convite.hidden = usou;
function aprendeu() { if (usou) return; usou = true; convite.hidden = true; try { localStorage.setItem(CHAVE, '1'); } catch {} }

// fora da abertura a barra abaixa; quem encosta nela (dedo ou teclado) recebe o tamanho cheio de volta
let fora = false, usando = false, espera = 0;
const ajeita = () => barra.classList.toggle('baixa', fora && !usando);
const usa = () => { usando = true; clearTimeout(espera); espera = setTimeout(descansa, 2600); ajeita(); };
function descansa() { if (toque) return usa(); usando = entrada.matches(':focus-visible'); ajeita(); }
barra.addEventListener('pointerdown', usa); entrada.addEventListener('focus', usa); entrada.addEventListener('input', usa); entrada.addEventListener('blur', descansa);
addEventListener('scroll', () => { if (usando && !toque) { clearTimeout(espera); descansa(); } }, { passive: true });
new IntersectionObserver((l) => { fora = !l.at(-1).isIntersecting; ajeita(); }, { rootMargin: '0px 0px -60% 0px' }).observe($('abertura'));
