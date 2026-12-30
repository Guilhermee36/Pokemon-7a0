# Protocolo de curadoria de times de treinadores

Este documento permite que outra IA continue a definição dos times sem depender do histórico do chat.

## Objetivo

Definir times de Pokémon por **treinador e momento específico**, em lotes de até dez momentos (até trinta a partir do lote 5), com fontes canônicas, atributos comparáveis e rastreamento de aprovação. O SQL só deve ser criado depois da aprovação humana do lote.

## Estado atual

| Lote | Escopo | Momentos | Slots | Status | Arquivos em `data/curation/` |
| --- | --- | --- | --- | --- | --- |
| 1 | Ash Ketchum | 10 | 55 | APROVADO | `ash_roster_progress.csv` e `ash_roster_slots.csv` |
| 2 | Dez treinadores que não são o Ash | 10 | 39 | APROVADO | `lote_02_roster_progress.csv` e `lote_02_roster_slots.csv` |
| 3 | Seis adversários de oitavas e quartas e quatro de semifinal e final | 10 | 55 | APROVADO | `lote_03_roster_progress.csv` e `lote_03_roster_slots.csv` |
| 4 | Dez treinadores dos jogos principais, para as três faixas | 10 | 45 | APROVADO | `lote_04_roster_progress.csv` e `lote_04_roster_slots.csv` |
| 5 | Trinta treinadores dos jogos principais (Kanto, Johto e Hoenn) | 30 | 127 | APROVADO | `lote_05_roster_progress.csv` e `lote_05_roster_slots.csv` |
| 6 | Dezoito treinadores para semifinal e final, dos jogos principais | 18 | 108 | APROVADO | `lote_06_roster_progress.csv` e `lote_06_roster_slots.csv` |
| 7 | Trinta treinadores novos, de Sinnoh a Galar | 30 | 123 | APROVADO | `lote_07_roster_progress.csv` e `lote_07_roster_slots.csv` |
| 8 | Trinta treinadores novos dos jogos principais | 30 | 134 | APROVADO | `lote_08_roster_progress.csv` e `lote_08_roster_slots.csv` |
| 9 | Vinte e oito treinadores novos e duas versões novas (Blue Oak e N) | 30 | 167 | APROVADO | `lote_09_roster_progress.csv` e `lote_09_roster_slots.csv` |
| 10 | Trinta treinadores novos, dezesseis de Legends: Z-A | 30 | 156 | APROVADO | `lote_10_roster_progress.csv` e `lote_10_roster_slots.csv` |
| 11 | Revanches de Kanto, Johto e Hoenn e cinco nomes novos | 30 | 168 | APROVADO | `lote_11_roster_progress.csv` e `lote_11_roster_slots.csv` |
| 12 | Torneio Mundial Pokémon, Hisui, Kalos e Sinnoh | 27 | 144 | APROVADO | `lote_12_roster_progress.csv` e `lote_12_roster_slots.csv` |
| 13 | Alola, Galar, Paldea e Equipe Rainbow Rocket | 28 | 135 | APROVADO | `lote_13_roster_progress.csv` e `lote_13_roster_slots.csv` |
| 14 | Anime de Kanto a Battle Frontier | 27 | 113 | APROVADO | `lote_14_roster_progress.csv` e `lote_14_roster_slots.csv` |
| 15 | Anime de Sinnoh, Unova e Kalos | 26 | 113 | APROVADO | `lote_15_roster_progress.csv` e `lote_15_roster_slots.csv` |
| 16 | Anime de Alola, Journeys e Horizons | 22 | 97 | APROVADO | `lote_16_roster_progress.csv` e `lote_16_roster_slots.csv` |
| 17 | Pokémon Colosseum e XD: Gale of Darkness | 30 | 165 | APROVADO | `lote_17_roster_progress.csv` e `lote_17_roster_slots.csv` |
| 18 | Pokémon Battle Revolution e Pokémon GO | 30 | 171 | APROVADO | `lote_18_roster_progress.csv` e `lote_18_roster_slots.csv` |
| 19 | Pokémon Conquest e Pokémon Ranger | 20 | 103 | APROVADO | `lote_19_roster_progress.csv` e `lote_19_roster_slots.csv` |

- Cada lote novo é um par `lote_NN_roster_progress.csv` e `lote_NN_roster_slots.csv`. O validador lê todos os pares da pasta.
- Planilha do lote 1: `outputs/ash-roster-curation-20261110/ash_ketchum_10_momentos_lote_01.xlsx`, gerada por `tools/catalog/build_ash_roster_tracker.mjs`.
- Planilha do lote 2: `outputs/lote-02-curadoria/curadoria_lote_02.xlsx`. Do lote 3: `outputs/lote-03-curadoria/curadoria_lote_03.xlsx`. Do lote 4: `outputs/lote-04-curadoria/curadoria_lote_04.xlsx`. Do lote 5: `outputs/lote-05-curadoria/curadoria_lote_05.xlsx`. Do lote 6: `outputs/lote-06-curadoria/curadoria_lote_06.xlsx`. Do lote 7: `outputs/lote-07-curadoria/curadoria_lote_07.xlsx`. Do lote 8: `outputs/lote-08-curadoria/curadoria_lote_08.xlsx`. Do lote 9: `outputs/lote-09-curadoria/curadoria_lote_09.xlsx`. Do lote 10: `outputs/lote-10-curadoria/curadoria_lote_10.xlsx`. Os lotes 11 a 19 seguem o mesmo padrão de pasta e nome. A partir do lote 2, os CSVs são a fonte e a planilha é gerada por `python tools/catalog/build_roster_workbook.py lote_NN <saida.xlsx>` (requer `openpyxl`).
- Migrações: os lotes 1 a 6 foram aplicados no Supabase em 29/12/2026, e os lotes 7 a 13 em 30/12/2026. Os lotes 14 a 19 estão aprovados e ainda não foram aplicados.
- Treinadores substituídos: `ash-kanto` e `ash-journeys` ficam com status `rejected`, sem apagar os elencos. A lista está em `tools/database/seed/retiredTrainers.ts`, usada pela migração e pelo seed.
- Passivas: Bulbasaur, Squirtle e Lapras do lote 1 herdam as passivas de `ash-kanto`. Bayleef continua sem passiva.
- Sorteio: o jogo escolhe primeiro o treinador e depois o momento. Cadastrar mais momentos de alguém não aumenta a frequência dessa pessoa.
- O lote 2 deu prioridade a adversários da fase de grupos (rating médio até 82), por decisão do plano de coordenação. Sete dos dez momentos estão nessa faixa.
- Lotes de até trinta: aprovados pela pessoa em 29/12/2026, a partir do lote 5, só com jogos principais. Cada planilha continua passando pela aprovação dela.
- Atributos do lote 5: ponto de partida por regressão sobre os times de jogo dos lotes 3 e 4. Ofensa usa 80% do maior e 20% do menor entre Attack e Sp. Atk; defesa usa a média de HP, Defense e Sp. Def; velocidade usa Speed. Cada um entra com o valor, o quadrado dele e o logaritmo do maior nível do time. Deixando um time de fora por vez, o erro médio do rating foi 1,3 e o maior foi 6. Depois os valores são revistos à mão.
- Times das gerações 1 a 3: lidos nos dados dos jogos dos projetos pret (pokered, pokecrystal e pokeemerald) no GitHub.
- Lote 6: só entrou time de seis Pokémon com média de pelo menos 90,5 (faixa de semifinal e final) sem empurrar rating para alcançá-la. Na fórmula, o nível foi limitado a 82, o maior já calibrado. Drayton, Nemona e Hassel perderam 1 ponto por atributo, para ficarem coerentes com o Kieran do lote 3.
- Lote 7: só treinadores que ainda não estavam no jogo. Skyla, Clemont e Kabu perderam de 1 a 3 pontos por atributo, porque a fórmula exagera em Pokémon já evoluídos de nível baixo, como ocorreu com a Erika no lote 4.
- Lote 8: mesma redução, de 2 pontos por atributo, em Crasher Wake, Brycen, Valerie e Kofu.
- Correção de 30/12/2026: no lote 7, o Pokémon 2 da Shauntal passou de "Jellicent Male" para "Jellicent". O nome da espécie deve ser igual ao nome oficial em inglês da PokeAPI.
- Lote 9: redução de 1 ponto por atributo em Gladion, Ryuki, Mira e Riley. Um time de cinco Pokémon com média de 90,5 ou mais nunca é sorteado.
- Lote 10: redução por atributo de 1 ponto em Gwynn e Philippe, 2 em Griselle e Zinnia, e 3 em Lebanne, pelo mesmo motivo do lote 9.
- Fonte ampliada em 30/12/2026, por escolha da pessoa: a partir do lote 14 entram também anime e spin-offs. A regra anterior, só com jogos principais, vale para os lotes 5 a 13.
- Nomes iguais de pessoas diferentes: como o sorteio agrupa pelo nome, o segundo recebe um complemento entre parênteses. Exemplo: "Jackson" é o do anime (lote 14) e "Jackson (Pokétopia)" é o de Battle Revolution (lote 18).
- Um time com três Pokémon e média acima de 82 não entra em nenhuma faixa de adversários, porque oitavas e quartas exigem quatro.

## Ordem obrigatória do trabalho

1. Ler este protocolo.
2. Ler `docs/design/Definicoes_Consolidadas_Pokemon_7a0.md` e `docs/design/AUDITORIA_PROJETO.md`.
3. Ler os dois CSVs de `data/curation/` e identificar o último lote e os status existentes.
4. Executar `node tools/catalog/validate_roster_curation.mjs` antes de alterar dados.
5. Selecionar até trinta novos momentos. Priorizar personagens com muitas versões para encerrar suas variações primeiro.
6. Pesquisar cada momento em fontes específicas. Preferir páginas oficiais; quando não forem suficientes, usar Bulbapedia e páginas de episódios, torneios ou personagens.
7. Separar fatos canônicos de projeções. Nunca apresentar projeção como confirmação.
8. Propor time, atributos, funções e ás. Não gerar SQL nesta etapa.
9. Atualizar os CSVs e a planilha de revisão.
10. Executar novamente o validador e revisar visualmente a planilha.
11. Entregar o lote ao usuário com um resumo curto e aguardar aprovação.
12. Somente depois da aprovação, alterar o status para `APROVADO` e preparar uma migração SQL idempotente.

## Unidade de curadoria

Uma linha de progresso representa um **treinador em um momento**, não apenas uma pessoa.

Exemplos válidos:

- Ash Ketchum — Liga Índigo.
- Ash Ketchum — final da Liga Kalos.
- Ash Ketchum — final dos Oito Mestres.

O mesmo personagem pode aparecer várias vezes quando a obra, era, batalha ou elenco muda.

## Seleção do time

- Usar pelo menos três Pokémon.
- Se o cânone mostrar apenas um ou dois, aceitar o time curto e usar a regra `CANONICAL_EXCEPTION` com justificativa nas notas.
- Batalhas canônicas 3×3 ou 4×4 permanecem com três ou quatro slots. Não completar artificialmente para seis.
- Não incluir Pokémon capturados ou obtidos depois do momento selecionado.
- Quando existir uma batalha completa representativa, preferir o time realmente utilizado nela.
- Quando o momento for uma campanha sem batalha completa única, escolher o elenco mais representativo e explicar o recorte.
- Espécies repetidas são permitidas quando forem indivíduos ou slots diferentes.

## Cânone e projeção

`source_kind`:

- `CANONICAL`: Pokémon confirmado naquele momento.
- `PROJECTED`: preenchimento inferido para um treinador sem time canônico completo.

`canonical_status`:

- `CONFIRMED`: confirmação direta da fonte.
- `INFERRED`: inferência forte, mas não mostrada diretamente.
- `PROJECTED`: criação necessária para completar o design do jogo.

Times projetados devem ficar identificados. Não misturar projeções silenciosamente com slots canônicos.

## Rating e atributos

Todos os atributos variam de 0 a 99.

```text
base = 40% ataque + 35% defesa + 25% velocidade
rating = arredondar(base) + bônus de desempenho canônico
bônus = nocautes + 1 se venceu o duelo decisivo (máximo 5)
```

### Bônus de desempenho

O bônus mede só o que o Pokémon fez na batalha registrada em `battle`:

- 1 ponto por adversário nocauteado.
- Nocaute duplo também vale 1 ponto.
- 1 ponto extra para quem vence o duelo que decide a batalha a favor do treinador.
- 0 para quem não nocauteou ninguém. Não usar o bônus para compensar velocidade ou outro atributo baixo.
- O bônus é limitado a 5 e o rating final a 99.
- Em batalhas de jogo não há registro de nocautes: o bônus é 0. Regra aprovada com o lote 3 em 29/12/2026.

Registrar em `notes` os adversários vencidos ou, sem vitórias, para quem o Pokémon perdeu.

Exceção: `ash_anime_kanto_indigo` foi aprovado antes desta regra, como campanha sem batalha única, e mantém seus valores.

Campanhas: quando o time não tem uma batalha única e é montado a partir de vários episódios, o bônus é 0 para todos os Pokémon. As notas devem dizer que é uma campanha e de quais episódios o time vem. Regra aprovada com o lote 16 em 30/12/2026.

O rating mede capacidade de batalha. Confiabilidade narrativa, obediência ou instabilidade devem ficar nas notas. Exemplo: o Charizard de Kanto pode ter capacidade alta e baixa confiabilidade por desobediência.

Faixas:

| Rating | Interpretação |
| --- | --- |
| 60–69 | Em desenvolvimento |
| 70–79 | Competitivo regional |
| 80–86 | Nível de Liga |
| 87–92 | Elite regional |
| 93–96 | Nível de campeão |
| 97–99 | Mundial ou ápice |

Os valores devem considerar feitos mostrados até aquele momento. O mesmo Pokémon pode receber ratings diferentes em momentos diferentes.

## Funções táticas

Funções permitidas:

- `Ofensivo`
- `Defensivo`
- `Veloz`
- `Suporte`

`roles` pode conter duas funções separadas por `|`. `primary_role` deve ser uma das funções presentes em `roles`.

Cada momento precisa ter exatamente um `is_apex=true`. O ás não precisa ser obrigatoriamente o Pokémon com maior atributo bruto, mas a escolha deve refletir desempenho e importância naquele recorte.

## Esquema de `roster_progress.csv`

| Campo | Regra |
| --- | --- |
| `batch` | Número sequencial do lote |
| `order` | Ordem dentro do lote, de 1 até o total de momentos (máximo de 30) |
| `trainer_moment_id` | Identificador único em `snake_case` |
| `trainer_name` | Nome descritivo do treinador e momento |
| `media` | Anime, jogo, mangá, filme ou outra mídia |
| `series` | Obra ou série |
| `arc` | Arco, região ou período |
| `battle` | Batalha ou recorte usado |
| `roster_size` | Quantidade de slots correspondente ao segundo CSV |
| `status` | `PROPOSTO`, `APROVADO`, `REVISAR` ou `REJEITADO` |
| `rule` | `CANONICAL_FULL`, `CANONICAL_SHORT`, `CANONICAL_EXCEPTION` ou `PROJECTED` |
| `source_url` | Fonte principal do momento |
| `notes` | Recorte, exceções e ressalvas |

## Esquema de `roster_slots.csv`

| Campo | Regra |
| --- | --- |
| `batch` | Mesmo lote do progresso |
| `trainer_moment_id` | Chave para o momento |
| `trainer_name` | Mesmo nome descritivo do progresso |
| `slot` | Sequência contínua começando em 1 |
| `pokedex_id` | Número nacional da espécie |
| `species` | Espécie em inglês, conforme o código atual |
| `form` | Forma especial, vazia quando não aplicável |
| `display_name` | Nome exibido no jogo |
| `source_kind` | `CANONICAL` ou `PROJECTED` |
| `rating` | Resultado da fórmula |
| `offense` | Ataque, de 0 a 99 |
| `defense` | Defesa, de 0 a 99 |
| `speed` | Velocidade, de 0 a 99 |
| `performance_bonus` | Inteiro de 0 a 5, pela contagem de nocautes |
| `types` | Tipos em inglês separados por `|` |
| `roles` | Funções separadas por `|` |
| `primary_role` | Função tática principal |
| `is_apex` | `true` para exatamente um slot por momento |
| `canonical_status` | `CONFIRMED`, `INFERRED` ou `PROJECTED` |
| `source_url` | Fonte que sustenta o slot ou o time |
| `notes` | Feitos, limitações ou justificativas |

## Pesquisa mínima por momento

Confirmar antes de preencher:

1. Qual é o momento exato?
2. O confronto é 1×1, 3×3, 4×4 ou 6×6?
3. Quais Pokémon foram realmente usados?
4. Quais formas especiais existiam naquele instante?
5. Quem decidiu ou teve maior peso no confronto?
6. Há desobediência, lesão, evolução durante a batalha ou outra ressalva?
7. A fonte mostra diretamente o fato ou exige inferência?

## Critérios de aprovação do lote

- No máximo trinta momentos novos.
- Todos os momentos possuem fonte.
- Quantidade de slots coincide com `roster_size`.
- Slots começam em 1 e são contínuos.
- Mínimo de três, exceto `CANONICAL_EXCEPTION` justificado.
- Exatamente um ás por momento.
- Rating coincide com a fórmula.
- Bônus está entre 0 e 5 e segue a contagem de nocautes, com os adversários citados em `notes`.
- Função principal pertence a `roles`.
- Nenhum Pokémon posterior foi antecipado para uma era anterior.
- Projeções estão explicitamente marcadas.
- SQL ainda não foi criado.

## Depois da aprovação

Quando o usuário aprovar:

1. Alterar os status correspondentes para `APROVADO`.
2. Reexecutar o validador.
3. Mapear `trainer_moment_id` para o candidato existente ou criar o candidato ausente.
4. Gerar SQL idempotente, usando chaves estáveis e `upsert`/`on conflict` quando aplicável.
5. Nunca apagar outros treinadores ou slots fora do lote.
6. Validar o SQL contra o esquema de `supabase/migrations/`.
7. Executar a verificação remota somente depois de o usuário aplicar ou autorizar a aplicação.

