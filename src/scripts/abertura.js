import { aoMudar, iniciar, opcao, agora } from '../lib/dia.js';
import { TITULOS, titulo, frase } from './frase.js';
import { altura, PONTE } from './escala.js';
import { enquadrar } from './cena/enquadre.js';
import { SUBIDA } from './cena/medidas.js';
const $ = (id) => document.getElementById(id);
const secao = $('abertura'), queda = $('queda'), h1 = $('titulo'), p = $('estado'), raiz = document.documentElement;
const cor = document.querySelector('meta[name="theme-color"]');
let posto = null;
iniciar();

// Sem aria-live de propósito: quem usa leitor de tela ouve a hora no controle e lê o título quando chega nele.
aoMudar((e) => {
  const qual = titulo(e), texto = frase(e);
  if (qual !== posto) {
    const t = TITULOS[qual];
    h1.replaceChildren(...t.linhas.flatMap((l, i) => { const s = document.createElement('span'); s.textContent = l; return i ? [' ', s] : [s]; }));
    h1.style.setProperty('--l', t.l); h1.style.setProperty('--n', t.linhas.length);
    h1.dataset.titulo = posto = qual;
  }
  if (p.textContent !== texto) p.textContent = texto;
  const rotulo = e.opcoes.queda ? 'A luz voltou' : 'E se faltar luz?';
  if (queda.textContent !== rotulo) queda.textContent = rotulo;
  // sombra do beiral (Corte.astro): sol baixo inclina e encurta, sol alto alonga na parede
  const a = altura(e.hora), lado = Math.max(-1, Math.min(1, (PONTE - e.hora) / 6));
  raiz.style.setProperty('--inclina', `${(lado * 30).toFixed(1)}deg`);
  raiz.style.setProperty('--comprida', (0.45 + 0.55 * a).toFixed(3));
  raiz.style.setProperty('--firme', (Math.min(1, a * 5) * (e.opcoes.tempo === 'nublado' ? 0.35 : 1)).toFixed(3));
  if (!e.movendo && cor) cor.content = getComputedStyle($('faixa')).backgroundColor;
});

// A mesma chave de "Um dia na casa", aqui em cima, onde se vê a casa reagir. Só o clique fala com o leitor de tela.
queda.addEventListener('click', () => { opcao({ queda: !agora().opcoes.queda }); $('queda-aviso').textContent = `${h1.textContent} ${p.textContent}`; });

// Retângulo livre para a casa, em px do palco. Contrato em docs/VISUAL.md.
const largo = matchMedia('(min-width: 900px), (max-height: 460px) and (orientation: landscape)');
function mede() {
  const s = secao.getBoundingClientRect(), c = $('chamada').getBoundingClientRect(), topo = $('topo').getBoundingClientRect();
  const fim = Math.max(0, s.height - $('barra-sol').offsetHeight);
  const x = largo.matches ? c.right - s.left : 0, y = largo.matches ? topo.bottom - s.top + document.querySelector('.quadro').offsetHeight * 0.36 : c.bottom - s.top;
  const r = { x, y, l: s.width - x, a: Math.max(0, fim - y) };
  for (const k in r) secao.style.setProperty(`--livre-${k}`, `${Math.round(r[k])}px`);
  // onde o chão começa, pela conta da própria cena (com as mesmas frestas entre as linhas que ela usa)
  const frestas = [p, document.querySelector('.pedido')].map((n) => n.getBoundingClientRect()).filter((q) => q.height).map((q) => q.top - s.top - 4);
  const q = enquadrar(s.width, s.height, { ...r, frestas });
  secao.style.setProperty('--chao-y', `${Math.round(q.oy - q.horizonte * SUBIDA * q.s)}px`);
  secao.dataset.medida = '';
  secao.dispatchEvent(new CustomEvent('livre', { detail: r }));
}
new ResizeObserver(mede).observe(secao);
new ResizeObserver(mede).observe($('chamada'));
document.fonts?.ready.then(mede);
