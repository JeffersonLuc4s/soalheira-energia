# Plano visual da página

**Uma ousadia só:** a hora. A página toma a cor do sol e a barra do pé é o horizonte que a pessoa segura.

- **Cor.** Página e campos vêm de `paleta.js`. Eu somo um par derivado, `--chao` e `--chao-texto`: o anil da terra. De dia é o próprio `--acao`; de noite é `--pagina` com um pouco de `--luz`. Faixa do alto, barra do sol e rodapé usam esse par: o dia muda no meio, a terra fica embaixo.
- **Letra.** Título como placa pintada: cada período tem corpo próprio, "Meio-dia. Sobra sol." enche o quadro e as frases longas descem de tamanho para ocupar o mesmo lugar. As opções do montador também usam a letra de placa, porque são para tocar.
- **Barra do sol.** O contorno do morro é a curva de geração da casa de exemplo (`energia.js`): altura do sol = quanto o telhado gera. O sol anda em cima da crista, a hora vai escrita dentro do morro, a parte da noite é mais escura e as quatro paradas ficam embaixo da hora delas. A madrugada é comprimida: 5h a 20h usam 76% da largura.
- **Corte.** Beiral de telha colonial com a sombra que ele projeta na parede da seção de baixo. A sombra inclina e estica conforme a hora. Aparece três vezes: depois da abertura, antes de "Pedir visita" e antes do rodapé.

```
1440                                   390
faixa (chão)                           faixa
marca        âncoras   Pedir visita    marca
TÍTULO                                 TÍTULO
ENORME            [ casa ]             frase, botão
frase             [      ]             [ casa inteira ]
botão ________ morro ____ noite __     __morro__ noite
```

## Crítica do primeiro plano, e o que mudou
- Slider com trilho fino, bolinha e quatro etiquetas embaixo: qualquer gerador faz. Virou um morro com significado, a curva de geração.
- Título de tamanho único que só troca o texto: virou quatro composições.
- Onda decorativa entre seções: virou beiral com sombra que responde ao sol.
- Opções em pílula: viraram placas retas encostadas umas nas outras, letra grande.
- Dois botões "Pedir visita" na mesma tela do celular: ficou um.
- Aviso "arraste" com ícone de mãozinha: virou uma etiqueta de texto presa ao sol, que some no primeiro toque.

## Encaixe da cena
`Cena.astro` entra em `.palco` (dentro de `#abertura`), que ocupa a tela inteira (`position:absolute; inset:0`). A abertura publica em `#abertura` o retângulo livre para a casa, em px relativos ao palco: `--livre-x`, `--livre-y`, `--livre-l` (largura), `--livre-a` (altura). Muda ao redimensionar e solta o evento `livre` em `#abertura`. A cena deve enquadrar a casa inteira ali e deixar céu e chão sangrarem até as bordas.

## Conferir
`npx astro build`, `python3 qa/pagina.py PORTA` (testes), `python3 qa/ver.py PORTA 390x844,1440x900 8,12,17,20 '#visita'` (folha de prints), `python3 qa/og.py PORTA` (refaz o og.png; rode depois que a cena entrar e faça o build de novo).
