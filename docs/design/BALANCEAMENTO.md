# Balanceamento do Pokémon 7a0

Medido em 29/12/2026 com 42 momentos de 33 treinadores: os 12 antigos em uso e os lotes 1, 2 e 3. São 10.000 campanhas por dificuldade, modo e forma de escalar, jogadas pelo motor do jogo.

## Metas e resultado

A meta de título ainda é a recomendação do plano, sem confirmação. Ela vale para o jogador simulado que faz um bom draft e escala os melhores ratings, com tolerância de 3 pontos.

| | Fácil | Médio | Difícil |
|---|---|---|---|
| Meta | 25% | 12% | 5% |
| Ajuste do jogador (`playerBonus`) | +3 | -1 | -6 |
| Melhores ratings, 1v1 | 24,3% | 10,2% | 3,6% |
| Melhores ratings, Contínuo | 25,7% | 11,9% | 4,2% |
| Lê o elenco adversário, 1v1 | 28,0% | 14,1% | 5,7% |
| Lê o elenco adversário, Contínuo | 30,7% | 15,5% | 6,8% |

Quem escolhe os Pokémon olhando o elenco adversário ganha um pouco mais. No modo Contínuo, esse jogador passa da tolerância no fácil (30,7%) e, por pouco, no médio (15,5%).

Uma segunda medição, com outra semente, também deixou o jogador da meta dentro da tolerância nas três dificuldades e nos dois modos.

| Outros critérios | Limite | Resultado |
|---|---|---|
| Melhor formação dividida pela pior | 1,5 | 1,14 no fácil, 1,11 no médio, 1,37 no difícil |
| Treinador mais frequente no draft | 10% | 3,2% |
| Adversários para grupos | 8 momentos | 13 |
| Adversários para oitavas e quartas | 8 momentos | 17 |
| Adversários para semifinal e final | 8 momentos | 11 |
| Drafts sem saída | 0 | 0 em 120.000 |
| Campanhas com treinador repetido entre os adversários | 0 | 0 em 120.000 |

## O que mudou

- **Suporte:** com dois ou mais, o maior bônus conta inteiro e cada um dos outros conta um quarto (`extraSupportShare`). A regra vale para os dois lados. Antes, a formação Tática, com dois slots de Suporte, ganhava 1,68 vez os títulos da pior formação no médio e 2,06 vezes no difícil.
- **Adversários:** nenhum treinador aparece duas vezes na mesma campanha. Isso baixou um pouco a chance de título e pediu novo ajuste.
- **Ajuste da dificuldade:** o fácil foi de +2 para +3 e o médio, de -2 para -1. O difícil continua em -6.

## Como mudar a dificuldade

Troque `playerBonus` em `app/src/engine/config.ts`. As telas mostram o valor novo sozinhas. A tabela dá o ponto de partida; é a média dos dois modos para quem escala os melhores ratings, com 3.000 campanhas por caso.

| Fácil | Título | Médio | Título | Difícil | Título |
|---|---|---|---|---|---|
| 0 | 15% | -4 | 6% | -8 | 2% |
| +3 | 25% | -1 | 11% | -6 | 4% |
| +5 | 31% | +1 | 15% | -4 | 6% |
| +7 | 38% | +3 | 20% | -2 | 9% |

As linhas de +3, -1 e -6 vêm da medição de 10.000 campanhas.

## Como medir

Na pasta do projeto:

```
node --experimental-strip-types tools/balance/simulate_titles.mjs 10000
```

Leva cerca de 1 minuto e marca "FORA DA META" no que passar do limite. Para testar um valor sem mudar o jogo:

```
node --experimental-strip-types tools/balance/simulate_titles.mjs 3000 teste '{"medio":{"playerBonus":-1}}'
```

Esse segundo comando usa aspas do Git Bash. As metas ficam no início do arquivo. Meça de novo sempre que entrar um lote ou mudar um peso.
