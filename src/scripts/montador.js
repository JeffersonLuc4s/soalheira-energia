// Monta a mensagem com botões de escolha. Não guarda nem envia nada.
const $ = (id) => document.getElementById(id);
const form = $('form-mensagem'), corpo = $('corpo-montador'), painel = $('painel-empresa');
const nomes = ['motivo', 'onde', 'valor'];
const pede = { motivo: 'o que você quer', onde: 'onde é', valor: 'quanto vem na conta' };
const partes = Object.fromEntries(nomes.map((n) => [n, $('balao').querySelector(`[data-parte="${n}"]`)]));
const vazio = Object.fromEntries(nomes.map((n) => [n, partes[n].textContent]));
const marcado = (n) => form.querySelector(`input[name="${n}"]:checked`);

function monta() {
  for (const n of nomes) {
    const m = marcado(n), t = m ? m.dataset.frase : vazio[n];
    if (partes[n].textContent !== t) partes[n].textContent = t;
    partes[n].classList.toggle('cheia', !!m);
  }
  avisaFalta();
}
// o aviso fica no primeiro grupo que falta e encolhe a cada escolha
let tentou = false;
function avisaFalta() {
  const faltam = nomes.filter((n) => !marcado(n)), l = faltam.map((n) => pede[n]);
  const texto = tentou && l.length ? `Falta dizer ${l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l.at(-1) : l[0]}.` : '';
  for (const n of nomes) {
    const p = form.querySelector(`[data-falta="${n}"]`), t = n === faltam[0] ? texto : '';
    if (p.textContent !== t) p.textContent = t;
  }
  return faltam;
}
function abre(sim) { painel.hidden = !sim; corpo.classList.toggle('enviado', sim); }
const RESPOSTA = {
  conta: 'Na visita a gente olha o telhado e vê quanto da conta dá para abater.',
  bateria: 'Na visita a gente vê o que você usa à noite, para saber o tamanho da bateria.',
  escuro: 'Já pensa no que precisa ficar ligado quando falta luz. Isso define a bateria.',
  entender: 'A visita serve para isso. Pode juntar as perguntas.',
};
const resposta = () => `Oi! ${RESPOSTA[marcado('motivo').value]} Me manda o bairro${marcado('onde').value === 'sitio' ? ' ou a localidade' : ''} e uma foto da última conta?`;

// trocar uma opção com a conversa aberta volta para a mensagem: a conversa nunca fica velha
form.addEventListener('change', () => { abre(false); monta(); });
addEventListener('pageshow', () => { abre(false); monta(); });
form.addEventListener('submit', (e) => e.preventDefault());

$('ver').addEventListener('click', () => {
  tentou = true;
  const faltam = avisaFalta();
  if (faltam.length) { form.querySelector(`input[name="${faltam[0]}"]`).focus(); return; }
  tentou = false;
  $('texto-recebido').textContent = $('balao').textContent;
  $('texto-resposta').textContent = resposta();
  abre(true);
  painel.focus({ preventScroll: true });
  painel.scrollIntoView({ block: 'nearest' });
});
$('voltar').addEventListener('click', () => { abre(false); form.querySelector('input:checked').focus(); });
monta();

// se a mensagem ocupar mais de um terço da janela (letra muito grande, tela muito baixa), ela não fica presa
const mede = () => corpo.classList.toggle('solta', $('previa').offsetHeight > innerHeight * 0.34);
new ResizeObserver(mede).observe($('previa'));
addEventListener('resize', mede);
