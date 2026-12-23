// A cena em uma frase, para quem não vê o desenho. Muda o nome da imagem, sem anunciar nada.
import { rotulo } from '../../lib/dia.js';
export function frase({ hora, energia: n, opcoes: o, cores }) {
  const quando = `Casa cearense em corte, com painéis no telhado. ${rotulo(hora)}${o.tempo === 'nublado' ? ', céu nublado' : ''}: `, bat = o.sistema === 'bateria';
  if (o.queda) return quando + (bat ? (n.ligada ? `faltou luz na rua e os vizinhos apagaram, mas a casa segue com luz, geladeira e ventilador${n.bateria < 0 ? ' pela bateria' : ''}.` : 'faltou luz na rua e a bateria acabou; a casa está apagada.') : 'faltou luz na rua. Sem bateria, o sistema desliga por segurança e a casa apaga junto com os vizinhos.');
  const partes = [], carga = `${Math.round(n.carga * 100)}%`, g = n.geracao > .05;
  if (g) partes.push(n.geracao >= n.consumo ? 'o telhado alimenta a casa' : 'o telhado ajuda a alimentar a casa');
  if (n.bateria > .05) partes.push(`carrega a bateria (${carga})`);
  if (n.bateria < -.05) partes.push(g ? `a bateria (${carga}) ajuda` : `a casa usa a energia da bateria (${carga})`);
  if (n.rede > .05) partes.push('manda a sobra para a rua'); if (n.rede < -.05) partes.push(partes.length ? 'a rua completa' : 'a casa usa a energia da rua');
  const t = partes.length > 1 ? partes.slice(0, -1).join(', ') + ' e ' + partes.at(-1) : partes[0] || 'a casa quase não usa energia';
  return quando + t + (cores.escuro ? ', com as janelas acesas.' : '.');
}
