// Kit: o desenho e as quatro frases seguem a mesma hora do sol. Sem JS, ficam as do meio-dia.
import { aoMudar } from '../lib/dia.js';
import { geracao } from '../lib/energia.js';
const P = 0.05; // kW: abaixo disso é como se fosse zero, igual à frase da abertura
export function frases(e, sistema, queda = false, temSol = false) {
  const sol = e.geracao > P, bat = sistema === 'rede' ? 'fora' : e.bateria > P ? 'enche' : e.bateria < -P ? 'solta' : 'parada';
  const rede = e.rede > P ? 'manda' : e.rede < -P ? 'puxa' : 'parada';
  const empate = sol && Math.abs(e.geracao - e.consumo) < P;
  const caiu = queda && sistema === 'rede';
  return {
    sol, bat, rede, inv: sol || bat === 'solta' ? 'sim' : 'nao', casa: e.ligada === false ? 'nao' : 'sim', carga: String(Math.round((e.carga || 0) * 5)),
    painel: caiu && temSol ? 'A rua apagou e ele parou junto.' : sol ? 'Agora está gerando.' : 'Agora está parado, esperando o dia.',
    inversor: caiu ? 'A rua apagou. Ele desligou por segurança.' : sol && bat === 'solta' ? 'Agora está juntando o telhado com a bateria.' : sol ? 'Agora está passando a energia do telhado para a casa.' : bat === 'solta' ? 'Agora está puxando da bateria para a casa.' : 'Agora está em espera.',
    bateria: { fora: 'Você escolheu ver a casa sem ela.', enche: 'Agora está enchendo.', solta: sol ? 'Agora está ajudando o sol, que já é pouco.' : 'Agora está segurando a casa.', parada: e.carga > 0.9 ? 'Agora está cheia.' : e.carga < 0.1 ? (queda ? 'Agora está vazia.' : 'Agora está vazia. A rua completa.') : 'Agora está guardando o que tem.' }[bat],
    medidor: queda ? 'A rua apagou. Não há o que contar.' : empate ? 'O telhado gera quase o mesmo que a casa usa.' : { manda: 'Agora conta o que vai para a rua.', puxa: 'Agora conta o que vem da rua.', parada: 'Agora está parado: nada entra, nada sai.' }[rede],
  };
}
export function ligar() {
  const s = document.querySelector('[data-kit]'); if (!s) return;
  // o fluxo só anda com a seção na tela
  const vista = new IntersectionObserver((l) => l.forEach((i) => i.target.toggleAttribute('data-vista', i.isIntersecting)));
  document.querySelectorAll('#kit, #instalacao').forEach((e) => vista.observe(e));
  const alvos = [...s.querySelectorAll('[data-agora]')]; let antes = '';
  aoMudar(({ hora, energia, opcoes }) => {
    const f = frases(energia, opcoes.sistema, opcoes.queda, geracao(hora, opcoes.tempo) > P), chave = JSON.stringify(f); if (chave === antes) return; antes = chave;
    Object.assign(s.dataset, { sol: f.sol ? 'sim' : 'nao', bat: f.bat, rede: f.rede, carga: f.carga, casa: f.casa, inv: f.inv });
    for (const a of alvos) if (a.textContent !== f[a.dataset.agora]) a.textContent = f[a.dataset.agora];
  });
}
