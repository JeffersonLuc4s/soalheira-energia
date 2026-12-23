// Modelo de energia da casa de exemplo. Puro, sem DOM. Hora h vai de 5 a 29 (29 = 5h do dia seguinte).
// Exemplo: 5 kWp em Fortaleza, ~4,4 kWh por kWp por dia (medição do LEA/UFC), bateria de 10 kWh úteis.
export const CASA = { kwp: 5, porKwp: 4.4, bateria: 10, potBateria: 3, rend: 0.92, nublado: 0.35, prioridade: 0.45, nascer: 5.5, por: 17.6 };
// consumo médio em kW por hora do relógio (0h a 23h): ~18 kWh por dia
const CONSUMO = [0.75, 0.7, 0.65, 0.6, 0.55, 0.55, 0.75, 0.6, 0.4, 0.4, 0.45, 0.6, 0.75, 0.6, 0.5, 0.5, 0.55, 0.75, 1.2, 1.45, 1.4, 1.25, 1.1, 0.9];
const PASSO = 1 / 12, N = 24 / PASSO;
const forma = (r) => (r <= CASA.nascer || r >= CASA.por ? 0 : Math.sin((Math.PI * (r - CASA.nascer)) / (CASA.por - CASA.nascer)) ** 1.2);
let area = 0; for (let i = 0; i < N; i++) area += forma(i * PASSO) * PASSO;
const ESCALA = (CASA.kwp * CASA.porKwp) / area;
export const relogio = (h) => ((h % 24) + 24) % 24;
export const geracao = (h, tempo = 'sol') => forma(relogio(h)) * ESCALA * (tempo === 'nublado' ? CASA.nublado : 1);
export const consumo = (h) => { const r = relogio(h), i = Math.floor(r), f = r - i; return CONSUMO[i] * (1 - f) + CONSUMO[(i + 1) % 24] * f; };

function balanco(g, c, soc, bateria, dt) { // potências em kW; rede > 0 injeta, < 0 compra; bat > 0 carrega, < 0 descarrega
  let sobra = g - c, bat = 0;
  if (bateria && sobra > 0) bat = Math.min(sobra, CASA.potBateria, (CASA.bateria - soc) / (dt * CASA.rend));
  if (bateria && sobra < 0) bat = -Math.min(-sobra, CASA.potBateria, soc / dt);
  return { bat, rede: sobra - bat, soc: Math.min(CASA.bateria, Math.max(0, soc + (bat > 0 ? bat * CASA.rend : bat) * dt)) };
}
const cache = {};
/** Dia inteiro (5h a 29h, passo de 5 min), já em regime: [{h, geracao, consumo, bateria, rede, soc}] */
export function dia(sistema = 'bateria', tempo = 'sol') {
  const k = sistema + tempo; if (cache[k]) return cache[k];
  let soc = 5, serie;
  for (let volta = 0; volta < 6; volta++) {
    serie = [];
    for (let i = 0; i <= N; i++) {
      const h = 5 + i * PASSO, g = geracao(h, tempo), c = consumo(h), b = balanco(g, c, soc, sistema === 'bateria', PASSO);
      serie.push({ h, geracao: g, consumo: c, bateria: b.bat, rede: b.rede, soc: sistema === 'bateria' ? soc : 0 });
      if (i < N) soc = b.soc;
    }
  }
  return (cache[k] = serie);
}
/** Estado da casa numa hora. op = {sistema:'bateria'|'rede', tempo:'sol'|'nublado', queda:boolean} */
export function estado(h, { sistema = 'bateria', tempo = 'sol', queda = false } = {}) {
  const s = dia(sistema, tempo), x = Math.min(N, Math.max(0, (h - 5) / PASSO)), a = s[Math.floor(x)], b = s[Math.min(N, Math.ceil(x))], f = x % 1;
  const e = {}; for (const k of ['geracao', 'consumo', 'bateria', 'rede', 'soc']) e[k] = a[k] * (1 - f) + b[k] * f;
  if (queda) {
    if (sistema === 'rede') Object.assign(e, { geracao: 0, consumo: 0, bateria: 0, rede: 0 }); // proteção anti-ilhamento
    else {
      const c = e.consumo * CASA.prioridade, r = balanco(e.geracao, c, e.soc, true, PASSO);
      const atendido = Math.min(c, e.geracao + Math.max(0, -r.bat));
      if (atendido < c * 0.95) Object.assign(e, { consumo: 0, bateria: e.geracao, rede: 0 }); // sol fraco e bateria vazia: não liga nada, só carrega
      else Object.assign(e, { consumo: atendido, bateria: r.bat, geracao: atendido + r.bat, rede: 0 }); // o que não cabe não é gerado
    }
  }
  return { ...e, carga: e.soc / CASA.bateria, ligada: e.consumo > 0.01, so_prioridade: queda && sistema === 'bateria' };
}
/** Totais do dia em kWh */
export function totais(sistema = 'bateria', tempo = 'sol') {
  const t = { gerado: 0, consumido: 0, direto: 0, daBateria: 0, injetado: 0, comprado: 0 };
  for (const p of dia(sistema, tempo).slice(0, N)) {
    t.gerado += p.geracao * PASSO; t.consumido += p.consumo * PASSO; t.direto += Math.min(p.geracao, p.consumo) * PASSO;
    t.daBateria += Math.max(0, -p.bateria) * PASSO; t.injetado += Math.max(0, p.rede) * PASSO; t.comprado += Math.max(0, -p.rede) * PASSO;
  }
  return t;
}
