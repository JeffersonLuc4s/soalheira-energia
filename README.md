# Soalheira Energia

Site de demonstração feito pela [BlueFox IA](https://www.instagram.com/bluefoxia/). A página inteira muda com a hora do dia: arraste o sol e veja a energia sair do telhado e ir para a casa, a bateria e a rua.

Feito com Astro, Tailwind CSS e three.js.

A empresa é fictícia, e o site avisa isso no topo e no rodapé.

## Experimente
1. Abra à noite (toque em "Noite") e toque em **"E se faltar luz?"**: a rua apaga e a casa continua com a bateria.
2. Toque em "A luz voltou" e arraste o sol até o meio-dia.
3. Desça até "Um dia na casa" e troque "Com bateria" por "Sem bateria".

## Ver no seu computador
```
npm install
npm run dev
```

## Colocar no ar (Cloudflare Pages)
Conecte este repositório em um projeto do Pages, com o comando `npm run build` e a pasta de saída `dist`. Ou rode `npm run build` e envie a pasta `dist` à mão. O arquivo `dist/_headers` liga as proteções de segurança: não apague.

## Para usar com uma empresa real
- Troque nome, marca, textos e a área atendida.
- Tire a faixa de demonstração e o `noindex` do `<head>`, senão o Google não mostra o site.
- Ponha o endereço completo na `og:image` (por exemplo, `https://empresa.com.br/og.png`), para a prévia aparecer no WhatsApp.
- Ligue o botão de enviar ao WhatsApp da empresa.
- Preencha responsável técnico com CREA ou CFT, CNPJ e endereço.
- Peça ao engenheiro da empresa para revisar os textos, principalmente maresia, bateria e conta de luz. As fontes estão em `docs/FONTES.md`.
- As regras mudam por ano: o percentual do Fio B é 60% em 2026, 75% em 2027 e 90% em 2028.

## Onde mexer
| O quê | Arquivo |
|---|---|
| Cores de cada hora | `src/lib/paleta.js` |
| Números da casa de exemplo | `src/lib/energia.js` |
| Títulos e frases da abertura | `src/scripts/frase.js` |
| Casa em 3D | `src/scripts/cena/` |

Depois de mudar cor ou casa: `python3 qa/gerar-cena.py` e `npm run build`. Testes: `node qa/energia.test.mjs`, `node qa/contraste.mjs`, `python3 qa/pagina.py 5600`.
