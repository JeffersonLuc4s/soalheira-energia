import { cores, CRUZAMENTOS } from '../src/lib/paleta.js';
const L = (x) => { const v = [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
const R = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const pares = [['texto', 'pagina', 4.5], ['texto', 'campo', 4.5], ['textoSuave', 'pagina', 4.5], ['textoSuave', 'campo', 4.5], ['textoAcao', 'acao', 4.5], ['texto', 'ceuAlto', 4.5], ['texto', 'ceuBaixo', 4.5], ['acao', 'pagina', 3], ['acao', 'campo', 3]];
let ruim = 0; for (const tempo of ['sol', 'nublado']) for (const [a, b, min] of pares) { let pior = [99, 0]; for (let h = 5; h <= 29; h += 0.05) { if (CRUZAMENTOS.some(([i, f]) => h > i + 1e-6 && h < f - 1e-6)) continue; const c = cores(h, tempo), r = R(c[a], c[b]); if (r < pior[0]) pior = [r, h]; } const ok = pior[0] >= min; ruim += !ok; console.log(ok ? 'ok  ' : 'RUIM', tempo, a, 'sobre', b, pior[0].toFixed(2), 'às', pior[1].toFixed(2)); }
process.exit(ruim ? 1 : 0);
