# Auditoria do projeto Pokémon 7a0

Data da revisão: 26 de outubro de 2026.

## Resumo executivo

O protótipo está funcional e a base tem boa variedade temática, mas ainda não representa um catálogo exaustivo do universo definido pelo diagrama. A principal divergência arquitetural é que o catálogo de 84 registros não alimenta o jogo: o front-end possui somente 14 treinadores/momentos escritos manualmente em TypeScript.

A seleção de espécies repetidas foi corrigida. Cada vaga de um roster agora possui identidade própria, permitindo, por exemplo, selecionar separadamente os três Dragonites do Lance sem permitir que a mesma vaga seja escolhida duas vezes.

O sorteio de adversários também foi corrigido para usar a média de rating do roster. A regra anterior usava a existência de um único Pokémon dentro de uma faixa e permitia campeões em fases precoces.

## O que existe hoje

### Aplicativo

- 14 treinadores/momentos carregados em tempo de execução.
- 7 treinadores/momentos de elite ou protagonistas em `trainers.ts`.
- 7 registros adicionais em `expandedTrainers.ts`.
- 5 formações, dois modos de batalha e três dificuldades.
- Duelo probabilístico com rating, ataque/defesa, velocidade, posição, tipo, suporte, fadiga e redundância.

### Catálogo mestre

- 84 registros no JSON e 84 na CSV.
- Nenhum ID duplicado e nenhuma divergência de IDs entre JSON e CSV.
- Distribuição por categoria:
  - 19 vilões.
  - 13 antagonistas/rivais.
  - 13 campeões, contando `Campeão` e `Campeão & Elite 4`.
  - 12 NPCs famosos.
  - 10 membros de equipe vilã.
  - 6 protagonistas.
  - 6 líderes de ginásio.
  - 5 NPCs genéricos de rota.
- Distribuição por tier: 19 no Tier 1, 20 no Tier 2 e 45 no Tier 3.

## Cobertura do diagrama Mermaid

As cinco famílias de mídia do diagrama aparecem no catáogo: jogos principais, anime, filmes, especiais e spin-offs. As oito chaves também têm ao menos um representante, considerando `Campeão & Elite 4` como campeão.

Isso representa cobertura da taxonomia, não completude canônica. O termo “exaustivo” deve ser removido até existir uma matriz explícita `mídia/conteúdo × categoria` com critérios de inclusão e controle de lacunas.

### Lacunas evidentes

- Somente seis líderes de ginásio estão catalogados: Brock, Misty, Whitney, Korrina, Raihan e Larry. Não são todos os líderes das gerações 1 a 9.
- A cobertura de vilões é ampla, mas seletiva. Há chefes importantes por geração, porém não todos os administradores, comandantes e tipos de recruta; por exemplo, existe recruta Magma, mas não um recruta Aqua.
- Filmes, especiais e spin-offs usam amostras, não a lista completa indicada pelo escopo textual do gerador.
- O aplicativo expõe apenas uma fração dos 84 registros e não tem as oito categorias como metadado executável.

## Inconsistências da planilha

A regra publicada define Tier 1 com 3 a 4 Pokémon, Tier 2 com 4 a 6 e Tier 3 obrigatoriamente com 6. Quatorze registros violam essa regra:

- Tier 3: Cyrus (5), Benga (3), Lysandre (4), AZ (4), Lusamine (5), Chairman Rose (5), Professor Friede (2), Mewtwo do Filme 1 (5), Máscara de Ferro (3), Sir Aaron (2), Zinnia de Evolutions (5) e Príncipe Lear (3).
- Tier 2: Larry (3) e Amethio (2).

Não é recomendável preencher artificialmente times canônicos apenas para satisfazer a regra. A solução mais limpa é separar `roster_canônico` de `roster_jogável` ou permitir exceções documentadas por tipo de mídia.

## Avaliação de balanceamento

O balanceamento ainda não pode ser considerado validado. Existe apenas um log de campanha, sem seed reproduzível e sem volume estatístico.

No log revisado, o jogador venceu quatro das sete partidas, mas perdeu a semifinal e ainda disputou e venceu a final. Isso revela uma inconsistência maior do fluxo: derrotas eliminatórias não interrompem a campanha.

Outros sinais relevantes:

- Vantagem de tipo vale 15 pontos por combinação e pode chegar a 30. Uma diferença de 10 pontos de rating vale apenas 4,5. Tipagem domina rating e frequentemente também os atributos combinados.
- O quadro de tipos considera somente vantagens ofensivas. Não modela resistências, imunidades nem STAB, então confrontos como Elétrico contra Ground podem ficar conceitualmente errados.
- Passivas do jogador dependem do slot de suporte da formação. Passivas do oponente dependem apenas do papel primário e percorrem o roster inteiro, inclusive fora do trio escalado. Os dois lados seguem regras diferentes.
- Em partidas de três, suportes no banco do jogador também podem beneficiar o trio porque o bônus é calculado sobre os seis antes da escalação.
- O desempate adiciona um ponto aleatório sem duelo correspondente. O placar final pode mostrar quatro pontos em uma batalha de seis duelos sem explicar o critério.
- A dificuldade pode ser alterada durante a campanha, mas a escalação da IA foi calculada quando a campanha foi criada.

## Prioridades recomendadas

1. Transformar o JSON em fonte única e gerar os dados TypeScript usados pelo jogo. Incluir `categoria`, `tier`, `mídia` e `momento` no contrato de `TrainerMoment`.
2. Implementar regras reais de classificação e eliminação. Uma derrota na semifinal não deve abrir a final.
3. Criar um simulador com RNG seedado e executar pelo menos 10.000 campanhas por dificuldade, formação e faixa de rating. Medir taxa de vitória por rodada, impacto marginal de cada fator e distribuição de placares.
4. Unificar a regra de suporte nos dois lados e decidir explicitamente se reservas concedem bônus.
5. Recalibrar tipagem depois das simulações. Um primeiro experimento razoável é limitar a margem líquida de tipo a ±15 e implementar imunidades/resistências antes de ajustar ratings.
6. Criar uma matriz de cobertura com uma linha por conteúdo e colunas para as oito chaves do Mermaid. Cada célula deve distinguir `completo`, `amostra intencional`, `não aplicável` e `faltante`.
7. Definir uma política de roster para personagens com menos de seis Pokémon canônicos, sem misturar fidelidade de mídia com necessidade mecânica.

## Verificação automatizada adicionada

- Teste de exemplares repetidos no draft.
- Teste de bloqueio da mesma vaga do roster.
- Teste das faixas de adversários por rodada.
- Teste de presença dos três Dragonites do Lance na faixa final.
- Script `tools/catalog/audit_catalog.mjs` para sincronismo JSON/CSV, IDs, categorias e violações de tier.
