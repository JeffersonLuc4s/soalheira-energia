// O que o título e a frase da abertura dizem, a partir do estado da energia. Sem DOM, para dar para testar.
import { periodo } from '../lib/dia.js';
import { estado, geracao } from '../lib/energia.js';

// linhas do título; l = largura da linha mais longa em em (medida na fonte), para o corpo encher o quadro
export const TITULOS = {
  manha: { linhas: ['O telhado', 'acorda', 'primeiro.'], l: 3.2 },
  meiodia: { linhas: ['Meio-dia.', 'Sobra sol.'], l: 3.3 },
  tarde: { linhas: ['Bateria cheia.', 'O sol já', 'pode ir.'], l: 4.6 },
  noite: { linhas: ['O sol foi embora.', 'A casa nem', 'percebeu.'], l: 5.5 },
  // quando a pessoa mexe nas opções, o título não pode mentir
  // os outros são uma frase só, para a virada curta não virar cacoete
  solAlto: { linhas: ['Tem mais sol', 'do que a casa', 'consegue usar.'], l: 4.9 },
  nuvem: { linhas: ['Com nuvem', 'o telhado gera', 'menos, mas gera.'], l: 5.75 },
  tardeBateria: { linhas: ['A bateria cobre', 'o que a nuvem', 'tirou.'], l: 5.1 },
  tardeNublada: { linhas: ['Faltou sol', 'e a rua', 'completa.'], l: 3.6 },
  tardeRede: { linhas: ['O que sobrou', 'hoje virou', 'crédito.'], l: 4.4 },
  noiteRede: { linhas: ['De noite,', 'a luz vem', 'da rua.'], l: 3.2 },
  queda: { linhas: ['Faltou luz só', 'da porta', 'para fora.'], l: 4.3 },
  apagou: { linhas: ['Faltou luz', 'na rua e a casa', 'apagou junto.'], l: 5.1 },
  fraco: { linhas: ['A bateria acabou', 'e o sol ainda', 'está fraco.'], l: 5.7 },
  acabou: { linhas: ['A bateria acabou', 'e o sol ainda', 'não voltou.'], l: 5.7 },
};

/* Limiares do site inteiro, em kW: o telhado gera acima de GERA; a bateria e a rua agem acima de AGE; dentro de QUASE, geração e consumo empatam. */
const GERA = 0.05, AGE = 0.02, QUASE = 0.05;

export function titulo({ hora, periodo, opcoes: { sistema, tempo, queda }, energia: e }) {
  if (queda) return e.ligada ? 'queda' : sistema === 'rede' ? 'apagou' : geracao(hora, tempo) > 0 ? 'fraco' : 'acabou';
  const nublado = tempo === 'nublado', rede = sistema === 'rede';
  if (periodo === 'meiodia') return nublado ? 'nuvem' : hora < 11.5 || hora > 13 ? 'solAlto' : 'meiodia';
  if (periodo === 'tarde' && nublado) return e.bateria < -AGE ? 'tardeBateria' : e.rede < -AGE ? 'tardeNublada' : 'nuvem';
  if (rede && (periodo === 'tarde' || periodo === 'noite')) return `${periodo}Rede`;
  return periodo;
}

export function frase({ hora, opcoes: { sistema, tempo, queda }, energia: e }) {
  const gera = geracao(hora, tempo), sol = gera > GERA, rede = sistema === 'rede', nublado = tempo === 'nublado';
  if (queda && rede) return sol
    ? 'Tem sol, mas sem bateria o sistema desliga por segurança, para proteger quem conserta o fio.'
    : 'Sem sol e sem bateria, não sobrou de onde tirar energia.';
  if (queda && !e.ligada && gera > 0) return 'O telhado já recarrega a bateria, mas ainda não dá para ligar a casa.';
  if (queda && !e.ligada) return 'Quando o sol nascer, o telhado recarrega a bateria e a casa volta a ligar. A espera depende do equipamento.';
  if (queda) return `${sol && e.bateria > -AGE ? 'O sol segura' : sol ? 'O sol e a bateria seguram' : 'A bateria segura'} o que foi escolhido no projeto: geladeira, luz, internet e ventilador.`;
  if (!sol) {
    if (rede) return nublado ? 'Sem sol, a casa puxa energia da rua. O crédito de hoje abate só uma parte.' : 'Sem sol, a casa puxa energia da rua. O crédito do dia abate esse consumo na conta.';
    return e.bateria < -AGE ? 'O telhado parou. Agora a casa usa o que a bateria guardou durante o dia.' : 'A bateria acabou. A rua segura a casa até o sol voltar.';
  }
  if (Math.abs(e.geracao - e.consumo) < QUASE) return 'O telhado gera quase o mesmo que a casa usa.';
  if (e.geracao > e.consumo) {
    if (!rede && e.bateria <= AGE) return 'A bateria encheu. O que sobra agora vai para a rua e vira crédito na conta.';
    const inicio = !nublado && hora < 9 ? 'O sol mal subiu e o telhado já cobre a casa.' : nublado ? 'Mesmo com nuvem, o telhado gera mais do que a casa usa.' : 'Agora o telhado gera mais do que a casa usa.';
    if (rede) return `${inicio} A sobra vai para a rua e vira crédito.`;
    if (!nublado && hora < 9) return `${inicio} O resto começa a encher a bateria.`;
    return e.rede > AGE ? `${inicio} A sobra enche a bateria e ainda vai para a rua.` : `${inicio} A sobra vai para a bateria.`;
  }
  if (e.bateria < -AGE) return `${nublado ? 'Com pouco sol, o telhado não cobre tudo.' : 'O sol já não cobre tudo.'} A bateria entra e completa.`;
  return hora < 9 ? 'O dia está clareando. O telhado já ajuda, e a rua completa o que falta.' : 'O telhado cobre uma parte do que a casa usa. O resto vem da rua.';
}

/** Título de uma casa com bateria, em dia de sol: é o que o HTML e o hora.js mostram antes do script. */
export const OPCOES = { sistema: 'bateria', tempo: 'sol', queda: false };
export const tituloPadrao = (hora) => titulo({ hora, periodo: periodo(hora), opcoes: OPCOES, energia: estado(hora, OPCOES) });
