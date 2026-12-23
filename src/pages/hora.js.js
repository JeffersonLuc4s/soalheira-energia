// Gera /hora.js no build, com os valores de paleta.js: a página já nasce na cor da hora do visitante, sem piscar.
// qa/pagina.py confere que o resultado é igual ao de dia.js. O mapa de nomes sai das próprias funções.
import { QUADROS, CRUZAMENTOS, cores, css } from '../lib/paleta.js';
import { MIN, periodo } from '../lib/dia.js';
import { TITULOS, tituloPadrao } from '../scripts/frase.js';

const nomes = Object.keys(cores(12)).filter((n) => n !== 'escuro').map(css);
// início de cada período e de cada título, lidos de dia.js e frase.js de minuto em minuto
const trocas = [];
for (let m = MIN * 60; m <= (MIN + 24) * 60; m++) { const p = periodo(m / 60), t = tituloPadrao(m / 60); if (trocas.at(-1)?.[1] !== p || trocas.at(-1)[4] !== t) trocas.push([m / 60, p, TITULOS[t].l, TITULOS[t].linhas.length, t]); }

const codigo = `(function(){var Q=${JSON.stringify(QUADROS)},N=${JSON.stringify(nomes)},X=${JSON.stringify(CRUZAMENTOS)},T=${JSON.stringify(trocas)},
r=document.documentElement,d=new Date(),h=d.getHours()+d.getMinutes()/60,i,j,k;if(h<${MIN})h+=24;
for(i=0;i<X.length;i++)if(h>X[i][0]&&h<X[i][1]){h=h-X[i][0]<X[i][1]-h?X[i][0]:X[i][1];break}
for(i=1;i<Q.length-1&&Q[i][0]<h;)i++;var a=Q[i-1],b=Q[i],f=Math.min(1,Math.max(0,(h-a[0])/(b[0]-a[0])));
for(j=0;j<N.length;j++){var c='#';for(k=1;k<7;k+=2){var p=parseInt(a[j+1].substr(k,2),16),q=parseInt(b[j+1].substr(k,2),16);c+=('0'+Math.round(p+(q-p)*f).toString(16)).slice(-2)}r.style.setProperty(N[j],c)}
for(i=T.length-1;i>0&&T[i][0]>h;)i--;r.dataset.periodo=T[i][1];r.dataset.tom=T[i][1]==='noite'?'escuro':'claro';r.style.colorScheme=T[i][1]==='noite'?'dark':'light';r.style.setProperty('--l',T[i][2]);r.style.setProperty('--n',T[i][3]);r.dataset.vez=T[i][4];r.classList.add('js')})();
`;
export const GET = () => new Response(codigo, { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } });
