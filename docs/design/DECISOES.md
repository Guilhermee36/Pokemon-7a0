# Decisões de regra do Pokémon 7a0

Registro das regras que valem no motor (`app/src/engine/`). Onde este arquivo e `Definicoes_Consolidadas_Pokemon_7a0.md` divergem, vale este. Todos os números ficam em `app/src/engine/config.ts`. As telas usam esse motor e não têm regra própria.

## Aguardando confirmação

| Regra | Como está no motor | Onde mudar |
|---|---|---|
| Eliminação | 2 vitórias em 3 classificam no grupo; uma derrota no mata-mata encerra a campanha | `ELIMINATION_CONFIG` |

## Catálogo

- São 460 momentos de treinadores, dos lotes 1 a 19 e dos 12 times antigos em uso (30/12/2026). Não há tamanho fixo: o catálogo cresce por lotes, e cada lote só entra depois de aprovado.
- A cada lote, a chance de título é medida de novo. Os números ficam em `BALANCEAMENTO.md`.

## Campanha

- São 7 partidas: 3 de grupo, oitavas, quartas, semifinal e final.
- São 3 duelos por partida até a semifinal e 6 na final.
- As 3 partidas de grupo são sempre jogadas; a classificação é decidida depois da terceira.
- Dificuldade e modo são definidos quando a campanha é criada e não mudam até o fim. Os dois são escolhidos só na tela inicial.
- "Pular a campanha" pede confirmação e joga as partidas restantes com a mesma função da partida normal, no modo escolhido. A escalação automática usa os 3 melhores ratings e, na final, o time na ordem dos slots.

- **Arenas:** cada partida sorteia uma de nove arenas. Tipo favorecido ganha 5 pontos, tipo prejudicado perde 5, e um de cada se anula. Vale para os dois lados. Cada um dos 18 tipos é favorecido em exatamente uma arena.
- **Troca da Fábrica:** uma vez por campanha, logo depois de uma vitória, o jogador pode dar um Pokémon do time e ficar com um dos que o rival escalou, em slot compatível. As partidas já jogadas não mudam. O histórico guarda só o time final.
- **Copas:** mudam só os adversários; o draft usa o catálogo inteiro. Se faltar alguém na faixa de força, entra um treinador de fora da copa. O histórico não registra a copa, porque pediria uma coluna nova no banco.
- **Desafio do Dia:** a data, no horário de quem joga, define formação, modo, sorteios, adversários, arenas e a sorte de cada partida. É sempre no médio e sem copa. Só o primeiro resultado do dia conta. O draft começado continua de onde parou e a campanha abandonada vale como resultado; sem isso, daria para recomeçar já sabendo os sorteios. Mudar o catálogo muda o desafio.
- **Acontecimentos:** um cartão com duas opções antes das oitavas, sempre, e antes da semifinal, em metade das campanhas. Seis dos dez trocam a arena da partida em vez de somar outra regra de tipo. A luta só libera depois da escolha. Pular a campanha ignora os cartões. Para desligar, tire `withHappenings` do `App.tsx`.
- **Voltar ao menu:** o ícone do topo leva ao menu em qualquer tela e não encerra nada. O draft ou a campanha continua do mesmo ponto, com os mesmos sorteios e lutas, e o draft volta com a copa em que começou. No Desafio do Dia, sair não dá nova tentativa; descartar a campanha dele vale como resultado.
- **Setas de vantagem:** ▲ e ▼ na escalação contam só os tipos. Não são a chance de vencer: rating, arena e função continuam por conta do jogador.
- **Carreira:** conquistas, treinadores vencidos e rivais ficam só no navegador e não dão força nas lutas.

## Desempate

- O empate leva a um confronto extra com os Pokémon escalados na partida: 3, ou 6 na final.
- Os dois lados entram do mais veloz ao mais lento. Quem vence continua, com a fadiga do modo Contínuo, até um time ficar sem Pokémon.
- O placar da partida continua empatado; o desempate tem placar próprio e não conta no saldo de KOs.
- Com as regras atuais, só a final no modo 1v1 pode empatar: 3 duelos nunca empatam, e o Contínuo sempre elimina um lado.

## Duelo

- **Tipos:** a vantagem final vai de -15 a +15 pontos. Vale o melhor tipo de cada Pokémon: supereficaz dá 15, cada nível de resistência tira 7,5 e imunidade tira 15. A vantagem de um lado desconta a do outro.
- **Pontos não são porcentagem.** Todos os pesos são pontos de margem, convertidos em chance pela curva do duelo. Em um duelo equilibrado, 15 pontos levam a chance de 50% para cerca de 74%, e 3 pontos, para cerca de 55%.
- **Suporte:** a regra é a mesma para os dois lados. Conta quem ocupa a função Suporte, mesmo sem ser escalado na partida. O jogador ocupa a função pelo slot; o adversário, pela função principal de cada Pokémon.
- Suporte com efeito próprio vale o valor cadastrado. Sem efeito próprio, vale 3 pontos.
- Com dois ou mais suportes, o maior bônus conta inteiro e cada um dos outros conta um quarto. Sem isso, a formação Tática, com dois slots de Suporte, ganhava até o dobro de títulos das outras.
- Todos os efeitos de suporte são um bônus geral para o time. As descrições mais específicas do catálogo (fadiga, velocidade, escudo de tipo) ainda não têm efeito diferente.
- Em todos os duelos, a dificuldade soma ou tira pontos do jogador: +3 no fácil, -1 no médio e -6 no difícil.
- **Meta de título:** cerca de 25% no fácil, 12% no médio e 5% no difícil, para quem faz um bom draft. A meta é medida com um jogador que escala os melhores ratings, nos dois modos. Resultados e forma de ajustar em `BALANCEAMENTO.md`.

## Sorteio e draft

- O sorteio escolhe primeiro o treinador e depois o momento, tanto no draft quanto nos adversários.
- Um treinador não aparece duas vezes entre os adversários da mesma campanha, nem com outro momento. Só repete se a faixa de força não tiver mais ninguém.
- Adversários de oitavas e quartas têm pelo menos 4 Pokémon; os de semifinal e final, 6. Por isso, o time do Ash de Alola, com 3 Pokémon e média 94, aparece no draft, mas não como adversário. É intencional.
- "Outro Treinador" nunca traz o mesmo treinador. "Outro Momento" sorteia entre todos os outros momentos dele. São 2 trocas de cada.
- No jogo comum, a semente vale só para o draft. No Desafio do Dia, vale para a campanha inteira. A mesma semente, com o mesmo catálogo e as mesmas escolhas, repete os sorteios.
- São quatro funções, sem slot Livre.
- Um slot ocupado não aceita outro Pokémon. Para abrir espaço, o jogador move o Pokémon para um slot compatível vazio ou troca dois de lugar.
- Na tela, clicar em um Pokémon do campo inicia a mudança de lugar; o painel avisa quem só cabe abrindo espaço e quem não tem vaga.
- O draft trava quando ninguém do elenco cabe, nem remanejando o time, e não há troca disponível. Nesse caso há um sorteio sem custo, só entre momentos com alguém que cabe.

## Catálogo

- As versões do lote 1 substituem `ash-kanto` e `ash-journeys`, que passam a `rejected` sem serem apagadas.
