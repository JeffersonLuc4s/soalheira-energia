# Fontes das seções explicativas (Kit, Conta, Instalação, Dúvidas)

Consulta em 23/12/2026. O site é demonstração. Antes de usar com cliente real, reconferir percentuais e resoluções.

| Afirmação no site | Fonte | URL |
|---|---|---|
| Crédito vale 60 meses depois do faturamento em que foi gerado, os mais antigos saem primeiro e o que passa disso expira | Lei 14.300/2022, art. 13 e § 2º; REN ANEEL 1.000/2021, art. 655-L (incluído pela REN 1.059/2023) | https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2022/lei/l14300.htm e https://www.legisweb.com.br/legislacao/?id=442297 |
| Parcela do uso da rede sobre a energia compensada: 60% em 2026, 75% em 2027, 90% em 2028 | Lei 14.300/2022, art. 27. A lei fala em remuneração dos ativos, depreciação e operação e manutenção da distribuição; "Fio B" é o nome de mercado | Planalto, mesma URL |
| Quem protocolou o pedido em até 12 meses da publicação da lei (7/1/2022) fica fora dessa cobrança até 31/12/2045, com exceções | Lei 14.300/2022, art. 26. O site diz só "depois de 7 de janeiro de 2023" | Planalto, mesma URL |
| **O custo de disponibilidade não se soma à energia e ao Fio B: cobra-se o maior** | REN 1.000/2021, art. 655-I, § 1º e § 2º; explicação da área técnica da ANEEL em matéria do Canal Solar (8/2/2023) | https://www.legisweb.com.br/legislacao/?id=442297 e https://canalsolar.com.br/cobranca-do-custo-de-disponibilidade-e-fio-b-nao-ocorrerao-em-duplicidade/ |
| Piso de 30 kWh (monofásica), 50 (bifásica) e 100 (trifásica), devido mesmo quando a energia injetada passa do consumo | ANEEL, página de micro e minigeração | https://www.gov.br/aneel/pt-br/assuntos/geracao-distribuida |
| Iluminação pública continua na conta | Cartilha de MMGD da Neoenergia Brasília | https://neoenergia.com/documents/d/brasilia/cartilha_mmgd_interativa_bsb_a4-pdf |
| Na microgeração, a distribuidora responde técnica e financeiramente pelo sistema de medição (na minigeração, a adequação é do interessado) | Lei 14.300/2022, art. 8º, §§ 4º e 5º | Planalto, mesma URL |
| A distribuidora faz a vistoria e instala ou adequa a medição; o faturamento com compensação vem depois disso | REN 1.000/2021, arts. 655-A e 655-G | https://www.legisweb.com.br/legislacao/?id=442297 |
| Pedido com projeto, documentos e ART ou TRT de profissional habilitado; placa de aviso de geração própria | Cartilha da Neoenergia Brasília | mesma URL da cartilha |
| A fatura mostra energia injetada, créditos usados e saldo atualizado | REN 1.000/2021, Anexo XI, item 20.1 | https://www.legisweb.com.br/legislacao/?id=442297 |
| O inversor ligado à rede desliga quando a rua apaga (limite de 2 s na ABNT NBR 16149; o número não está no site) | Canal Solar, artigo técnico | https://canalsolar.com.br/protecao-de-anti-ilhamento-dos-inversores-fotovoltaicos/ |
| Limpeza com sistema desligado, painel frio, por quem está preparado para altura; maresia corrói e **há fabricante que não recomenda instalar perto do mar** | Manual de instalação de módulos da Elgin | https://content.elgin.com.br/assets/arquivos/ELGIN_Manual_de_Instalacao_Modulos_Solares_V1.pdf |

## Números da conta ilustrativa
Os kWh vêm de `totais('rede','sol')` em `src/lib/energia.js`, vezes 30 dias. São da casa de exemplo, não de um cliente. Os reais ficam riscados porque dependem da tarifa.

## Sem fonte oficial lida nesta rodada
- Custo de disponibilidade: a página da ANEEL diz só "bifásico". O detalhe "três condutores" não foi conferido e ficou fora do texto.
- Bateria com circuito de reserva: conhecimento técnico comum, sem fonte específica. Depende do modelo do inversor.
- Texto da REN lido em cópia do Legisweb da REN 1.059/2023, não no site da ANEEL. A resolução pode ter mudado depois.
- Art. 8º da lei: não promete prazo. O site também não promete.


## Acrescentado na revisão (23/12/2026)
- 4,4 kWh por kWp por dia em Fortaleza: dissertação da UFC, valores de 4,39 a 4,42. https://repositorio.ufc.br/bitstream/riufc/64254/1/2022_dis_bbfreitas.pdf
- REN ANEEL 1.191/2026, publicada em 15/12/2026, altera a REN 1.000 (visto só pelo Canal Solar). https://canalsolar.com.br/aneel-publica-norma-gd-solar-a-revelia/
- Placa de aviso junto ao padrão de entrada: especificação Enel Grids Brasil (confirmar a versão do Ceará).
- Taxa de iluminação de Fortaleza por faixa de consumo: Diário do Nordeste.
