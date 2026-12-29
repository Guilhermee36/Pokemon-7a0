# Aplicativo Pokémon 7a0

A interface e as regras do jogo, em React, TypeScript e Vite. Para instalar e abrir
pela primeira vez, siga o [`README.md`](../README.md) da raiz.

## Comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | Abre o jogo no computador, com atualização automática |
| `npm test` | Roda os testes das regras e dos dados |
| `npm run lint` | Procura erros comuns no código |
| `npm run build` | Confere os tipos e gera a versão final em `dist/` |
| `npm run preview` | Abre a versão gerada em `dist/` |
| `npm run db:verify` | Confere o Supabase, sem alterar nada |
| `npm run db:seed:generate` | Gera de novo o `supabase/seed.sql` |

## Organização do código

- `src/App.tsx`: fluxo entre as telas.
- `src/screens/`: uma tela por arquivo.
- `src/components/`: peças usadas pelas telas.
- `src/engine/`: sorteio, draft, duelos, desempate, campanha e IA. As telas não têm
  regra própria. Os pesos ficam em `engine/config.ts`.
- `src/data/`: leitura dos treinadores e gravação do histórico no Supabase.
- `src/lib/supabase.ts`: conexão com o Supabase.
- `src/types/`: tipos compartilhados.

As regras estão explicadas em
[`docs/design/DECISOES.md`](../docs/design/DECISOES.md).

## Supabase

O jogo precisa de duas variáveis, no `.env.local` ou no serviço de hospedagem:

- `VITE_SUPABASE_URL`: endereço do projeto.
- `VITE_SUPABASE_PUBLISHABLE_KEY`: chave pública.

As duas ficam visíveis para quem abre o jogo. Isso é esperado: quem protege os dados
são as regras de acesso do banco. A chave `service_role` ignora essas regras e nunca
deve ser usada aqui.

O valor é gravado no jogo durante o `npm run build`. Se uma variável mudar, gere a
versão de novo. Sem elas o build termina, mas o jogo não abre.

O aplicativo carrega só os momentos aprovados. Se o banco não responder, aparece uma
tela de erro com a opção de tentar de novo; não há treinadores embutidos como reserva.

Ao terminar, cada campanha é gravada em `campaign_runs`, com login anônimo. Se a
gravação falhar, o jogo continua. Para ligar o histórico, siga
[`supabase/README.md`](../supabase/README.md).
