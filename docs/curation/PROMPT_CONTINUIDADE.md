# Prompt para continuar a curadoria

Copie o texto abaixo para outra IA que tenha acesso ao repositório.

```text
Você está continuando a curadoria de times do projeto Pokémon 7a0.

Antes de agir, leia integralmente:
- docs/curation/PROTOCOLO_TIMES_TREINADORES.md
- docs/design/Definicoes_Consolidadas_Pokemon_7a0.md
- docs/design/AUDITORIA_PROJETO.md
- todos os pares data/curation/*_roster_progress.csv e *_roster_slots.csv

Execute `node tools/catalog/validate_roster_curation.mjs` para confirmar o estado inicial.

A partir do lote 5, trabalhe em lotes de até trinta treinador-momentos, dos jogos principais, do anime ou de spin-offs (os dois últimos desde o lote 14). Os atributos partem da fórmula descrita no protocolo e são revistos um a um. Pesquise cada momento e use fontes específicas. Prefira times realmente usados em batalhas completas. Mantenha no mínimo três Pokémon, salvo exceção canônica documentada. Não antecipe Pokémon de eras posteriores. Separe claramente CANONICAL, INFERRED e PROJECTED.

Calcule o rating com:
rating = arredondar(0,40 × offense + 0,35 × defense + 0,25 × speed) + performance_bonus
O bônus é 1 por nocaute na batalha registrada (nocaute duplo conta), mais 1 para quem vence o duelo decisivo, com máximo de 5. Em batalha de jogo e em campanha montada de vários episódios, o bônus é 0. Cite os adversários vencidos nas notas.

Use apenas as funções Ofensivo, Defensivo, Veloz e Suporte. Cada momento deve ter exatamente um ás. Crie o par lote_NN_roster_progress.csv e lote_NN_roster_slots.csv, gere a planilha com tools/catalog/build_roster_workbook.py e execute novamente o validador.

Não gere SQL antes da aprovação explícita do usuário. Entregue primeiro os momentos propostos, suas escalações e os ratings para revisão.

Estado atual: o lote 1 contém dez momentos de Ash Ketchum, todos APROVADOS, e aplicados no banco. O lote 2 contém dez momentos de outros treinadores, todos APROVADOS em 29/12/2026 e aplicados. O lote 3 contém dez momentos APROVADOS em 29/12/2026 e aplicados. O lote 4 também contém dez momentos APROVADOS em 29/12/2026, e aplicados. O lote 5 contém trinta momentos APROVADOS em 29/12/2026 e aplicados. O lote 6 contém dezoito momentos APROVADOS em 29/12/2026 e aplicados. O lote 7 contém trinta momentos APROVADOS em 30/12/2026 e aplicados. O lote 8 contém trinta momentos APROVADOS em 30/12/2026, e aplicados. O lote 9 contém trinta momentos APROVADOS em 30/12/2026 e aplicados. O lote 10 contém trinta momentos APROVADOS em 30/12/2026 e aplicados. Os lotes 11, 12 e 13 contêm 30, 27 e 28 momentos APROVADOS em 30/12/2026 e aplicados. Os lotes 14 a 19 contêm 27, 26, 22, 30, 30 e 20 momentos APROVADOS em 30/12/2026, ainda não aplicados no banco.
```

