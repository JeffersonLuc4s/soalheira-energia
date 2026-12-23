// Cor da página em cada hora. A página inteira fica da cor do sol daquela hora.
// Pode ajustar valores; não mude nomes. Rode `node qa/contraste.mjs` depois de mexer.
const C = ['ceuAlto', 'ceuBaixo', 'pagina', 'campo', 'texto', 'textoSuave', 'acao', 'textoAcao', 'sol', 'luz', 'sombra'];
export const QUADROS = [ // hora: valores na ordem de C
  [5, '#1B2352', '#6A4A7C', '#161D44', '#222B5E', '#F3EEFF', '#C3C0E4', '#FFC233', '#1A1430', '#FF9C7A', '#7C78B4', '#0F1536'],
  [5.45, '#4A568F', '#96597C', '#2A2F63', '#383C74', '#F8F2FF', '#D0CBEC', '#FFC233', '#1A1430', '#FF8A66', '#D9A6A6', '#1C2150'],
  [5.75, '#9CC4E4', '#FFD9BD', '#E9F2F7', '#CFE4F0', '#16224A', '#3F4B72', '#1D3A9E', '#FFFFFF', '#FFB25C', '#FFE9CF', '#6A83B5'],
  [8, '#8FCBEA', '#DDF1F4', '#EAF5F9', '#C5E4F1', '#13204A', '#3B4870', '#1D3A9E', '#FFFFFF', '#FFD84A', '#FFF8E2', '#5F86BC'],
  [10.5, '#6FC0EE', '#FFF0B0', '#FFEFA8', '#FFDF66', '#1C1B3A', '#48435A', '#1D3A9E', '#FFFFFF', '#FFF3B8', '#FFFDF0', '#4F7FC0'],
  [12, '#4FB2EC', '#FFE273', '#FFD633', '#FFC400', '#1C1838', '#453B4C', '#1D2F8C', '#FFFFFF', '#FFFBE0', '#FFFFFF', '#3F74BE'],
  [15, '#7FBDE0', '#FFD58A', '#FFCB6B', '#FFB347', '#21183A', '#4B3848', '#1D2F8C', '#FFFFFF', '#FFE27A', '#FFF1CE', '#5570B0'],
  [16, '#B2A6B5', '#FFC47B', '#FFB96C', '#FF9F4F', '#25153A', '#4A2E44', '#2B2580', '#FFFFFF', '#FFE98A', '#FFDCB4', '#6460A0'],
  [17, '#E58E8A', '#FFB36B', '#FFA66E', '#FF8B57', '#2A1233', '#4A2440', '#3A1A6E', '#FFFFFF', '#FF5A36', '#FFC79A', '#74508F'],
  [17.75, '#B07BA2', '#FF8A5C', '#FF9A78', '#FF7F62', '#2A1033', '#451C3D', '#3A1A6E', '#FFFFFF', '#F23D2E', '#FF9F7E', '#553A80'],
  [18.15, '#2C2A66', '#A6527A', '#2B2358', '#3A2D6C', '#FBF1FF', '#D8C9EA', '#FFC233', '#1A1430', '#E03A3A', '#8D6BA0', '#1D1846'],
  [19.5, '#121A44', '#2B356E', '#131B44', '#1E2859', '#F1F1FF', '#BDC2E6', '#FFC233', '#161230', '#F4F0DC', '#5D6BA8', '#0C1233'],
  [27.5, '#0F163C', '#232C61', '#111839', '#1B2450', '#F1F1FF', '#BDC2E6', '#FFC233', '#161230', '#F4F0DC', '#5462A0', '#0A0F2C'],
  [29, '#1B2352', '#6A4A7C', '#161D44', '#222B5E', '#F3EEFF', '#C3C0E4', '#FFC233', '#1A1430', '#FF9C7A', '#7C78B4', '#0F1536'],
];
const rgb = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16));
const hex = (v) => '#' + v.map((n) => Math.round(n).toString(16).padStart(2, '0')).join('');
/** Cruzamentos em que o texto troca de claro para escuro. A hora em repouso nunca para aqui dentro. */
export const CRUZAMENTOS = [[5.45, 5.75], [17.75, 18.15]];
export const repouso = (h) => { for (const [a, b] of CRUZAMENTOS) if (h > a && h < b) return h - a < b - h ? a : b; return h; };
const mistura = (a, b, f) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, k) => v + (q[k] - v) * f)); };
const cinza = (x) => { const [r, g, b] = rgb(x), l = 0.3 * r + 0.59 * g + 0.11 * b; return hex([l * 0.98, l, l * 1.03].map((v) => Math.min(255, v))); };
/** Cores na hora h: {ceuAlto:'#...', ..., escuro:boolean}. No nublado o céu perde cor e a luz abaixa. */
export function cores(h, tempo = 'sol') {
  let i = QUADROS.findIndex((q) => q[0] >= h); if (i < 1) i = i === 0 ? 1 : QUADROS.length - 1;
  const a = QUADROS[i - 1], b = QUADROS[i], f = Math.min(1, Math.max(0, (h - a[0]) / (b[0] - a[0]))), o = {};
  C.forEach((n, j) => { const p = rgb(a[j + 1]), q = rgb(b[j + 1]); o[n] = hex(p.map((v, k) => v + (q[k] - v) * f)); });
  o.escuro = h < 5.6 || h > 17.95;
  if (tempo === 'nublado') { for (const n of ['ceuAlto', 'ceuBaixo']) o[n] = mistura(o[n], cinza(o[n]), 0.75); o.luz = mistura(o.luz, cinza(o.sombra), 0.18); }
  return o;
}
/** Nome da variável CSS: ceuAlto -> --ceu-alto */
export const css = (n) => '--' + n.replace(/[A-Z]/g, (l) => '-' + l.toLowerCase());
