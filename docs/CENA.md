# A cena da casa

## Primeira ideia (e por que caiu)
Casa em cima de um bloco de chão flutuante, câmera a 35° de altura, sol num canto, janelinhas amarelas.
É o isométrico de banco de imagem. O bloco solto vira maquete, a altura da câmera esconde a sala e deixa o céu sem espaço,
e um azimute de 35° faz a parede de fora tapar os cômodos.

## O que fica
- **Corte de arquiteto.** O plano da frente fatia a casa: parede e laje cortadas aparecem cheias, numa cor só. É desenho de obra, não brinquedo.
- **Câmera baixa** (16° de altura, 29° de lado, vista pela esquerda). Ortográfica, mas quase uma elevação: sobra céu, a sala aparece, o sol passa atrás da cumeeira.
- **Chão de ponta a ponta**, sangrando embaixo e dos lados. Termina numa linha de horizonte com o bairro e o mar. Sem bloco, sem borda.
- **O telhado olha para a manhã.** Cumeeira no sentido da profundidade: a água esquerda, com os painéis, recebe o sol que nasce à esquerda. Inversor e bateria na parede logo abaixo. A energia desce em linha reta e se lê sem legenda.
- **Rua na frente**, poste no fim da linha, à direita. A mureta do padrão (medidor) entre a casa e o poste.
- **Luz de dois tons, calculada**: cor do material x `--luz`, ou misturada a `--sombra`. Sombra de mapa de profundidade, com borda dura. Hachura fina só dentro da sombra.
  A telha é curva na conta: a meia-lua de sombra de cada fiada engorda e afina com a hora. É o que faz o papel das curvas de nível da duna.
- **Luz de lâmpada em degraus**: três campos chapados por distância, como curva de nível. Sai pelo corte e cai no quintal em leque.
- **Queda**: o bairro apaga em cascata (0,7 s). A casa pisca e volta só com o circuito de reserva. O céu ganha estrelas.

## Enquadramento
A casa cabe no retângulo `--livre-*` que a abertura publica (evento `livre`). Em tela larga ela cede 12% à esquerda, porque o título passa da coluna.
O horizonte escolhe uma fresta do texto (acima da frase ou acima do botão) para nunca passar atrás de uma linha, e o chão embaixo do texto fica sem traço.
O coqueiro só entra quando há céu livre. A conta está em `src/scripts/cena/enquadre.js` e repetida no CSS de `Cena.astro`: mudou um, mude o outro.
Imagens de reserva: `python3 qa/gerar-cena.py`, de novo sempre que a cena ou a paleta mudar. Conferência: `python3 qa/checa-cena.py` depois do build.

## Custo
Uma malha por grupo e linhas instanciadas. O WebGL desenha um quadro quando algo muda e para. Os pulsos são canvas 2D, só na caixa dos fios, e param fora da tela, com a aba escondida e com movimento reduzido.
`palco.js` não pode dividir pedaço com a página (por isso `medidas.js?cena` e `astro` por parâmetro): com `assetsPrefix: '.'` o pré-carregamento do Vite pede um endereço errado e dá 404.
