# Solução Conceitual TO-BE: Sistema de Gestão de Mãos Remotas (Austral Data Centers)

---

## 1. Visão Geral e Racional da Solução TO-BE

### 1.1 Objetivo e Princípios Norteadores
A solução TO-BE proposta para a **Austral Data Centers** substitui o controle informal baseado em planilhas, e-mails soltos e ordens verbais por um **fluxo centralizado, padronizado e auditável**. O objetivo central é eliminar o estouro de prazos (especialmente os 41% de atraso em emergências), erradicar intervenções em equipamentos incorretos, acabar com o atendimento a contatos não autorizados e assegurar a recuperação das 430 horas mensais que deixavam de ser faturadas.

A concepção adota a **simplicidade orientada ao caso**, fundamentada em quatro pilares de mercado:
1. **Centralização da Ingestão de Demandas**: Todo pedido (seja por Portal, E-mail ou Telefone) entra no mesmo motor de chamados, com tratamento de idioma nativo e identificação padronizada do solicitante.
2. **Triagem Assistida com "Human-in-the-Loop"**: A Inteligência Artificial atua exclusivamente como assistente de leitura e classificação preliminar (cliente, equipamento, tipo e prioridade), cabendo sempre ao analista do NOC a conferência e decisão final. Se a IA falhar ou for insegura, o fluxo segue normalmente via triagem manual.
3. **Conferência em Campo com Operação Offline**: O técnico recebe ordens estruturadas em dispositivo móvel capaz de operar sem sinal de rede dentro das salas dos data centers. Em atividades de risco, a execução é blindada por aprovação do cliente no portal e validação física de um segundo técnico no rack.
4. **Fechamento e Faturamento Integrados**: A captura mandatória de fotos (antes/depois) e dos minutos executados alimenta automaticamente o controle de franquia, dispara alertas preventivos (80% do pacote) e transmite o excedente mensal diretamente ao ERP financeiro.

### 1.2 Suposições Numeradas do Projeto (Premissas Não Explícitas)
Para assegurar rastreabilidade rigorosa sem adicionar complexidade:
- **[SUP-01] Identificação Unívoca de Contato por E-mail**: O endereço de e-mail do remetente é utilizado como chave primária de associação com a lista de contatos autorizados vinculada ao contrato do cliente.
- **[SUP-02] Catálogo de Sinônimos de Equipamentos**: O cadastro de equipamentos mantido pelo cliente no portal permite associar apelidos e nomes operacionais (ex.: "db-prod-03" e "servidor de banco principal") à identificação oficial do ativo e à sua posição física (data center, sala/cage, rack e posição U).
- **[SUP-03] Mecanismo de Pausa e Retomada de Prazo**: A contagem de tempo do SLA é interrompida no exato instante em que o sistema marca a solicitação como "Pendente de Informação" ou "Aguardando Confirmação de Risco", voltando a correr a partir do mesmo saldo de minutos assim que a resposta for registrada.
- **[SUP-04] Segundo Técnico em Cages Restritas**: Quando uma atividade de risco ocorre em cage de acesso restrito, o segundo técnico exigido para a conferência dupla também deve constar na lista de profissionais nomeados pelo cliente.
- **[SUP-05] Fila Local Temporária no App Móvel**: O aplicativo do técnico armazena localmente os registros de conferência, fotos e minutos com data e hora local do evento, transmitindo-os ao servidor central por sincronização assim que houver conectividade.

---

## 2. Processo de Negócio TO-BE (Base para Modelagem BPMN)

O processo de Mãos Remotas é modelado em nível de negócio, com atividades descritas no padrão **Verbo + Objeto**, distribuídas entre as raias (lanes) dos atores responsáveis, contemplando decisões e fluxos de exceção.

### 2.1 Atores e Raias (Lanes)
- **Solicitante / Cliente (Contato Autorizado ou Principal)**
- **Analista do NOC**
- **Técnico de Campo**
- **Segundo Técnico de Campo** (atividades de risco)
- **Coordenador do NOC**
- **Gerente de Contas**
- **Sistema de Mãos Remotas** (ações automatizadas do motor de regras/orquestrador)

### 2.2 Fluxo Sequencial de Atividades

#### Etapa 1: Ingestão e Validação de Elegibilidade
1. **Receber Solicitação**: A demanda chega por E-mail (ingestão automática), pelo Portal do Cliente (formulário estruturado) ou por Telefone (registrada manualmente pelo Analista do NOC).
2. **Verificar Autorização do Solicitante**:
   - *Caminho Normal*: O solicitante consta na lista ativa de contatos autorizados do contrato. O processo prossegue.
   - *Exceção (Solicitante Não Autorizado)*: O sistema recusa o pedido, registra o motivo da recusa na trilha de auditoria e envia notificação de alerta ao Contato Principal do cliente. O processo é encerrado.

#### Etapa 2: Triagem e Classificação
3. **Avaliar Origem e Regras de Privacidade**:
   - Se o pedido foi aberto por **telefone**, ele é direcionado imediatamente à raia do Analista do NOC para triagem manual direta.
   - Se o cliente for do **setor financeiro** e o serviço de IA contratado não garantir o não-uso de dados para treinamento, o pedido desvia diretamente para a fila de triagem manual do analista.
   - Se o serviço de IA estiver **indisponível**, o pedido desvia automaticamente para a triagem manual, mantendo a contagem do SLA ativa.
4. **Processar Pedido com IA**: Nos canais digitais elegíveis, a IA analisa o texto livre (em português, inglês ou espanhol) e sugere quatro itens: *Cliente*, *Equipamento*, *Tipo de Atividade* e *Prioridade*.
   - Caso a IA tenha incerteza sobre algum item, ela deixa o campo em branco e sinaliza para preenchimento obrigatório pelo analista.
5. **Avaliar Antecedência de Solicitação Programada**:
   - Se a atividade for do tipo *Programada* e a antecedência for inferior a 24 horas, o sistema converte a prioridade automaticamente para *Urgente* e notifica o solicitante sobre a alteração de enquadramento.
6. **Validar e Ajustar Triagem (Analista do NOC)**: O analista analisa o pedido, revisa as sugestões da IA ou preenche os dados faltantes e confirma os quatro itens. O sistema registra o que a IA sugeriu e o que o analista decidiu.
7. **Verificar Suficiência de Informações**:
   - *Exceção (Informação Faltando)*: Se não for possível identificar o equipamento ou a ação necessária, o analista devolve o pedido indicando os itens pendentes. O sistema envia a notificação ao solicitante por e-mail e portal, coloca a solicitação em estado *Pendente de Informação* e suspende a contagem do SLA. Quando o cliente responde, o SLA é retomado de onde parou e o analista revalida a triagem.

#### Etapa 3: Tratamento de Risco e Confirmação
8. **Avaliar Risco da Atividade**:
   - Atividades que envolvem desligar equipamento, remover/movimentar hardware ou desconectar cabos em produção são classificadas como *Atividade de Risco*.
   - *Fluxo de Risco*: A solicitação fica em estado *Aguardando Confirmação*, a contagem do SLA fica suspensa e uma notificação de autorização é enviada ao portal para qualquer contato autorizado do cliente.
   - Em caso de *Emergência*, a confirmação de risco pode ser fornecida via telefone ao NOC; o analista recebe a ligação, valida a identidade do contato autorizado e registra manualmente o nome do autorizador, data e hora no sistema.
   - Atividades sem risco seguem diretamente para a etapa de atribuição.

#### Etapa 4: Seleção e Atribuição do Técnico
9. **Filtrar Técnicos Elegíveis**: O sistema aplica três travas cumulativas de segurança:
   - O técnico deve estar alocado no mesmo Data Center do equipamento (SP1, SP2 ou CP1).
   - O técnico deve possuir habilitação técnica válida requerida pela atividade (elétrica, fibra óptica ou padrão).
   - Se o equipamento estiver em *Cage de Acesso Restrito*, o técnico deve constar obrigatoriamente na lista de técnicos nomeados pelo cliente.
10. **Atribuir Ordem de Execução**: O analista do NOC (ou o sistema) vincula a ordem ao técnico elegível disponível. O prazo de SLA corre até o momento em que o técnico inicia o atendimento no rack.

#### Etapa 5: Execução e Conferências em Campo
11. **Sincronizar e Acessar Ordem (Técnico de Campo)**: O técnico recebe a ordem no aplicativo móvel. O app armazena os dados localmente, permitindo visualização mesmo sem sinal de rede dentro da sala do data center.
12. **Deslocar até o Rack e Conferir Etiqueta**: O técnico localiza o rack/posição e confronta a etiqueta física do equipamento com os dados da ordem.
   - *Exceção (Divergência de Etiqueta)*: O técnico não executa a atividade. Ele registra a divergência e anexa uma foto comprobatória no aplicativo. A ordem é pausada e enviada ao Analista do NOC, que decide entre corrigir a ordem (se for erro cadastral identificável) ou cancelar o atendimento (notificando o solicitante).
13. **Realizar Conferência Dupla (se Atividade de Risco)**: Um segundo técnico qualificado se desloca até o rack e confere a etiqueta física e o número de série do equipamento diretamente em seu próprio aplicativo móvel, liberando a trava de segurança da ordem.
14. **Fotografar Estado Inicial (Foto de Antes)**: O técnico captura a foto do equipamento antes da intervenção através do aplicativo móvel.
15. **Executar Atividade Física**: O técnico realiza a intervenção necessária (troca, cabo, reset, inspeção, etc.).
16. **Fotografar Estado Final (Foto de Depois)**: O técnico captura a foto do equipamento após a intervenção.
17. **Apontar Minutos Gastos e Concluir no App**: O técnico digita o tempo real despendido na atividade e aciona o encerramento. O aplicativo valida a presença obrigatória da foto de antes, da foto de depois e dos minutos preenchidos. Caso esteja offline, os registros ficam em fila local e são sincronizados com o servidor central assim que a conexão for restabelecida.

#### Etapa 6: Encerramento, Contestação e Faturamento
18. **Notificar Encerramento e Disponibilizar Evidências**: O sistema atualiza a solicitação para *Encerrada*, envia e-mail ao solicitante com as fotos anexas e disponibiliza as evidências no portal. É disparado o contador de 2 dias úteis para contestação.
19. **Tratar Aceite ou Contestação**:
   - *Caminho Normal (Sem Contestação)*: Transcorridos 2 dias úteis sem manifestação, o sistema realiza o aceite tácito e move o chamado para *Aceita/Concluída*.
   - *Exceção (Contestação pelo Portal)*: O cliente registra contestação fundamentada pelo portal. O Coordenador do NOC recebe a pendência, analisa o histórico, fotos e relatos, e decide: se a contestação for procedente, cancela a cobrança dos minutos da atividade; se improcedente, mantém a cobrança. O cliente é formalmente notificado da decisão com a respectiva justificativa.
20. **Atualizar Saldo de Franquia de Minutos**:
   - Os minutos aprovados são debitados do pacote mensal do contrato. Se a prioridade foi *Emergencial*, os minutos são multiplicados por 2 (contagem em dobro).
   - Se o consumo acumulado no mês atingir ou ultrapassar 80% do pacote contratado, o sistema emite alerta automático por e-mail para a Gerente de Contas e para o Contato Principal do cliente.
21. **Exportar Fechamento Mensal ao ERP**: No último dia de cada mês, o sistema consolida as horas excedentes de cada contrato, aplica o arredondamento para cima em frações de 30 minutos (cada fração iniciada cobrada inteira) e transmite os lançamentos para o ERP Financeiro gerar o faturamento, sem intervenção por planilhas.
22. **Auditar Ações**: Ao longo de todo o ciclo, cada decisão (recusa de contato, ajuste de triagem, cancelamento por divergência, deferimento de contestação) é registrada no log de auditoria com autor, papel, data/hora e justificativa, disponível para consulta do Gerente de Segurança e Conformidade.

---

## 3. Modelo de Atores e Casos de Uso (Base para UML de Casos de Uso)

### 3.1 Identificação dos Atores
- **Contato Autorizado (Cliente)**: Usuário cadastrado pela empresa cliente apto a solicitar serviços, complementar informações pendentes, autorizar intervenções de risco e contestar serviços executados.
- **Contato Principal (Cliente)**: Especialização do Contato Autorizado com prerrogativas administrativas: recebe alertas de recusa de solicitantes, avisos de consumo de 80% da franquia, gerencia a lista de outros contatos autorizados e a lista de técnicos nomeados para cages exclusivas.
- **Analista do NOC**: Operador 24/7 responsável por registrar solicitações recebidas por telefone, revisar e homologar as sugestões da IA, triar manualmente solicitações complexas/bancárias, gerenciar pendências de informação e arbitrar divergências de etiquetas apontadas em campo.
- **Técnico de Campo**: Profissional operacional que consulta a fila de ordens no app móvel, valida etiquetas em campo, anexa fotos comprobatórias (antes e depois), aponta tempo de execução e atua como segundo validador em atividades de risco.
- **Coordenador do NOC**: Responsável pela gestão dos técnicos (alocação de data center, habilitações técnicas e validades) e pelo julgamento final de contestações abertas por clientes.
- **Gerente de Contas**: Responsável por cadastrar e atualizar contratos (pacote de minutos contratado, vigência e contato principal) e acompanhar clientes que atingem a faixa crítica de 80% de consumo.
- **Gerente de Segurança e Conformidade**: Perfil de auditoria que consulta o histórico imutável de decisões operacionais, logs de auditoria e repositório de fotos.
- **Atores Secundários / Sistemas Externos**:
  - *Sistema de Infraestrutura e Racks*: Fornece a topologia predial (data centers, salas, cages, racks).
  - *Serviço Externo de IA*: Realiza a interpretação de texto livre e extração de parâmetros.
  - *ERP Financeiro*: Recebe as frações de minutos excedentes para geração de cobrança.
  - *Servidor de E-mail*: Dispara notificações transacionais e recebe mensagens dos clientes.

### 3.2 Pacotes e Especificação dos Casos de Uso

#### Pacote 1: Gestão de Contratos, Cadastros e Inventário
- **UC01 - Manter Contrato e Franquia**: Gerente de Contas cadastra o contrato, vincula o cliente, define o pacote mensal de minutos e elege o Contato Principal.
- **UC02 - Gerenciar Equipe Autorizada e Técnicos de Cage**: Contato Principal inclui, altera e inativa contatos autorizados do seu contrato, e define técnicos Austral autorizados a ingressar em sua cage restrita.
- **UC03 - Manter Inventário de Equipamentos do Cliente**: Contato Autorizado cadastra e atualiza seus equipamentos no portal, informando a localização física herdada do sistema de infraestrutura e registrando apelidos/sinônimos operacionais.
- **UC04 - Manter Cadastro e Habilitações de Técnicos**: Coordenador do NOC cadastra técnicos, define o data center fixo de atuação e insere suas certificações técnicas com as respectivas datas de expiração.

#### Pacote 2: Solicitação e Triagem
- **UC05 - Abrir Solicitação de Mãos Remotas**: Contato Autorizado abre pedido pelo portal ou envia e-mail. Analista do NOC registra pedidos recebidos por telefone.
- **UC06 - Triar e Homologar Solicitação**: Analista do NOC avalia a sugestão automática fornecida pela IA (ou dados do formulário/telefone), corrige ou preenche cliente, equipamento, tipo de atividade e prioridade, registrando a decisão final.
- **UC07 - Solicitar Complementação de Dados**: Analista do NOC devolve solicitação com dados insuficientes, pausando a contagem de SLA até a resposta do solicitante.
- **UC08 - Confirmar Atividade de Risco**: Contato Autorizado aprova pelo portal a execução de atividade crítica (ou confirma por telefone em emergência, caso em que o analista registra o aval).

#### Pacote 3: Atribuição e Execução em Campo
- **UC09 - Atribuir Ordem de Execução**: Analista do NOC (ou motor de regras) vincula a ordem a um técnico compatível com o data center, com a habilitação válida exigida e com autorização para a cage (se aplicável).
- **UC10 - Executar e Registrar Ordem no Rack**: Técnico de Campo acessa a ordem no aplicativo móvel (online ou offline), confere a etiqueta, captura foto inicial, realiza a tarefa, captura foto final e digita os minutos trabalhados.
- **UC11 - Validar Divergência de Equipamento**: Técnico reporta divergência de etiqueta com foto; Analista do NOC ajusta os dados da ordem ou efetua o cancelamento.
- **UC12 - Realizar Conferência Dupla em Risco**: Segundo Técnico qualificado confere etiqueta física e número de série em seu app, liberando a ordem de risco.

#### Pacote 4: Encerramento, Contestação e Faturamento
- **UC13 - Encerrar e Disponibilizar Evidências**: Sistema consolida fotos e minutos, notifica o cliente e abre prazo de 2 dias úteis.
- **UC14 - Contestar Execução de Serviço**: Contato Autorizado impugna o atendimento pelo portal dentro do prazo estipulado.
- **UC15 - Avaliar Contestação**: Coordenador do NOC analisa o pleito do cliente e decide pela manutenção ou estorno da cobrança de minutos.
- **UC16 - Exportar Minutos Excedentes ao ERP**: Sistema calcula o consumo mensal, aplica regra de dobro em emergências, apura o excedente em blocos de 30 minutos e envia ao ERP no último dia do mês.
- **UC17 - Auditar Decisões e Conformidade**: Gerente de Segurança e Conformidade pesquisa e exporta a trilha completa de decisões, autores e evidências fotográficas.

---

## 4. Classes de Análise e Máquina de Estados (Base para UML Estrutural e Dinâmica)

### 4.1 Classes de Domínio Conceitual (Nível de Análise)
As classes refletem exclusivamente os conceitos de negócio do caso, seus atributos essenciais e suas relações/multiplicidades, sem tipos de dados de banco de dados ou detalhes de persistência:

- **Cliente**: `razaoSocial`, `cnpj`, `setorAtuacao` (ex.: financeiro). Relaciona-se com 1..* Contratos e 1..* Equipamentos.
- **Contrato**: `numeroContrato`, `pacoteMinutosMensal`, `dataInicio`, `status`. Contém 1 ContatoPrincipal, 1..* ContatosAutorizados e 0..* TecnicosNomeadosCage.
- **ContatoAutorizado**: `nome`, `email`, `telefone`, `ehPrincipal` (booleano).
- **Equipamento**: `identificadorOficial`, `numeroSerie`, `apelidos` (lista de sinônimos informados pelo cliente), `tipoEquipamento`. Possui 1 Localizacao.
- **Localizacao**: `dataCenter` (SP1, SP2, CP1), `salaOuCage`, `rack`, `posicaoU`, `ehCageRestrita` (booleano). *Nota: obtido a partir do sistema de infraestrutura da Austral.*
- **SolicitacaoMaoRemota**: `numeroProtocolo`, `dataHoraAbertura`, `canalEntrada` (E-mail, Portal, Telefone), `textoOriginal`, `idiomaDetectado`, `tipoAtividade` (Inspeção visual, Reinicialização, Troca de peça, Conexão/desconexão cabo, Movimentação equipamento, Recebimento remessa), `prioridade` (Emergencial, Urgente, Programada), `dataHoraAgendada`, `ehAtividadeRisco` (booleano), `statusAtual`, `saldoSlaMinutos`, `dataHoraUltimaMudancaSla`. Possui 1..* HistoricoDecisao, 0..* SugestaoIA e 0..1 OrdemExecucao.
- **SugestaoIA**: `clienteSugerido`, `equipamentoSugerido`, `tipoAtividadeSugerido`, `prioridadeSugerida`, `confianca`, `dataHoraSugestao`.
- **OrdemExecucao**: `codigoOrdem`, `dataHoraAtribuicao`, `dataHoraInicioAtendimento`, `dataHoraConclusao`, `minutosTrabalhados`, `statusExecucao`. Associa-se a 1 Técnico Principal, 0..1 SegundoTécnico e 2..* FotoEvidencia.
- **FotoEvidencia**: `tipoFoto` (Antes, Depois, Divergência), `dataHoraCaptura`, `localArquivoNuvem`.
- **Tecnico**: `nome`, `matricula`, `dataCenterFixo`. Possui 1..* Habilitacoes.
- **Habilitacao**: `tipoHabilitacao` (Elétrica, Fibra Óptica, Infraestrutura Geral), `dataValidade`.
- **HistoricoDecisao**: `faseDecisao`, `autorDecisao`, `papelAutor`, `dataHoraDecisao`, `descricaoAcao`, `motivoJustificativa`.

### 4.2 Máquina de Estados da Solicitação de Mãos Remotas
A solicitação percorre um ciclo de vida rigorosamente controlado por regras de negócio:

1. **Recebida**: Estado inicial assim que a mensagem chega por e-mail, portal ou telefone.
2. **Em Triagem**: A solicitação está sendo pré-analisada pela IA ou aguarda conferência do analista do NOC.
3. **Pendente de Informação**: Dados insuficientes sobre equipamento ou ação. O SLA é pausado e o cliente é notificado. Ao receber o retorno, a solicitação volta para *Em Triagem* e o SLA é retomado.
4. **Recusada**: Solicitante não consta na lista de contatos autorizados. O motivo é registrado, o contato principal é avisado e o ciclo encerra definitivamente.
5. **Aguardando Confirmação de Risco**: Identificada atividade de risco. A execução fica travada e o SLA suspenso até que um contato autorizado confirme pelo portal (ou via telefone ao NOC).
6. **Pronta para Atribuição**: Triagem validada, dados completos e autorizações concedidas. Aguardando vinculação de técnico elegível.
7. **Atribuída**: Ordem vinculada a técnico com requisitos de data center, habilitação e cage atendidos. Técnico notificado no app.
8. **Em Deslocamento**: Técnico aceitou a ordem e se desloca até o rack no data center.
9. **Em Conferência de Rack**: Técnico confere etiqueta física. Se houver divergência, transita para *Divergência Reportada*. Se for atividade de risco e a etiqueta bater, transita para *Aguardando Conferência Dupla*.
10. **Divergência Reportada**: Técnico registrou divergência com foto. O analista do NOC avalia: se retificar os dados, volta para *Em Conferência de Rack*; se for inviável, transita para *Cancelada*.
11. **Aguardando Conferência Dupla**: Segundo técnico confere etiqueta e número de série em seu próprio aplicativo móvel. Após o aval, transita para *Em Execução*.
12. **Em Execução**: Técnico captura foto de antes, executa o procedimento físico, captura foto de depois e informa os minutos despendidos.
13. **Encerrada (Aguardando Aceite)**: Evidências registradas no app e sincronizadas. Cliente notificado com as fotos. Inicia-se o prazo legal de 2 dias úteis para contestação.
14. **Contestada**: Cliente abriu impugnação formal pelo portal dentro dos 2 dias úteis. Aguarda julgamento pelo Coordenador do NOC.
15. **Aceita / Concluída**: Transcorridos 2 dias úteis sem contestação ou contestação julgada improcedente. Minutos são debitados da franquia do contrato.
16. **Cancelada**: Solicitação abortada pelo cliente, por divergência de etiqueta insolúvel ou por contestação julgada procedente com cancelamento integral.

---

## 5. Estrutura de Telas e Mapa de Navegação (Nível Conceitual)

As interfaces são organizadas conceitualmente como **caixas de navegação interligadas**, estruturadas para atender às jornadas de cada perfil, sem poluição de componentes visuais ou códigos.

### 5.1 Portal do Cliente (Web)
- `[Portal - Autenticação e Seleção de Empresa]`
  - `↳ [Portal - Painel Principal (Dashboard de Demandas e Minutos)]`
    - `↳ [Portal - Nova Solicitação de Mãos Remotas]` (Seleção de equipamento via inventário ou texto livre com upload)
    - `↳ [Portal - Detalhe e Acompanhamento da Solicitação]` (Linha do tempo do SLA, status atual e histórico)
      - `↳ [Portal - Tela de Complementação de Informações]` (Acionada quando em pendência)
      - `↳ [Portal - Tela de Aprovação de Atividade de Risco]` (Acionada quando trava de risco ativa)
      - `↳ [Portal - Visualizador de Evidências e Fotos]` (Exibição lado a lado de fotos antes/depois)
      - `↳ [Portal - Formulário de Contestação de Atendimento]` (Habilitado por até 2 dias úteis após encerramento)
    - `↳ [Portal - Gestão do Inventário de Equipamentos]` (Mapeamento de ativos, racks e apelidos operacionais)
    - `↳ [Portal - Gestão de Contatos e Autorizações de Cage]` *(Acesso exclusivo do Contato Principal)*
    - `↳ [Portal - Extrato Mensal de Consumo de Franquia]` (Gráfico de barras de consumo e alertas preventivos)

### 5.2 Sistema Operacional do NOC (Web Desktop para Analistas e Coordenador)
- `[NOC - Painel de Controle Operacional (Kanban de Chamados 24/7)]`
  - `↳ [NOC - Fila de Triagem de Novas Solicitações]`
    - `↳ [NOC - Mesa de Triagem e Análise de IA]` (Comparativo entre texto recebido, sugestões da IA e campos a homologar)
    - `↳ [NOC - Registro de Solicitação Telefônica]` (Abertura assistida para chamados de voz)
  - `↳ [NOC - Central de Atribuição de Ordens]` (Visão de técnicos disponíveis, matriz de habilitações e regras de cages)
  - `↳ [NOC - Tratador de Divergências de Campo]` (Análise de fotos de etiquetas incorretas enviadas pelos técnicos)
  - `↳ [NOC - Julgamento de Contestações]` *(Acesso exclusivo do Coordenador do NOC)*
  - `↳ [NOC - Gestão de Técnicos e Habilitações]` *(Acesso exclusivo do Coordenador do NOC)*
  - `↳ [Módulo de Segurança - Auditoria de Decisões]` *(Acesso do Gerente de Conformidade: busca por protocolo, autor e data)*
  - `↳ [Módulo Comercial - Gestão de Contratos e Franquias]` *(Acesso do Gerente de Contas)*

### 5.3 Aplicativo Móvel de Campo (Mobile para Técnicos - Operação Online/Offline)
- `[App - Fila de Ordens de Serviço do Técnico]`
  - `↳ [App - Detalhe da Ordem e Instruções do Rack]` (Dados do equipamento, cage, rack, posição U e checklist da atividade)
    - `↳ [App - Validador de Etiqueta e Registro de Divergência]` (Captura de foto de etiqueta divergente para envio ao NOC)
    - `↳ [App - Validação de Segundo Técnico para Risco]` (Leitura e confirmação de número de série por colega habilitado)
    - `↳ [App - Execução do Procedimento e Captura Obrigatória]` (Travas de captura: Botão Foto Antes -> Ação -> Botão Foto Depois -> Apontamento de Minutos)
    - `↳ [App - Resumo de Encerramento e Fila de Sincronização]` (Sinalização de dados salvos localmente e status de envio ao servidor)

---

## 6. Requisitos Não-Funcionais (RNF) Verificáveis

Todos os requisitos não-funcionais foram especificados segundo o padrão formal: **Propriedade, Métrica, Valor e Condição**.

- **[RNF-01] Alta Disponibilidade da Operação**:
  - *Propriedade*: Disponibilidade mensal do sistema.
  - *Métrica*: Tempo total acumulado de indisponibilidade não programada por mês civil.
  - *Valor*: Máximo de 45 minutos por mês (equivalente a 99,9% de disponibilidade operacional).
  - *Condição*: Em operação contínua 24 horas por dia, 7 dias por semana.
- **[RNF-02] Operabilidade em Modo Desconectado (Offline)**:
  - *Propriedade*: Tolerância à perda de sinal de rede no aplicativo móvel.
  - *Métrica*: Porcentagem de funcionalidades de consulta, validação de rack, fotos e apontamento executáveis sem rede.
  - *Valor*: 100% das etapas de campo executáveis em modo offline, com sincronização automática em até 60 segundos após restabelecimento de conectividade.
  - *Condição*: Durante a atuação do técnico em salas subterrâneas ou blindadas de data center.
- **[RNF-03] Desacoplamento e Intercambialidade do Provedor de IA**:
  - *Propriedade*: Portabilidade da camada de inteligência artificial.
  - *Métrica*: Esforço de código e tempo necessário para substituição integral do fornecedor de IA.
  - *Valor*: Zero alterações no núcleo de negócio da aplicação, restrito exclusivamente à reconfiguração de um componente adaptador em tempo inferior a 8 horas de trabalho.
  - *Condição*: Caso a Austral decida migrar de parceiro ou modelo de IA sem descontinuar a operação.
- **[RNF-04] Privacidade e Proteção de Dados do Setor Financeiro**:
  - *Propriedade*: Conformidade de dados sensíveis.
  - *Métrica*: Número de solicitações de clientes do setor financeiro transmitidas para fornecedores de IA que utilizam dados de clientes para treinamento de modelos.
  - *Valor*: Exatamente 0 (zero) solicitações.
  - *Condição*: Clientes com flag "setor financeiro" ativado no contrato; na ausência de garantia contratual explícita da IA, o desvio para triagem manual deve ser automático e obrigatório.
- **[RNF-05] Rastreabilidade e Auditoria Contínua de Decisões**:
  - *Propriedade*: Auditabilidade de eventos do sistema.
  - *Métrica*: Índice de cobertura de registros de decisões operacionais contendo identificador do autor, perfil, data/hora e justificativa.
  - *Valor*: 100% das decisões registradas e retidas em trilha imutável por no mínimo 5 anos.
  - *Condição*: Para toda recusa de contato, alteração de triagem, cancelamento por divergência, liberação de risco e decisão sobre contestação.
- **[RNF-06] Retenção e Integridade do Acervo Fotográfico**:
  - *Propriedade*: Durabilidade de evidências digitais.
  - *Métrica*: Prazo de retenção de fotos antes/depois e taxa de perda de evidências em contestações.
  - *Valor*: Retenção garantida por 5 anos, com taxa de perda de 0% dos arquivos vinculados a ordens encerradas.
  - *Condição*: Armazenamento em repositório seguro com redundância geográfica.
- **[RNF-07] Desempenho da Triagem Automatizada**:
  - *Propriedade*: Tempo de processamento da IA.
  - *Métrica*: Tempo decorrido entre o recebimento da solicitação digital e a disponibilização dos campos sugeridos ao analista do NOC.
  - *Valor*: Inferior a 5 segundos para 95% das solicitações.
  - *Condição*: Em requisições nos idiomas português, inglês e espanhol com textos de até 2.000 caracteres.

---

## 7. Critérios de Aceite em Formato BDD (Cenários Observáveis da Seção 7)

Os critérios de aceite cobrem as **12 situações aprovadas pela diretoria**, expressos no formato `Dado / Quando / Então`, focando estritamente em **comportamentos visíveis aos usuários e atores do processo**.

### Cenário 1: Solicitante Não Autorizado (Seção 7.1)
- **Dado** que uma mensagem de solicitação é recebida pelo sistema com remetente não cadastrado na lista de contatos autorizados do contrato,
- **Quando** o motor de elegibilidade processa o pedido,
- **Então** o sistema exibe o pedido como "Recusado" na fila de auditoria indicando o motivo "Contato não autorizado", e o Contato Principal do cliente recebe um e-mail de notificação informando a tentativa de acionamento indevido.

### Cenário 2: Informação Faltando e Suspensão de SLA (Seção 7.2)
- **Dado** que o analista do NOC identifica que o pedido não contém a identificação do equipamento ou a ação necessária,
- **Quando** o analista clica em "Solicitar Complemento" especificando os itens em falta,
- **Então** a solicitação assume o status "Pendente de Informação", o cronômetro do SLA tem sua contagem congelada no valor atual, e o solicitante recebe e-mail e alerta no portal detalhando exatamente as pendências a responder.

### Cenário 3: Sugestão da IA e Homologação Obrigatória (Seção 7.3)
- **Dado** que um pedido digital em inglês, espanhol ou português é ingerido pelo sistema,
- **Quando** o analista do NOC abre a tela de triagem,
- **Então** o analista visualiza os campos Cliente, Equipamento, Tipo de Atividade e Prioridade pré-preenchidos como "Sugestão da IA", permitindo que o analista altere qualquer valor antes de clicar em "Confirmar Triagem", ficando gravadas as sugestões originais e a decisão final do analista.

### Cenário 4: Incerteza da IA na Identificação (Seção 7.4)
- **Dado** que o serviço de IA analisa um pedido e não possui grau de certeza sobre a identificação do equipamento,
- **Quando** a solicitação é disponibilizada na fila do NOC,
- **Então** o campo Equipamento é apresentado em branco com um alerta visual "Preenchimento Obrigatório pelo Analista", impedindo a liberação da ordem sem a definição manual do ativo.

### Cenário 5: Serviço de IA Fora do Ar (Seção 7.5)
- **Dado** que o provedor externo de IA está inacessível ou retorna falha de comunicação,
- **Quando** uma nova solicitação digital é recebida,
- **Então** o pedido é inserido diretamente na fila de triagem manual do analista sem exibição de sugestões, o cronômetro de SLA corre normalmente sem interrupção e nenhum chamado é perdido ou descartado.

### Cenário 6: Proteção de Dados para Clientes do Setor Financeiro (Seção 7.6)
- **Dado** que uma solicitação pertence a um cliente marcado com a regra de "Setor Financeiro" e o provedor de IA ativo não possui cláusula contratual que vete o treinamento de modelos com dados de entrada,
- **Quando** a solicitação é processada pelo sistema,
- **Então** o texto do pedido não é enviado ao serviço de IA e a solicitação é encaminhada imediatamente para a triagem manual do analista do NOC com aviso visual de "Privacidade Financeira".

### Cenário 7: Travamento de Atividade de Risco e Confirmação (Seção 7.7)
- **Dado** que uma solicitação envolve desligamento de servidor, remoção física ou desconexão de cabo de produção,
- **Quando** o analista do NOC conclui a triagem categorizando-a como atividade de risco,
- **Então** a ordem de execução fica bloqueada para atribuição com o status "Aguardando Confirmação", a contagem do SLA é suspensa, e uma solicitação de autorização é enviada ao portal para aprovação formal por um contato autorizado.

### Cenário 8: Seleção de Técnico com Tripla Trava de Elegibilidade (Seção 7.8)
- **Dado** que uma solicitação aprovada refere-se a uma intervenção de fibra óptica em cage de acesso restrito no data center SP1,
- **Quando** o analista do NOC acessa a lista de atribuição de técnicos,
- **Então** o sistema exibe apenas técnicos alocados em SP1 que possuam a certificação de "Fibra Óptica" dentro da data de validade e que estejam expressamente cadastrados na lista de técnicos nomeados pelo cliente para aquela cage restrita.

### Cenário 9: Divergência de Etiqueta e Validação Dupla no Rack (Seção 7.9)
- **Dado** que o técnico chega ao rack e constata que a etiqueta do servidor físico é diferente da indicada na ordem de serviço,
- **Quando** o técnico aciona o botão "Reportar Divergência" e anexa a foto da etiqueta física no app móvel,
- **Então** a execução é bloqueada no aplicativo, o chamado é sinalizado no painel do NOC com a foto da divergência, e o analista decide entre corrigir os dados da ordem ou efetuar o cancelamento da ordem com notificação ao solicitante.

### Cenário 10: Encerramento com Fotos e Gestão de Contestações (Seção 7.10)
- **Dado** que o técnico concluiu a intervenção física no rack,
- **Quando** o técnico tenta finalizar o atendimento no aplicativo móvel,
- **Então** o sistema só permite a conclusão após o envio obrigatório da Foto de Antes, da Foto de Depois e do registro numérico dos minutos gastos, enviando imediatamente as fotos ao cliente e abrindo o prazo de contestação de 2 dias úteis no portal.

### Cenário 11: Gestão de Franquia de Minutos e Alerta Preventivo (Seção 7.11)
- **Dado** que uma solicitação emergencial gastou 30 minutos de trabalho em campo,
- **Quando** a ordem é encerrada e aceita no sistema,
- **Então** o sistema debita 60 minutos (tempo dobrado por ser emergência) do saldo do pacote mensal do cliente, e caso o saldo acumulado atinja ou supere 80% da franquia contratada, um e-mail de alerta automático é emitido simultaneamente à Gerente de Contas e ao Contato Principal do cliente.

### Cenário 12: Reclassificação de Agendamento Programado com Baixa Antecedência (Seção 7.12)
- **Dado** que um cliente solicita uma atividade do tipo "Programada" indicando uma data/hora de execução para dali a 14 horas (menos de 24 horas de antecedência),
- **Quando** o sistema valida os dados temporais do formulário,
- **Então** a solicitação é convertida automaticamente para a prioridade "Urgente", o prazo de SLA de início em até 1 hora passa a vigorar a partir da aprovação da triagem, e um comunicado é enviado ao solicitante informando o reenquadramento por descumprimento do prazo mínimo de antecedência.

---

## 8. Arquitetura Conceitual em Blocos (Base para a Questão 6)

A arquitetura de software é estruturada em blocos funcionais de responsabilidade clara, delimitando com precisão a **Fronteira do Sistema de Gestão de Mãos Remotas da Austral** e as interfaces com sistemas externos e legados, atendendo estritamente aos requisitos não-funcionais estabelecidos.

### 8.1 Fronteira do Sistema e Componentes Internos
Dentro da fronteira do novo sistema Austral operam oito componentes modulares:

1. **Portal Web do Cliente (UI/Frontend)**: Aplicação web responsiva para clientes. Provê autenticação, abertura de chamados, gestão de inventário e contatos, aprovação de risco, acompanhamento de SLA e registro de contestações. Comunica-se com o backend via **HTTPS/REST**.
2. **App Móvel de Campo (Mobile Técnico)**: Aplicativo instalado nos smartphones dos técnicos de campo. Possui módulo de banco de dados/cache local para suportar a **Operação Offline [RNF-02]**, garantindo conferência de rack, captura de fotos e apontamento de minutos sem conexão. Sincroniza dados com o backend via **HTTPS/REST** com protocolo de retry/fila local.
3. **Módulo de Gestão Operacional do NOC (UI/Frontend Desktop)**: Interface web para analistas e coordenadores gerenciarem a fila kanban 24/7, homologarem a triagem da IA, registrarem chamados de telefone e julgarem contestações. Comunica-se via **HTTPS/REST**.
4. **Módulo de Orquestração de Chamados e Regras de Negócio (Core Backend)**: Motor central da aplicação. Gerencia os estados do ciclo de vida das solicitações, controla prazos e suspensões de SLA, aplica as travas de prioridade programada (<24h) e dobra de emergência, e coordena os fluxos de trabalho.
5. **Componente Adaptador de Inteligência Artificial (AI Adapter / Port)**: Camada de isolamento e tradução (*Adapter Pattern*) que atende ao **[RNF-03]**. Isola as especificidades de comunicação com provedores externos de IA. Implementa a validação da regra de clientes bancários **[RNF-04]**, direcionando para manual quando a IA for incompatível com a política de privacidade. Comunica-se com o serviço externo via **HTTPS/REST**.
6. **Módulo de Gestão de Contratos, Minutos e Alocação**: Gerencia as franquias mensais, processa o débito de minutos (simples ou em dobro), monitora o limiar de 80% para disparo de alertas e aplica as travas de elegibilidade do técnico (data center, validade de certificação e autorização de cage).
7. **Módulo de Repositório de Evidências (Gerenciador de Fotos)**: Gerencia o upload, indexação e vínculo de fotos antes/depois e de divergência, comunicando-se com o armazenamento em nuvem para garantir a retenção legal por 5 anos **[RNF-06]**.
8. **Módulo de Auditoria e Conformidade**: Intercepta e persiste de forma append-only todos os eventos de decisão humana e automática (autor, perfil, data/hora, motivo), satisfazendo o **[RNF-05]** para auditoria do Gerente de Conformidade.

### 8.2 Sistemas Externos (Fora da Fronteira do Sistema)
- **Sistema de Infraestrutura Predial e Racks (Austral Legado)**: Sistema corporativo pré-existente que conhece a estrutura física de data centers, salas, cages e racks. O novo sistema consulta essa base via **HTTPS/REST** para validar posições físicas informadas pelos clientes.
- **Provedor Externo de Inteligência Artificial**: Serviço terceiro na nuvem responsável por processar linguagem natural nos idiomas PT, EN e ES e extrair parâmetros de triagem. Acessado via **HTTPS/REST** através do AI Adapter.
- **ERP Financeiro Corporativo**: Sistema pré-existente responsável pelo faturamento e emissão de notas fiscais. Recebe no último dia do mês o arquivo/lote com as frações de 30 minutos excedentes via **HTTPS/REST (ou transferência de arquivo seguro SFTP)**, eliminando o uso de planilhas manuais.
- **Servidor de E-mail / Mensageria Corporativa**: Serviço corporativo de correio eletrônico. O novo sistema conecta-se a ele via **IMAP/REST** para ingestão automática de solicitações e via **SMTP/REST** para envio de notificações, alertas de 80% e avisos de contestação.

### 8.3 Rastreabilidade entre Arquitetura e Requisitos Não-Funcionais
- **Alta Disponibilidade <= 45 min/mês [RNF-01]**: Componentes do Core Backend desacoplados e hospedados com contingência operacional para operação ininterrupta 24/7.
- **Operação Offline no App [RNF-02]**: Viabilizada pelo motor de sincronização assíncrona local no App Móvel do Técnico, que retém fotos e ordens durante o trânsito em salas blindadas.
- **Intercambialidade de Fornecedor de IA [RNF-03]**: Garantida pela implementação do Componente Adaptador de IA (*AI Adapter*), garantindo que trocas de fornecedor não afetem o motor central de chamados.
- **Proteção de Dados Bancários [RNF-04]**: Garantida por filtro interceptor no Core Backend que desvia solicitações de clientes do setor financeiro para triagem manual quando o fornecedor de IA não atender às restrições contratuais de treino.
- **Rastreabilidade e Log de Decisões [RNF-05]**: Assegurada pelo Módulo de Auditoria e Conformidade, que grava eventos em repositório dedicado com consulta unificada.
- **Retenção de Fotos por 5 Anos [RNF-06]**: Garantida pelo Módulo de Repositório de Evidências integrado a armazenamento seguro em nuvem.
- **Triagem em até 5 segundos [RNF-07]**: Suportada pelo processamento assíncrono do AI Adapter logo na ingestão do pedido.

---

## 9. Síntese de Coerência entre as Questões da Avaliação

| Elemento do Projeto | Como é tratado no BPMN (Negócio) | Como é tratado na UML (Análise) | Como é tratado nas Telas | Como é tratado nos RNFs / BDD | Como é tratado na Arquitetura |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Triagem por IA** | Atividade "Classificar com IA" seguida de "Revisar Triagem" pelo Analista | Caso de Uso `UC06`; Classe `SugestaoIA` ligada a `SolicitacaoMaoRemota` | Tela do NOC exibe sugestões da IA lado a lado com campos editáveis | Cenário 3 e 4 do BDD; [RNF-03] e [RNF-07] | Componente `AI Adapter` comunicando via HTTPS/REST com serviço de IA |
| **Atividade de Risco** | Gateway de decisão de risco; atividade "Aprovar Risco" pelo Contato Autorizado | Atributo `ehAtividadeRisco`; estado `Aguardando Confirmação` | Tela no Portal para aprovação formal de risco com 1 clique | Cenário 7 do BDD; suspensão de SLA observável | Validação no `Core Backend`; trava de liberação no `Módulo de Orquestração` |
| **Operação de Campo** | Atividades com fotos obrigatórias e validação de etiqueta no rack | Classes `OrdemExecucao`, `FotoEvidencia`, `Tecnico`, `Habilitacao` | Telas do App Móvel com modo de captura e exibição de divergência | Cenário 9 e 10 do BDD; [RNF-02] (App 100% offline em sala) | `App Móvel` com banco de dados local sincronizando via HTTPS/REST |
| **Dupla Conferência** | Raia "Segundo Técnico" executando "Conferir Etiqueta e Serial" | Associação de `OrdemExecucao` com segundo `Tecnico`; estado `Aguardando Conferência Dupla` | Tela específica de validação no App do colega | Cenário 9 do BDD | Regra de validação cruzada no `Core Backend` |
| **Franquia e Faturamento** | Atividade "Debitar Minutos (2x se emergencial)" e "Exportar para ERP" | Classes `Contrato`, `Cliente`, `HistoricoDecisao`; atributos de minutos | Painel de Consumo no Portal e alerta visual de 80% | Cenário 11 do BDD; frações de 30 minutos arredondadas | `Módulo de Contratos e Minutos` comunicando com o `ERP Financeiro` |
| **Auditoria** | Atividade de log contínuo em cada decisão humana ou automática | Classe `HistoricoDecisao` associada a cada mudança de estado | Tela do Gerente de Segurança para consulta de trilha | Cenário 1 e 5 do BDD; [RNF-05] (retenção de 100% por 5 anos) | `Módulo de Auditoria e Conformidade` gravando logs estruturados |
