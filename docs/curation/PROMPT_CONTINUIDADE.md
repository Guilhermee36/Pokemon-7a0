# Prompt para continuar a curadoria

Copie o texto abaixo para outra IA que tenha acesso ao repositório.

```text
Você está continuando a curadoria de times do projeto Pokémon 7a0.

Antes de agir, leia integralmente:
- docs/curation/PROTOCOLO_TIMES_TREINADORES.md
- docs/design/Definicoes_Consolidadas_Pokemon_7a0.md
- docs/design/AUDITORIA_PROJETO.md
- data/curation/ash_roster_progress.csv
- data/curation/ash_roster_slots.csv

Execute `node tools/catalog/validate_roster_curation.mjs` para confirmar o estado inicial.

Trabalhe em lotes de no máximo dez treinador-momentos. Pesquise cada momento e use fontes específicas. Prefira times realmente usados em batalhas completas. Mantenha no mínimo três Pokémon, salvo exceção canônica documentada. Não antecipe Pokémon de eras posteriores. Separe claramente CANONICAL, INFERRED e PROJECTED.

Calcule o rating com:
rating = arredondar(0,40 × offense + 0,35 × defense + 0,25 × speed) + performance_bonus
O bônus é 1 por nocaute na batalha registrada (nocaute duplo conta), mais 1 para quem vence o duelo decisivo, com máximo de 5. Cite os adversários vencidos nas notas.

Use apenas as funções Ofensivo, Defensivo, Veloz e Suporte. Cada momento deve ter exatamente um ás. Atualize os dois CSVs, gere uma planilha revisável e execute novamente o validador.

Não gere SQL antes da aprovação explícita do usuário. Entregue primeiro os dez momentos propostos, suas escalações e os ratings para revisão.

Estado atual: o lote 1 contém dez momentos de Ash Ketchum. Todos estão APROVADOS e a migração SQL foi preparada, mas ainda não aplicada no banco remoto.
```

