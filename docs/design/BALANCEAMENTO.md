# Balanceamento do Pokémon 7a0

Medido em 29/12/2026 com 82 momentos de 73 treinadores: os 12 antigos em uso e os lotes 1 a 5. São 10.000 campanhas por dificuldade, modo e forma de escalar, jogadas pelo motor do jogo.

## Metas e resultado

A meta de título ainda é a recomendação do plano, sem confirmação. Ela vale para o jogador simulado que faz um bom draft e escala os melhores ratings, com tolerância de 3 pontos.

| | Fácil | Médio | Difícil |
|---|---|---|---|
| Meta | 25% | 12% | 5% |
| Ajuste do jogador (`playerBonus`) | +5 | +1 | -4 |
| Melhores ratings, 1v1 | 24,0% | 10,4% | 4,1% |
| Melhores ratings, Contínuo | 25,5% | 12,3% | 4,4% |
| Lê o elenco adversário, 1v1 | 26,8% | 14,1% | 5,3% |
| Lê o elenco adversário, Contínuo | 29,1% | 15,4% | 6,2% |

Quem escolhe os Pokémon olhando o elenco adversário ganha um pouco mais. No modo Contínuo, esse jogador passa da tolerância no fácil (29,1%) e, por pouco, no médio (15,4%).

Uma segunda medição, com outra semente, também deixou o jogador da meta dentro da tolerância nas três dificuldades e nos dois modos.

| Outros critérios | Limite | Resultado |
|---|---|---|
| Melhor formação dividida pela pior | 1,5 | 1,14 no fácil, 1,25 no médio, 1,35 no difícil |
| Treinador mais frequente no draft | 10% | 1,5% |
| Adversários para grupos | 8 momentos | 35 |
| Adversários para oitavas e quartas | 8 momentos | 33 |
| Adversários para semifinal e final | 8 momentos | 13 |
| Drafts sem saída | 0 | 0 em 120.000 |
| Campanhas com treinador repetido entre os adversários | 0 | 0 em 120.000 |

## O que mudou

- **Suporte:** com dois ou mais, o maior bônus conta inteiro e cada um dos outros conta um quarto (`extraSupportShare`). A regra vale para os dois lados. Antes, a formação Tática, com dois slots de Suporte, ganhava 1,68 vez os títulos da pior formação no médio e 2,06 vezes no difícil.
- **Adversários:** nenhum treinador aparece duas vezes na mesma campanha. Isso baixou um pouco a chance de título e pediu novo ajuste.
- **Ajuste da dificuldade:** com 42 e 52 momentos, os valores eram +3, -1 e -6. O lote 5 trouxe 30 times mais fracos, e os títulos caíram para 19% no fácil e 8% no médio. Por isso, os três valores subiram 2 pontos: +5, +1 e -4.

## Efeito dos times fracos no draft

| Catálogo | Sorteios de times para a fase de grupos | Sorteios de times para semifinal e final | Média do time montado |
|---|---|---|---|
| 42 momentos | 34% | 31% | 89,7 |
| 52 momentos | 33% | 28% | 89,4 |
| 82 momentos | 46% | 17% | 87,1 |

São as faixas de rating médio até 82 e a partir de 90,5. Medido em 3.000 a 5.000 drafts por catálogo. O treinador é sorteado sem olhar a força, então cada lote de times fracos baixa a força do draft e pede nova medição.

## Como mudar a dificuldade

Troque `playerBonus` em `app/src/engine/config.ts`. As telas mostram o valor novo sozinhas. A tabela dá o ponto de partida; é a média dos dois modos para quem escala os melhores ratings, com 3.000 campanhas por caso.

| Fácil | Título | Médio | Título | Difícil | Título |
|---|---|---|---|---|---|
| +2 | 17% | -3 | 6% | -8 | 1% |
| +5 | 25% | +1 | 11% | -4 | 4% |
| +7 | 31% | +2 | 13% | -3 | 5% |
| +9 | 38% | +4 | 17% | -1 | 7% |

As linhas de +5, +1 e -4 vêm da medição de 10.000 campanhas.

## Como medir

Na pasta do projeto:

```
node --experimental-strip-types tools/balance/simulate_titles.mjs 10000
```

Leva cerca de 1 minuto e marca "FORA DA META" no que passar do limite. Para testar um valor sem mudar o jogo:

```
node --experimental-strip-types tools/balance/simulate_titles.mjs 3000 teste '{"medio":{"playerBonus":2}}'
```

Esse segundo comando usa aspas do Git Bash. As metas ficam no início do arquivo. Meça de novo sempre que entrar um lote ou mudar um peso.
