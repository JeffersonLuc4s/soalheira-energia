// Onde estão o sol e a lua em cada hora, e de onde vem a luz. A hora chega de dia.js; aqui só vira ângulo.
import { CASA } from '../../lib/energia.js';
import { DIREITA, OLHO, SUBIDA } from './medidas.js';
const LUA = { nascer: 18.0, por: 29.3 };
const faixa = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** {lua, x, y: centro do disco em metros de tela, dir: de onde vem a luz, forca: 0 a 1} */
export function astro(h, q) {
  const lua = h < 5.12 || h >= 17.86, a = lua ? LUA : { nascer: CASA.nascer - 0.35, por: CASA.por + 0.3 };
  const t = Math.min(1, Math.max(0, ((lua && h < 6 ? h + 24 : h) - a.nascer) / (a.por - a.nascer)));
  const ang = Math.PI * t, c = Math.cos(ang), s = Math.sin(ang);
  const baixo = q.modo === 'retrato' && q.teto < 7, base = q.horizonte * SUBIDA - q.raio * 0.9, alt = q.topo - base;
  // luz: gira no plano da tela e pende um pouco para a rua, para a frente nunca virar um borrão
  const el = Math.max(0.17, s), k = Math.sqrt(1 - Math.min(0.9, el * el)), frente = 0.12 + 0.3 * s;
  const d = [0, 1, 2].map((i) => -Math.sign(c || 1) * k * DIREITA[i] * Math.min(1, Math.abs(c) * 6) + (i === 1 ? el : OLHO[i] * frente));
  const n = Math.hypot(...d);
  return { lua, // de tarde o sol desce atrás do telhado, à vista; com pouco céu, a lua passa depressa por trás da caixa d'água
    x: 0.4 - (lua && baixo ? Math.sign(c) * Math.abs(c) ** 0.16 : c) * q.arco[c > 0 ? 0 : 1],
     y: Math.min(base + alt * Math.pow(s, !lua && c < 0 && q.modo === 'retrato' ? 0.3 : 0.5), lua ? q.teto - 0.85 : 99), dir: d.map((v) => v / n), forca: faixa(0.0, 0.05, t) * faixa(1, 0.95, t) };
}
