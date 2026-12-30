# Balanceamento do Pokémon 7a0

Medido em 30/12/2026 com 460 momentos de 349 treinadores: os 12 antigos em uso e os lotes 1 a 19. São 10.000 campanhas por dificuldade, modo e forma de escalar, jogadas pelo motor do jogo.

## Metas e resultado

A meta de título ainda é a recomendação do plano, sem confirmação. Ela vale para o jogador simulado que faz um bom draft e escala os melhores ratings, com tolerância de 3 pontos.

| | Fácil | Médio | Difícil |
|---|---|---|---|
| Meta | 25% | 12% | 5% |
| Ajuste do jogador (`playerBonus`) | +3 | -1 | -6 |
| Melhores ratings, 1v1 | 22,7% | 9,7% | 3,6% |
| Melhores ratings, Contínuo | 25,2% | 11,6% | 4,1% |
| Lê o elenco adversário, 1v1 | 28,4% | 14,3% | 5,4% |
| Lê o elenco adversário, Contínuo | 31,0% | 15,1% | 6,4% |

Quem escolhe os Pokémon olhando o elenco adversário ganha um pouco mais. Esse jogador passa da tolerância no fácil, nos dois modos, e no médio, em modo Contínuo.

Uma segunda medição, com outra semente, também deixou o jogador da meta dentro da tolerância nas três dificuldades e nos dois modos.

| Outros critérios | Limite | Resultado |
|---|---|---|
| Melhor formação dividida pela pior | 1,5 | 1,10 no fácil, 1,21 no médio, 1,32 no difícil |
| Treinador mais frequente no draft | 10% | 0,4% |
| Adversários para grupos | 8 momentos | 144 |
| Adversários para oitavas e quartas | 8 momentos | 264 |
| Adversários para semifinal e final | 8 momentos | 51 |
| Drafts sem saída | 0 | 0 em 120.000 |
| Campanhas com treinador repetido entre os adversários | 0 | 0 em 120.000 |

## O que mudou

- **Suporte:** com dois ou mais, o maior bônus conta inteiro e cada um dos outros conta um quarto (`extraSupportShare`). A regra vale para os dois lados. Antes, a formação Tática, com dois slots de Suporte, ganhava 1,68 vez os títulos da pior formação no médio e 2,06 vezes no difícil.
- **Adversários:** nenhum treinador aparece duas vezes na mesma campanha. Isso baixou um pouco a chance de título e pediu novo ajuste.
- **Ajuste da dificuldade:** com 42 e 52 momentos, os valores eram +3, -1 e -6. O lote 5 trouxe 30 times mais fracos, e os títulos caíram para 19% no fácil e 8% no médio. Por isso, os três valores subiram 2 pontos: +5, +1 e -4. O lote 6 trouxe 18 times fortes, e os títulos subiram para 33% no fácil e 17% no médio. Os valores voltaram para +3, -1 e -6. O lote 7 trouxe 30 times fracos e médios, e o fácil caiu para 22% a 24%, abaixo da tolerância em uma das medições. Só o fácil mudou, para +4. O lote 8 trouxe 30 times, a maioria de oitavas e quartas, e o fácil passou de 28% no modo Contínuo, nas duas medições. O fácil voltou para +3. Os lotes 9 a 13 trouxeram 145 times, a maioria de oitavas e quartas, e nenhum valor precisou mudar. Os lotes 14 a 19, de anime e spin-offs, trouxeram 155 times, quase metade para a fase de grupos. Os títulos caíram um pouco e seguem dentro da tolerância, sem mudança.

## Efeito dos times fracos no draft

| Catálogo | Sorteios de times para a fase de grupos | Sorteios de times para semifinal e final | Média do time montado |
|---|---|---|---|
| 42 momentos | 34% | 31% | 89,7 |
| 52 momentos | 33% | 28% | 89,4 |
| 82 momentos | 46% | 17% | 87,1 |

São as faixas de rating médio até 82 e a partir de 90,5. Medido em 3.000 a 5.000 drafts por catálogo. O treinador é sorteado sem olhar a força, então cada lote de times fracos baixa a força do draft, cada lote de times fortes aumenta, e os dois pedem nova medição. Os catálogos a partir de 100 momentos não entraram nesta tabela.

## Repetição entre campanhas

| | 160 momentos | 305 momentos | 460 momentos |
|---|---|---|---|
| Sorteios do draft por faixa (grupos, oitavas e quartas, finais) | 41%, 41%, 19% | 23%, 63%, 14% | 31%, 58%, 11% |
| Média do time montado | 87,5 | 89,4 | 88,6 |
| Drafts em que um treinador aparece duas vezes | 17% | 11% | 9% |
| Campanhas com algum adversário da campanha anterior | 34% | 28% | 19% |
| Adversários, dos 7, já vistos nas 9 campanhas anteriores | 2,7 | 2,3 | 1,6 |

Medido em 3.000 campanhas por catálogo.

## Como mudar a dificuldade

Troque `playerBonus` em `app/src/engine/config.ts`. As telas mostram o valor novo sozinhas. A tabela dá o ponto de partida; é a média dos dois modos para quem escala os melhores ratings.

| Fácil | Título | Médio | Título | Difícil | Título |
|---|---|---|---|---|---|
| 0 | 17% | -3 | 8% | -7 | 4% |
| +2 | 23% | -1 | 12% | -6 | 5% |
| +3 | 27% | +1 | 17% | -5 | 6% |
| +5 | 33% | | | -4 | 7% |

A tabela foi medida com 100 momentos. A primeira linha vem de 3.000 campanhas por caso; as outras, de 10.000. Com 460 momentos, +3 dá 24% no fácil e -1 dá 11% no médio. No difícil, -6 dá 4% e -5 dá 5%.

## Como medir

Na pasta do projeto:

```
node --experimental-strip-types tools/balance/simulate_titles.mjs 10000
```

Usa quatro núcleos do processador, leva cerca de 1 minuto e marca "FORA DA META" no que passar do limite. Para testar um valor sem mudar o jogo:

```
node --experimental-strip-types tools/balance/simulate_titles.mjs 3000 teste '{"medio":{"playerBonus":2}}'
```

Esse segundo comando usa aspas do Git Bash. As metas ficam no início do arquivo. Meça de novo sempre que entrar um lote ou mudar um peso.
