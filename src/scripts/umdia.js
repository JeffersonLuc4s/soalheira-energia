// Seção "Um dia na casa". A parte de cima é pura (o Astro usa no build); `montar` liga ao relógio do site.
import { aoMudar, mudar, irPara, opcao, rotulo, MIN, MAX } from '../lib/dia.js';
import { CASA, dia, estado, geracao, consumo, totais } from '../lib/energia.js';

export const PADRAO = { sistema: 'bateria', tempo: 'sol', queda: false };
// Tela do desenho: 1440 x 1000, esticada até a largura da página. O solo separa o que acontece (kW) do que está guardado (kWh).
const L = 1440, SOLO = 690, KW = 175, KWH = 13.4;
export const X = (h) => ((h - MIN) / 24) * L;
export const Y = (kw) => SOLO - kw * KW;
export const px = (h) => +((X(h) / L) * 100).toFixed(3) + '%';
export const py = (y) => +(y / 10).toFixed(2) + '%';
const n1 = (v) => v.toFixed(1), chave = (o) => `${o.sistema}${o.tempo}${o.queda}`;

/* ---------- dados ---------- */
const CAMPOS = ['g', 'c', 'direto', 'bat', 'rua', 'soc', 'credito', 'sol', 'ref', 'normal'];
const guardados = {};
/** Séries do dia para um conjunto de opções. Na queda, cada hora mostra "e se faltasse luz agora". */
export function series(op = PADRAO) {
  const k = chave(op); if (guardados[k]) return guardados[k];
  const s = Object.fromEntries(CAMPOS.map((n) => [n, []])); let cred = 0;
  dia(op.sistema, op.tempo).forEach((p, i, todos) => {
    let e = op.queda ? estado(p.h, op) : p;
    // Entre 16h e 17h a bateria oscila de 97% a 100% e o desenho ganharia um dente sem sentido: aqui, 97% já é cheia.
    if (op.queda && e.bateria > 0 && e.carga > 0.97) e = { ...e, bateria: 0, geracao: e.geracao - e.bateria };
    s.g.push(e.geracao); s.c.push(e.consumo); s.direto.push(Math.min(e.geracao, e.consumo));
    s.bat.push(Math.abs(e.bateria)); s.rua.push(Math.abs(e.rede)); s.soc.push(e.soc);
    s.credito.push(op.sistema === 'rede' && !op.queda ? cred : 0);
    s.sol.push(geracao(p.h, op.tempo)); s.ref.push(geracao(p.h, op.queda ? op.tempo : 'sol')); s.normal.push(consumo(p.h));
    if (todos[i + 1]) cred = Math.max(0, cred + p.rede * (todos[i + 1].h - p.h));
  });
  return (guardados[k] = s);
}
const misturaSeries = (a, b, f) => Object.fromEntries(CAMPOS.map((n) => [n, a[n].map((v, i) => v + (b[n][i] - v) * f)]));
const HORAS = dia().map((p) => p.h), XS = HORAS.map((h) => n1(X(h)));

/* ---------- formas ---------- */
const linha = (ys) => 'M' + ys.map((y, i) => `${XS[i]} ${n1(y)}`).join('L');
function campo(baixo, cima) { // só onde existe espessura, para não sobrar fio de área vazia
  let d = '', ini = -1;
  for (let i = 0; i <= cima.length; i++) {
    const cheio = i < cima.length && Math.abs(baixo[i] - cima[i]) > 0.6;
    if (cheio && ini < 0) ini = i;
    if (!cheio && ini >= 0) {
      let ida = '', volta = '';
      for (let j = ini; j < i; j++) { ida += `${j > ini ? 'L' : 'M'}${XS[j]} ${n1(cima[j])}`; volta = `L${XS[j]} ${n1(baixo[j])}` + volta; }
      d += ida + volta + 'Z'; ini = -1;
    }
  }
  return d;
}
/** Linhas que acompanham a borda da forma, como as curvas de uma duna. */
function curvas(borda, fundo, passo) {
  let d = '';
  for (let k = 1; k < 24; k++) {
    const desce = passo * (k + 0.05 * k * k), s = Math.sign(fundo[90] - borda[90]) || 1; let aberto = false, achou = false;
    for (let i = 0; i < borda.length; i += 2) {
      const y = borda[i] + s * desce, dentro = s > 0 ? y < fundo[i] - 3 : y > fundo[i] + 3;
      if (dentro) { d += `${aberto ? 'L' : 'M'}${XS[i]} ${n1(y)}`; achou = true; }
      aberto = dentro;
    }
    if (!achou) break;
  }
  return d;
}
export function formas(s) {
  const n = HORAS.length, zero = Array(n).fill(SOLO), yd = s.direto.map(Y);
  const yb = s.bat.map((v, i) => Y(s.direto[i] + v)), yr = s.rua.map((v, i) => Y(s.direto[i] + s.bat[i] + v));
  const ventre = s.soc.map((v) => SOLO + v * KWH);
  let riscos = ''; for (let i = 2; i < n; i += 4) if (yb[i] - yr[i] > 5) riscos += `M${XS[i]} ${n1(yb[i])}V${n1(yr[i])}`;
  let cred = '', nivel = 0;
  if (Math.max(...s.credito) > 0.95) {
    s.credito.forEach((v, i) => { const q = Math.floor(v + 0.02); if (q !== nivel) { cred += cred ? `H${XS[i]}` : `M${XS[i]} ${SOLO}`; cred += `V${n1(SOLO + q * KWH)}`; nivel = q; } });
    if (nivel > 0) cred += `H${L}`;
  }
  return {
    direto: campo(zero, yd), bat: campo(yd, yb), rua: campo(yb, yr), riscos, ventre: campo(zero, ventre),
    'curvas-bat': curvas(yb, yd, 26), 'curvas-ventre': curvas(ventre, zero, 21), credito: cred,
    gera: linha(s.g.map(Y)), usa: linha(s.c.map(Y)), 'fantasma-sol': linha(s.ref.map(Y)), 'fantasma-usa': linha(s.normal.map(Y)),
  };
}

/* ---------- rótulos em cima das áreas ---------- */
// t: linhas de texto; h: hora; y: altura no desenho; a: alinhamento; em: material embaixo; s: tamanho; l: fio até a área.
// Quando a linha da hora passa por cima, o rótulo desliza dentro de lim [de, até]; se não couber, usa a primeira alternativa livre (alt).
export function rotulos(op, estreito) {
  const e = estreito, fundo = (v) => SOLO + v, r = (t, h, y, a, em, s, lim, l, alt = []) => ({ t: [].concat(t), h, y, a, em, s, lim, l, alt });
  const fora = (t, h, y, a, l) => r(t, h, y, a, 'campo', 'm', null, l);
  // de manhã a linha passa pelo rótulo do telhado: ele sobe para cima do morro
  const topo = (t) => [8.7, 9.8].map((h) => fora(t, h, Y(3.13), 'start'));
  const noTelhado = (linhas, uma) => e ? r(linhas, 5.35, Y(2.62), 'start', 'campo', 'm', [5.3, 9.3], null, topo(uma)) : r(uma, 8.35, Y(2.3), 'end', 'campo', 'm', [5.2, 8.5], null, topo(uma));
  const gera = noTelhado(['o telhado', 'gera'], 'o telhado gera'), comSol = noTelhado(['num dia', 'de sol'], 'num dia de sol');
  const geraPouco = r('o telhado gera', 10.4, Y(1.24), 'middle', 'campo', 'm', [5.2, 17.5]), usa = r('a casa usa', e ? 10.4 : 10, Y(0.11), 'middle', 'sol', 'm', [6.6, 16.9]);
  const noMorro = (t, em, y, lim, y2 = 3.1) => r(t, 10.7, y, 'middle', em, 'g', lim, null, [fora(t, e ? 16 : 14.6, Y(y2), 'start', [[e ? 15.8 : 14.4, Y(y2 - 0.12)], [12.45, Y(2.45)]])]);
  const guarda = noMorro(['guardado', 'na bateria'], 'bat', Y(e ? 1.2 : 1.75), e ? [7.0, 12.95] : [8.3, 12.95]);
  const barriga = [
    r('enche', 11.3, fundo(e ? 58 : 54), 'middle', 'bat', 'm', [10, 13.3], null, [r('enche', 8.5, fundo(98), 'middle', 'pagina', 'm')]),
    r(e ? 'cheia' : 'bateria cheia', 15, fundo(e ? 78 : 80), 'middle', 'bat', 'm', [12.6, 18.2]),
    r('esvazia', e ? 20.2 : 20, fundo(e ? 50 : 52), 'middle', 'bat', 'm', [17.4, 22.2], null, [r('esvazia', 23, fundo(98), 'middle', 'pagina', 'm')])];
  const pouca = r('a bateria enche pouco', e ? 15.2 : 15, fundo(95), 'middle', 'pagina', 'm', [5.2, 28.8]);
  // de noite, a alternativa fica no céu, com um fio até a área
  const deNoite = (duas, uma, em, lim, h = 21) => r(e ? duas : uma, e ? h - 0.3 : h, Y(e ? 0.72 : 0.5), 'middle', em, 'g', lim, null, [22.6, 24.3].map((q) => fora(duas, q, Y(2.35), 'start', [[q + 0.5, Y(2)], [q, Y(0.8)]])));
  const guardaFora = fora('guardado', 13.1, Y(2.5), 'start', [[13.3, Y(2.4)], [12.75, Y(0.72)]]);
  const apagada = r('casa apagada', 21.2, Y(0.45), 'middle', 'campo', e ? 'm' : 'g', [15.4, 27.9]);
  if (op.queda && op.sistema === 'rede') return op.tempo === 'sol'
    ? [noMorro(['tem sol, mas', 'o sistema desliga'], 'campo', Y(1.55), [6.8, 15.8]), apagada]
    : [r(e ? ['tem luz, mas', 'o sistema desliga'] : 'tem luz, mas o sistema desliga', 11.55, Y(e ? 1.85 : 1.5), 'middle', 'campo', 'm', [5.2, 21]), apagada];
  if (op.queda && op.tempo === 'sol') return [gera, guarda, r(['bateria cheia,', 'o painel segura'], e ? 16.4 : 16.2, Y(2.3), 'start', 'campo', 'm', [16, 28.8], [[e ? 16.2 : 16, Y(2.2)], [14.4, Y(1.4)]]),
    r('segue ligado', e ? 20.6 : 20.4, Y(0.12), 'middle', 'bat', 'm', [17.8, 25.8], null, [fora('segue ligado', 23.9, Y(2.1), 'start', [[24.6, Y(2)], [24.4, Y(0.2)]])]), r('fica desligado', e ? 20.6 : 20.4, Y(0.84), 'middle', 'campo', 'm', [14.8, 27.2]), ...barriga];
  if (op.queda) return [geraPouco, r('guardado', 11, Y(0.52), 'middle', 'bat', 'm', [8, 15], null, [guardaFora]), r('segue ligado', 16.9, Y(1.7), 'middle', 'campo', 'm', [13, 24], [[17.2, Y(1.64)], [17.9, Y(0.3)]]), { ...apagada, h: 22.6 }, pouca];
  const casaPuxa = deNoite(['a casa puxa', 'da rua'], 'a casa puxa da rua', 'campo', [17.6, 24.6]);
  if (op.sistema === 'rede' && op.tempo === 'sol') return [gera, usa, noMorro(['a sobra vai', 'para a rua'], 'campo', Y(1.75), [8.2, 14.9]), casaPuxa, r('crédito na conta', e ? 16.6 : 16.2, fundo(e ? 88 : 95), 'middle', 'pagina', e ? 'm' : 'g', [10.8, 25.3])];
  if (op.sistema === 'rede') return [comSol, geraPouco, usa, r(['pouco vai', 'para a rua'], e ? 15.2 : 15, Y(1.95), 'start', 'campo', 'm', [14.8, 24], [[e ? 15 : 14.8, Y(1.8)], [12.9, Y(0.8)]]), deNoite(['a rua', 'completa'], 'a rua completa', 'campo', [17.6, 24.8]), r('pouco crédito', 15, fundo(95), 'middle', 'pagina', 'm', [5.2, 28.8])];
  if (op.tempo === 'nublado') return [comSol, geraPouco, usa, r('guardado', 10.9, Y(0.64), 'middle', 'bat', 'm', [8.4, 14.8], null, [guardaFora]), r(['a bateria', 'devolve'], e ? 15.9 : 16.2, Y(1.95), 'middle', 'campo', 'm', [12, 21], [[17, Y(1.6)], [17.9, Y(0.7)]]), deNoite(['a rua', 'completa'], 'a rua completa', 'campo', [19, 25.2], 21.9), pouca];
  return [gera, usa, guarda, r(['vai para', 'a rua'], e ? 16.6 : 16.2, Y(2.3), 'start', 'campo', 'm', [16, 23.6], [[e ? 16.4 : 16, Y(2.2)], [14.3, Y(1.4)]]),
    deNoite(['a bateria', 'devolve'], 'a bateria devolve', 'bat', [17.6, 24.8]),
    r(e ? ['a rua', 'completa'] : 'a rua completa', 28.75, Y(e ? 1.62 : 1.05), 'end', 'campo', 'm', [20.3, 28.8], [[27.9, Y(e ? 1.27 : 0.98)], [27.9, Y(0.35)]]), ...barriga];
}
const FOLGA = 7; // px entre a linha da hora e a letra
/** Escolhe onde cada rótulo fica para a hora h: { r, i (0 = lugar normal), dx em horas, some }. medir(r, n, i) devolve a largura em px. */
export function arruma(lista, h, larg, medir) {
  const f = (FOLGA / larg) * 24;
  return lista.map((r, n) => {
    const caixa = (c, i) => { const w = (medir(c, n, i) / larg) * 24, a = c.a === 'start' ? c.h : c.a === 'end' ? c.h - w : c.h - w / 2; return [a, a + w]; };
    const [a, b] = caixa(r, 0), livre = (x, y) => h <= x - f || h >= y + f; if (livre(a, b)) return { r, i: 0, dx: 0 };
    const opcoes = [h - f - b, h + f - a].filter((d) => a + d >= r.lim[0] && b + d <= r.lim[1]).sort((x, y) => Math.abs(x) - Math.abs(y));
    if (opcoes.length) return { r, i: 0, dx: opcoes[0] };
    const i = r.alt.findIndex((c, k) => livre(...caixa(c, k + 1)));
    return i < 0 ? { r, i: 0, dx: 0, some: true } : { r: r.alt[i], i: i + 1, dx: 0 };
  });
}
const estimada = (r) => Math.max(...r.t.map((t) => t.length)) * (r.s === 'g' ? 7.2 : 6.2); // largura no build, letra do celular
const texto = (r, dx = 0, n = 0, i = 0) => `<text data-r="${n}.${i}" class="rot rot-${r.em} rot-${r.s}" x="${px(r.h + dx)}" y="${py(r.y)}" text-anchor="${r.a}">${r.t.map((t, k) => `<tspan x="${px(r.h + dx)}"${k ? ' dy="1em"' : ''}>${t}</tspan>`).join('')}</text>`;
/** No build, já arrumado para a linha do meio-dia. */
export const arrumado = (estreito, h = 12) => arruma(rotulos(PADRAO, estreito), h, estreito ? 375 : 1440, (r) => estimada(r) * (estreito ? 1 : r.s === 'g' ? 1.8 : 1.4)).filter((p) => !p.some);
export const textos = (postos) => postos.map((p) => texto(p.r, p.dx)).join('');
const todosTextos = (lista) => lista.map((r, n) => [r, ...r.alt].map((c, i) => texto(c, 0, n, i)).join('')).join('');
export const fios = (postos) => postos.filter((p) => p.r.l && !p.some).map(({ r, dx }) => 'M' + r.l.map(([h, y], i) => `${n1(X(i ? h : h + dx))} ${n1(y)}`).join('L')).join('');

/* ---------- palavras ---------- */
const kw = (v) => (Math.round(v * 10) / 10).toString().replace('.', ',');
const pct = (v) => (v > 0.995 ? '100%' : `${Math.min(95, Math.round(v * 20) * 5)}%`);
const perto = (h) => rotulo(Math.round(h * 2) / 2);
const pontos = (op) => { // horas que contam a história da bateria
  const s = series({ ...op, queda: false }), cheia = s.soc.findIndex((v) => v > CASA.bateria - 0.02), pico = s.soc.indexOf(Math.max(...s.soc));
  const vazia = s.soc.findIndex((v, i) => i > pico && v < 0.02);
  return { cheia: cheia < 0 ? null : HORAS[cheia], vazia: vazia < 0 ? null : HORAS[vazia] };
};
const VEZES = ['', '', 'o dobro do', 'três vezes o', 'quatro vezes o', 'cinco vezes o', 'seis vezes o', 'sete vezes o', 'oito vezes o'];
/** Quanto o telhado gera, comparado com o que a casa usa. */
export function compara(g, c) {
  const v = g / c, n = Math.floor(v), resto = v - n;
  if (Math.abs(g - c) < 0.05) return 'quase o mesmo que';
  if (v < 0.3) return 'só um pouco do que'; if (v < 0.45) return 'menos da metade do que'; if (v < 0.6) return 'cerca de metade do que'; if (v < 1) return 'boa parte do que';
  if (v < 1.35) return 'um pouco mais do que'; if (v < 1.7) return 'uma vez e meia o que';
  return resto > 0.65 ? `quase ${VEZES[n + 1]} que` : resto < 0.05 ? `${VEZES[n]} que` : `mais ${n === 2 ? 'que' : 'de'} ${VEZES[n]} que`;
}
/** A frase viva: o que está acontecendo nesta hora, sem unidade. */
export function frase(h, op = PADRAO, e = estado(h, op)) {
  const g = e.geracao, c = e.consumo, sol = geracao(h, op.tempo) > 0.05, bateria = op.sistema === 'bateria', daBateria = bateria && e.bateria < -0.02;
  if (op.queda) {
    if (!bateria) return sol ? 'Faltou luz na rua. Tem sol no telhado, mas a casa está apagada.' : 'Faltou luz na rua e a casa apagou junto.';
    if (!e.ligada) return 'Faltou luz na rua e a bateria já estava vazia. A casa apaga e espera o sol recarregar a bateria.';
    return `Faltou luz na rua. Geladeira, luz, internet e ventilador seguem com ${daBateria ? (g > 0.05 ? 'o sol e a bateria' : 'a bateria') : 'o sol'}.`;
  }
  if (g > 0.05) {
    const conta = `O telhado gera ${compara(g, c)} a casa usa.`;
    if (Math.abs(g - c) < 0.05) return conta;
    if (g < c) return `${conta} ${daBateria ? 'A bateria completa.' : 'A rua completa.'}`;
    if (!bateria) return `${conta} A sobra vai para a rua e vira crédito.`;
    return e.rede > e.bateria ? `${conta} A bateria encheu, e a sobra vai para a rua.` : `${conta} A sobra enche a bateria, que está em ${pct(e.carga)}.`;
  }
  if (daBateria) return `Sem sol, a casa usa o que guardou de dia. ${e.carga < 0.025 ? 'A bateria está no fim.' : `A bateria ainda tem ${pct(e.carga)}.`}`;
  if (bateria) return 'A bateria acabou. A rua entrega a energia até o sol voltar.';
  return op.tempo === 'sol' ? 'Sem sol, a casa puxa energia da rua e abate com o crédito que juntou de dia.' : 'Sem sol, a casa puxa energia da rua. O dia nublado deixou pouco crédito para abater.';
}
/** A segunda linha, discreta, com os números. */
export const medida = (h, op = PADRAO, e = estado(h, op)) => `Nesta hora: telhado ${kw(e.geracao)} kW, casa ${kw(e.consumo)} kW.`;
/** O que mudou com as chaves. */
export function explicacao(op = PADRAO) {
  const p = pontos(op), b = op.sistema === 'bateria';
  if (op.queda) return b
    ? ['Com bateria, fica ligado o que você escolheu.', 'A casa se separa da rua e segue com sol e bateria, só no circuito de reserva. Ar-condicionado, chuveiro elétrico e outros aparelhos pesados costumam ficar de fora. O gráfico mostra o que aconteceria se faltasse luz em cada hora. Quando a bateria já está vazia, a casa apaga. Dá para reservar uma parte da carga para isso no projeto.']
    : ['Sem bateria, a casa apaga mesmo com sol.', 'O sistema se desliga de propósito. Se continuasse mandando energia para a rua, o fio em que o eletricista está mexendo daria choque. Quem quer luz nessa hora precisa de bateria e de um circuito de reserva.'];
  if (op.tempo === 'nublado') return b
    ? ['Dia nublado gera menos, mas gera.', `Na casa de exemplo, cerca de um terço de um dia de sol. A bateria não chega a encher e acaba perto das ${perto(p.vazia)}. Daí em diante, a rua completa.`]
    : ['Dia nublado gera menos, mas gera.', 'Na casa de exemplo, cerca de um terço de um dia de sol. A casa usa quase tudo na hora e sobra pouco para virar crédito. O resto vem da rua, e crédito de outros dias também abate.'];
  return b
    ? ['Com bateria, a sobra fica em casa.', `Ela carrega a bateria até perto das ${perto(p.cheia)}. À noite, a casa gasta essa mesma energia e só volta a puxar da rua lá pelas ${perto(p.vazia)}. O que sobra depois de encher vai para a rua e vira crédito.`]
    : ['Sem bateria, a sobra vira crédito.', 'É o jeito mais comum no Brasil. A sobra do dia vai para a rua e vira crédito em kWh, que vale 60 meses. À noite a casa puxa da rua, e o crédito abate. Nada fica guardado em casa.'];
}
export const resumoGrafico = (op = PADRAO) => `Gráfico de 24 horas da casa de exemplo, das 5h às 5h, ${op.sistema === 'bateria' ? 'com' : 'sem'} bateria, em dia ${op.tempo === 'sol' ? 'de sol' : 'nublado'}${op.queda ? ', se faltar luz na rua' : ''}. ${explicacao(op).join(' ')}`;
/** Linhas da tabela: hora, telhado, casa, bateria, rua. */
export const tabela = (op = PADRAO) => [6, 8, 10, 12, 14, 17, 19, 20, 22, 24, 27].map((h) => {
  const e = estado(h, op), r = kw(Math.abs(e.rede));
  return [rotulo(h), kw(e.geracao), kw(e.consumo), op.sistema === 'bateria' ? `${Math.round(e.carga * 100)}%` : 'não tem', r === '0' ? '0' : e.rede > 0 ? `manda ${r}` : `puxa ${r}`];
});
export const linhasTabela = (op) => tabela(op).map(([h, ...v]) => `<tr><th scope="row">${h}</th>${v.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('');

/* ---------- soma do dia: duas faixas na mesma escala ---------- */
const ESCALA = 100 / Math.round(totais('bateria', 'sol').gerado); // 22 kWh ocupam a largura toda, em qualquer opção
/** Arredonda as partes sem deixar a soma diferente do total. */
export function inteiros(partes) {
  const alvo = Math.round(partes.reduce((a, b) => a + b, 0)), r = partes.map(Math.floor); let falta = alvo - r.reduce((a, b) => a + b, 0);
  partes.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (falta-- > 0) r[i]++; });
  return r;
}
export function soma(op = PADRAO) {
  const t = totais(op.sistema, op.tempo), guardado = t.gerado - t.direto - t.injetado;
  const gera = inteiros([t.direto, guardado < 0.05 ? 0 : guardado, t.injetado]), usa = inteiros([t.direto, t.daBateria, t.comprado]);
  const nota = op.sistema === 'bateria' ? `Guardar e devolver tem uma perda pequena: entram ${kw(guardado)} kWh na bateria e voltam ${kw(t.daBateria)}. As faixas mostram números redondos.`
    : `Os ${gera[2]} kWh que foram para a rua viram crédito e abatem ${gera[2] >= usa[2] ? `os ${usa[2]}` : `parte dos ${usa[2]}`} que voltam dela.`;
  return { gera, usa, nota: op.queda ? `${nota} A soma é de um dia sem falta de luz.` : nota };
}
const MAT = ['sol', 'bat', 'rua'], GERA = ['usa na hora', 'guarda', 'manda para a rua'], USA = ['do sol, na hora', 'da bateria', 'da rua'], CURTA_G = ['na hora', 'guarda', 'à rua'], CURTA_U = ['do sol', 'da bateria', 'da rua'];
/** Faixa em SVG com x em %, textura em px. v pode ser fracionado durante a transição; os números são os do fim. */
export function faixa(v, fim, qual, estreito) {
  let x = 0, d = ''; const nomes = estreito ? (qual ? CURTA_U : CURTA_G) : (qual ? USA : GERA), larg = estreito ? 335 : 1296, corpo = estreito ? 7.1 : 8.4;
  const ultimo = fim.reduce((a, q, i) => (q > 0 ? i : a), 0);
  v.forEach((q, i) => {
    if (q < 0.02) return; const w = q * ESCALA, p = (w / 100) * larg, nome = nomes[i], cabe = nome.length * corpo + 22 < p;
    d += `<rect class="mat-${MAT[i]}" x="${w ? x.toFixed(3) : 0}%" y="0" width="${w.toFixed(3)}%" height="100%"/>${MAT[i] === 'sol' ? '' : `<rect class="tex-${MAT[i]}" x="${x.toFixed(3)}%" y="0" width="${w.toFixed(3)}%" height="100%"/>`}`;
    if (p > 20 && fim[i]) d += `<text class="n rot-${MAT[i] === 'rua' ? 'campo' : MAT[i]}" x="${x.toFixed(3)}%" dx="${p < 40 ? 7 : 11}" y="${cabe ? 34 : 44}">${fim[i]}</text>`;
    if (cabe) d += `<text class="p rot-${MAT[i] === 'rua' ? 'campo' : MAT[i]}" x="${x.toFixed(3)}%" dx="11" y="56">${nome}</text>`;
    else if (i === ultimo && x + w < 88) d += `<text class="p rot-pagina" x="${(x + w).toFixed(3)}%" dx="10" y="41">${nome}</text>`;
    x += w;
  });
  return `${d}<line class="fecho" x1="0" x2="${x.toFixed(3)}%" y1="${qual ? '100%' : 0}" y2="${qual ? '100%' : 0}"/>`;
}
/** As fitas entre as duas faixas: a mesma energia, em outra hora. */
export function fitas(g, u) {
  let a = 0, b = 0; const o = {};
  MAT.forEach((m, i) => { const w = g[i], z = Math.min(g[i], u[i]), k = ESCALA; o[m] = w > 0.02 && z > 0.02 ? `M${n1(a * k * 10)} 0H${n1((a + w) * k * 10)}L${n1((b + z) * k * 10)} 100H${n1(b * k * 10)}Z` : ''; a += w; b += u[i]; });
  return o;
}

/** Perto das 10h e das 16h30 a cor do sol passa pela cor da página. Ali, o sol usado na hora vai pela cor da luz (0 a 1). */
export const claro = (h) => Math.max(0, Math.min(1, (h - 9.25) * 4, 12 - h), Math.min(1, (h - 15) * 1.5, (16.98 - h) * 6));

/* ---------- ligação com o relógio ---------- */
export function montar(raiz = document.querySelector('#um-dia')) {
  if (!raiz) return;
  const q = (s) => raiz.querySelector(s), todos = (s) => [...raiz.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)'), estreita = matchMedia('(max-width: 47.99rem)');
  const quadro = q('.quadro'), puxador = q('.puxador'), elFrase = q('.frase'), caminhos = Object.fromEntries(todos('[data-forma]').map((p) => [p.dataset.forma, p]));
  const marca = { fio: todos('.agora-fio'), sol: q('.agora-sol'), janela: q('.agora-janela'), fluxo: q('.fluxo') };
  let altura = 0, raioSol = 12;
  const mede = () => { altura = quadro.clientHeight; raioSol = parseFloat(getComputedStyle(marca.sol).r) || 12; };
  mede();
  let op = null, atual = null, somaAtual = null, anima = 0, ultima = {};

  const escreve = (el, t) => { if (el && el.textContent !== t) el.textContent = t; };
  function pinta(s, sm, fim) {
    for (const [n, d] of Object.entries(formas(s))) caminhos[n]?.setAttribute('d', d);
    const f = fitas(sm.gera, sm.usa); for (const m of MAT) caminhos[`fita-${m}`]?.setAttribute('d', f[m]);
    for (const e of [0, 1]) { q(`.faixa-gera.${e ? 'estreito' : 'largo'}`).innerHTML = faixa(sm.gera, fim.gera, 0, e); q(`.faixa-usa.${e ? 'estreito' : 'largo'}`).innerHTML = faixa(sm.usa, fim.usa, 1, e); }
    atual = s; somaAtual = sm;
  }
  let lista = [], letras = [], larg = 1, medidas = {};
  const camada = () => (estreita.matches ? 'estreito' : 'largo');
  /** Mede os rótulos da tela atual: de novo quando a largura muda ou a fonte chega. */
  function medeRotulos() {
    larg = quadro.clientWidth || 1; lista = rotulos(op, estreita.matches); letras = todos(`.textos.${camada()} text`); medidas = {};
    for (const t of letras) medidas[t.dataset.r] = t.getBBox().width;
  }
  function arrumaRotulos(h) {
    const postos = arruma(lista, h, larg, (r, n, i) => medidas[`${n}.${i}`] || 0);
    for (const t of letras) { const [n, i] = t.dataset.r.split('.'), p = postos[n], vale = p && p.i === +i; t.classList.toggle('fora', !vale || !!p.some); t.style.transform = vale && p.dx ? `translateX(${n1((p.dx / 24) * larg)}px)` : 'none'; }
    q(`.fios.${camada()}`).setAttribute('d', fios(postos));
  }
  function poeRotulos() {
    for (const e of [0, 1]) q(`.textos.${e ? 'estreito' : 'largo'}`).innerHTML = todosTextos(rotulos(op, !!e));
    medeRotulos(); if (ultima.energia) arrumaRotulos(ultima.hora);
  }
  function troca(nova, primeira) {
    const de = atual, deSoma = somaAtual, para = series(nova), fim = soma(nova), t = totais(nova.sistema, nova.tempo);
    op = nova; cancelAnimationFrame(anima);
    raiz.dataset.queda = nova.queda; raiz.dataset.tempo = nova.tempo;
    for (const i of todos('input[type=radio]')) i.checked = nova[i.name === 'sistema-dia' ? 'sistema' : 'tempo'] === i.value;
    escreve(q('.queda'), nova.queda ? 'A luz voltou' : 'Faltou luz na rua');
    const [tit, txt] = explicacao(nova); escreve(q('.explica h3'), tit); escreve(q('.explica p'), txt); escreve(q('.nota'), fim.nota);
    escreve(q('.total-gera'), `${Math.round(t.gerado)} kWh`); escreve(q('.total-usa'), `${Math.round(t.consumido)} kWh`);
    q('tbody').innerHTML = linhasTabela(nova); escreve(q('#um-dia-resumo'), resumoGrafico(nova));
    if (primeira || calmo.matches || !de) { pinta(para, fim, fim); poeRotulos(); quadro.classList.remove('trocando'); return; }
    quadro.classList.add('trocando'); const t0 = performance.now();
    const passo = (agora) => {
      const p = Math.min(1, Math.max(0, (agora - t0) / 950)), f = p * p * (3 - 2 * p), m = (a, b) => a.map((v, i) => v + (b[i] - v) * f);
      pinta(p < 1 ? misturaSeries(de, para, f) : para, p < 1 ? { gera: m(deSoma.gera, fim.gera), usa: m(deSoma.usa, fim.usa) } : fim, fim); marcador(ultima.hora, ultima.energia);
      if (p < 1) anima = requestAnimationFrame(passo); else { poeRotulos(); quadro.classList.remove('trocando'); }
    };
    anima = requestAnimationFrame(passo);
  }
  function marcador(h, e) {
    const x = px(h), i = (h - MIN) * 12, a = Math.floor(i), le = (v) => v[a] + ((v[a + 1] ?? v[a]) - v[a]) * (i - a), s = atual;
    for (const f of marca.fio) { f.setAttribute('x1', x); f.setAttribute('x2', x); }
    const fora = h < CASA.nascer ? CASA.nascer - h : Math.max(0, h > 28 ? 24 + CASA.nascer - h : h - CASA.por);
    const ySol = Math.min(900, Y(le(s.sol)) + fora * 110);
    marca.sol.setAttribute('cx', x); marca.sol.setAttribute('cy', py(ySol));
    // onde as duas curvas se cruzam, a janela sai para o lado do sol; a altura dela continua a da hora certa
    const yCasa = Y(Math.max(0.02, le(s.c))), vao = raioSol + 20, dy = ((yCasa - ySol) / 1000) * altura, dx = Math.sqrt(Math.max(0, vao * vao - dy * dy));
    marca.janela.setAttribute('x', x); marca.janela.setAttribute('y', py(yCasa)); marca.janela.setAttribute('transform', `translate(${n1(dx - 8)} -8)`);
    raiz.style.setProperty('--claro', `${Math.round(100 * claro(h))}%`);
    if (!quadro.classList.contains('trocando')) arrumaRotulos(h);
    raiz.dataset.casa = e.ligada ? 'acesa' : 'apagada';
    // por onde a energia anda agora
    const topo = le(s.direto) + le(s.bat); let y1 = 0, y2 = 0, dir = '';
    if (e.bateria > 0.02) [y1, y2, dir] = [Y(topo), SOLO + le(s.soc) * KWH, 'vai'];
    else if (e.bateria < -0.02) [y1, y2, dir] = [SOLO + le(s.soc) * KWH, Y(topo), 'vai'];
    else if (e.rede > 0.05) [y1, y2, dir] = [Y(topo), Y(topo + le(s.rua)) - 60, 'vai'];
    else if (e.rede < -0.05) [y1, y2, dir] = [Y(topo + le(s.rua)) - 170, Y(0), 'vai'];
    marca.fluxo.classList.toggle('parado', !dir);
    for (const [k, v] of [['x1', x], ['x2', x], ['y1', py(y1)], ['y2', py(y2)]]) marca.fluxo.setAttribute(k, v);
    puxador.style.setProperty('--x', x); escreve(puxador.firstElementChild, rotulo(h));
  }

  new ResizeObserver(() => { mede(); if (ultima.energia) { medeRotulos(); marcador(ultima.hora, ultima.energia); } }).observe(quadro);
  aoMudar((s) => {
    ultima = s; if (!op || chave(op) !== chave(s.opcoes)) troca(s.opcoes, !op);
    marcador(s.hora, s.energia); escreve(elFrase, frase(s.hora, s.opcoes, s.energia)); escreve(q('.medida'), medida(s.hora, s.opcoes, s.energia));
    puxador.setAttribute('aria-valuenow', s.hora.toFixed(2)); if (!s.movendo) puxador.setAttribute('aria-valuetext', `${rotulo(s.hora)}. ${frase(s.hora, s.opcoes, s.energia)}`);
  });

  document.fonts?.ready.then(() => { medeRotulos(); arrumaRotulos(ultima.hora); });

  /* arrastar: no toque, só depois que o dedo anda de lado; na vertical, a página rola */
  const horaDe = (x) => { const r = quadro.getBoundingClientRect(); return MIN + Math.min(1, Math.max(0, (x - r.left) / r.width)) * 24; };
  let dedo = null;
  quadro.addEventListener('pointerdown', (e) => {
    if (e.button || !e.isPrimary) return; dedo = { id: e.pointerId, x: e.clientX, y: e.clientY, puxa: e.pointerType === 'mouse' };
    if (dedo.puxa) { e.preventDefault(); puxador.classList.add('pelo-mouse'); puxador.focus({ preventScroll: true }); quadro.setPointerCapture(e.pointerId); mudar(horaDe(e.clientX), true); quadro.classList.add('puxando'); }
  });
  quadro.addEventListener('pointermove', (e) => {
    if (!dedo || e.pointerId !== dedo.id) return;
    if (!dedo.puxa) { const dx = Math.abs(e.clientX - dedo.x), dy = Math.abs(e.clientY - dedo.y); if (dx < 6 || dx < dy) return; dedo.puxa = true; quadro.setPointerCapture(e.pointerId); quadro.classList.add('puxando'); }
    mudar(horaDe(e.clientX), true);
  });
  const solta = (e, toque) => {
    if (!dedo || e.pointerId !== dedo.id) return; const d = dedo; dedo = null; quadro.classList.remove('puxando');
    if (d.puxa) mudar(ultima.hora); else if (toque) irPara(horaDe(e.clientX), 700);
  };
  quadro.addEventListener('pointerup', (e) => solta(e, true)); quadro.addEventListener('pointercancel', (e) => solta(e, false));
  puxador.addEventListener('blur', () => puxador.classList.remove('pelo-mouse'));
  puxador.addEventListener('keydown', (e) => {
    puxador.classList.remove('pelo-mouse');
    const d = { ArrowRight: 0.25, ArrowUp: 0.25, ArrowLeft: -0.25, ArrowDown: -0.25, PageUp: 1, PageDown: -1 }[e.key];
    const alvo = d ? ultima.hora + d : e.key === 'Home' ? MIN : e.key === 'End' ? MAX : null;
    if (alvo === null) return; e.preventDefault(); mudar(alvo);
  });
  for (const i of todos('input[type=radio]')) i.addEventListener('change', () => i.checked && opcao({ [i.name === 'sistema-dia' ? 'sistema' : 'tempo']: i.value }));
  q('.queda').addEventListener('click', () => opcao({ queda: !op.queda }));
  new IntersectionObserver((l) => quadro.classList.toggle('visivel', l.at(-1).isIntersecting)).observe(quadro);
}
