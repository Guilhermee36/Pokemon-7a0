# Documento Consolidado de Definições — Pokémon 7a0 (MVP)

Este documento registra todas as decisões de design, regras de gameplay e diretrizes de arquitetura técnica aprovadas para o desenvolvimento do MVP do **Pokémon 7a0**.

---

## 1. Núcleo e Filosofia do Projeto
- **Referência Principal**: Preservar o loop, estrutura funcional e o tom estatístico/competitivo do **7a0**, adaptando as entidades para o universo Pokémon.
- **Escopo do MVP**: Focado estritamente no loop principal:
  $$\text{Formação} \to \text{Draft (Treinador/Momento/Elenco)} \to \text{Encaixe em Slots} \to \text{Campanha (7 Jogos)} \to \text{Resultado}$$
- **Fora do MVP**: Modo Almanaque, Daily, Multiplayer síncrono, rankings globais, sistemas de itens/habilidades de batalha e metaprogressão narrativa por ginásios.

---

## 2. Gameplay & Regras de Draft

### 2.1 Entidades e Formas (Pergunta 1)
- **1A — Evoluções**: A espécie registrada no Momento é a padrão. As evoluções não aparecem soltas no elenco do jogador; elas ficam reservadas principalmente para o "Estado Forte" dos adversários no RNG.
- **1B — Mega Evoluções**: Formas separadas disponíveis com atributos próprios sempre que a espécie base estiver no elenco do Treinador.
- **1C — Formas Regionais e Variantes**: Entram como formas separadas com atributos próprios caso pertençam canonicamente àquele Treinador + Momento.

### 2.2 Repetições e Lendários (Pergunta 2)
- **2A — Repetição de Espécie**: **Permitida**, contanto que sejam versões contextuais diferentes (ex.: Charizard do Ash-Kanto e Charizard do Alain-XY podem jogar no mesmo time).
- **2B — Lendários / Míticos**: **Sem limite artificial**. Se o RNG sortear um Treinador/Momento que possua lendários legítimos em seu elenco, o jogador pode selecioná-los livremente.

### 2.3 Formações e Compatibilidade (Pergunta 3)
- **3A — Formações**: O jogador escolhe a formação antes de iniciar o draft, no mesmo formato do 7a0 (distribuições de 6 slots entre Ofensivo, Defensivo, Veloz, Suporte e Livre).
- **3B — Compatibilidade de Atributos**: Baseada em **faixas fixas absolutas normalizadas** (ex.: Atributo $\ge 100$ qualifica para a função).
- **3C — Função Suporte**: Atribuída **automaticamente** àqueles Pokémon que não atingem os limiares de Ofensivo, Defensivo ou Veloz.
- **3D — Encaixe nos Slots**: **Bloqueado**. Um Pokémon só pode ser colocado em um slot compatível com as suas funções ou no slot Livre.

### 2.4 Resolução de Travas no Draft (Pergunta 4)
- **4A — Trava de Draft**: Caso nenhum Pokémon do elenco caiba nos slots restantes e o jogador não tenha rerolls disponíveis, dispara-se um **RNG forçado** (apenas nessa situação extrema).
- **4B — Remanejamento de Slots**: **Permitido a qualquer momento**. O jogador pode trocar Pokémon já encaixados entre slots compatíveis para abrir espaço a novas escolhas.

### 2.5 Escalas e Rerolls (Pergunta 5)
- **5A — Escala de Rating**: **50 a 99** (estilo clássico FIFA / 7a0).
- **5B — Atributos Técnicos**: Ofensividade ($\frac{\text{Atk} + \text{SpAtk}}{2}$), Defesa ($\frac{\text{Def} + \text{SpDef}}{2}$) e Velocidade normalizados na escala **50 a 99**.
- **5C — Rerolls**: **2 Rerolls de Treinador** e **2 Rerolls de Momento** por run (4 rerolls no total).

---

## 3. Motor de Batalha & Campanha

### 3.1 Formato das Batalhas (Pergunta 6)
- **6A — Confrontos**: **Duelos 1v1 sequenciais** (Slot 1 vs Slot 1, Slot 2 vs Slot 2... até o Slot 6). O placar da partida é dado pelo total de KOs (0 a 6).
- **6B — Ordem de Entrada**: Ordem fixa dos slots (1 ao 6) definida pelo posicionamento feito pelo jogador no draft.
- **6C — Desempates**: Em caso de empate de KOs (ex.: 3x3):
  - Na fase regular e eliminatórias: confronto extra com **3 Pokémon**, onde a ordem de combate é definida por Velocidade até eliminar o time rival.
  - Na grande Final: confronto extra estendido com os **6 Pokémon de cada time**.

### 3.2 Mecânicas e Probabilidades (Pergunta 7)
- **7A — Tabela de Tipos**: **Simplificada**. Vantagem de tipo concede **+15% de chance de vitória** no duelo; desvantagem impõe **-15%**.
- **7B — Resolução do Duelo**: **Modelo probabilístico logístico**. O balanço de Rating, Ataque vs Defesa, Velocidade e Tipagem determina a probabilidade de vitória de cada duelista (ex.: 65% vs 35%), resolvida via RNG.
- **7C — Efeito do Suporte**: **Buff passivo** para o time. Cada Pokémon de Suporte presente na escalação concede um bônus percentual fixo (ex.: +3%) na probabilidade de vitória de todos os outros duelos.
- **7D — Moves, Abilities e Itens**: **Nenhum no MVP**. O foco é 100% estatístico.

### 3.3 Campanha e Adversários (Pergunta 8)
- **8A — Estrutura da Campanha**: **7 confrontos** idênticos ao 7a0:
  - 3 Jogos na Fase de Grupos
  - 4 Jogos de Mata-Mata (Oitavas, Quartas, Semifinal e Final)
- **8B — Geração de Adversários**: Gerados via sistema RNG de Treinador + Momento, garantindo sempre **6 Pokémon** no time adversário (preenchendo com Pokémon extras da pool/contexto quando o treinador canônico possuir menos de 6).
- **8C — Curva de Dificuldade**: **Escala progressiva de Rating / Nível por fase** (ex.: Grupos ~65-75, Mata-mata intermediário ~75-85, Final ~85-95+).

---

## 4. Arquitetura Técnica & Interface

### 4.1 Dados e Reprodução (Perguntas 9 e 10)
- **9A — Sementes (Seed)**: Semente determinística aplicada **apenas ao Draft** (garantindo repetibilidade de escolhas para replays e testes). Batalhas e adversários utilizam RNG em tempo de execução.
- **10A — Assets e Stats**: Extraídos da **PokeAPI** via script de carga com os sprites animados (Showdown / oficiais).
- **10B — Acervo de Treinadores e Ratings**: Armazenado em banco de dados **Supabase / PostgreSQL**, permitindo curadoria e atualizações sem recompilar o frontend.

### 4.2 Backend e Persistência (Pergunta 11)
- **11A — Usuários**: **Autenticação anônima do Supabase** (cada navegador recebe um identificador anônimo para persistência de runs, conquistas e histórico na nuvem).
- **11B — Draft em Andamento**: Persistência de draft incompleto (salvamento a cada escolha) planejada como última etapa do desenvolvimento do MVP.

### 4.3 Interface do Usuário (Pergunta 12)
- **12A — Apresentação da Batalha**: Visualizador com **animação leve de placar/eventos**, sempre acompanhado pelo botão **"Pular / Ver Resultado"**.
- **12B — Responsividade**: Layout responsivo CSS Desktop-first com suporte mobile via grade compacta e reposicionamento do cenário do time.

---

## 5. Validação do MVP (Pergunta 13)
- Conclusão fluida do ciclo: Escolher formação $\to$ Draftar 6 Pokémon $\to$ Simular 7 partidas $\to$ Tela de Resultados e Estatísticas.
- Balanceamento das taxas de vitória e funcionamento pleno dos 5 critérios de sucesso (Campeão, Invicto, 7 Vitórias, Run Perfeita, Saldo de KOs).
