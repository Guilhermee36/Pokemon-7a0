# Supabase

A integração do front-end usa as variáveis `VITE_SUPABASE_URL` e
`VITE_SUPABASE_PUBLISHABLE_KEY`. Copie `app/.env.example` para
`app/.env.local` e preencha os valores do projeto.

O arquivo local não entra no Git. A chave `service_role` nunca deve ser usada
no navegador ou salva no repositório.

## Modelo inicial

- `trainer_candidates`: uma linha por treinador, obra e momento; registros com
  `status = approved` e `game_id` entram no jogo.
- `trainer_pokemon`: até seis vagas independentes por candidato, com atributos
  de batalha e identidade por slot. Espécies repetidas continuam independentes.

A migração em `migrations/` habilita RLS e leitura pública. Escritas pelo
navegador permanecem bloqueadas; alterações administrativas devem passar por
migrações, seed ou ambiente servidor com `service_role`.

## Verificação

```powershell
cd app
npm run db:verify
```

O comando só lê o banco, com a chave pública do jogo. Ele confere os totais, os
elencos, os lotes aprovados na curadoria e as versões que eles substituem. Se
faltar um lote, diz qual arquivo executar e termina com erro.

## Aplicar um lote no Supabase

1. Rode `npm run db:verify`. Antes do lote, a única pendência deve ser
   "Lote N ainda não foi aplicado".
2. No painel do Supabase, abra o projeto, **SQL Editor** e uma consulta nova.
3. Cole o arquivo inteiro do lote, de `begin;` a `commit;`, e clique em **Run**.
   Lote 1: `migrations/202612290001_add_ash_rosters_batch_01.sql`.
4. Rode `npm run db:verify` de novo. Deve aparecer "Banco conferido".

Se algo falhar no meio, nada é gravado. O arquivo pode ser executado de novo.

O lote 1 troca `ash-kanto` e `ash-journeys` pelas versões novas. As antigas
passam a `rejected` e continuam no banco com o elenco. Para desfazer o lote:

```sql
begin;
update public.trainer_candidates set status = 'candidate' where game_id like 'ash\_anime\_%';
update public.trainer_candidates set status = 'approved' where game_id in ('ash-kanto', 'ash-journeys');
commit;
```

## Preparar um lote novo

1. A curadoria grava um par de arquivos em `data/curation/`, terminados em
   `_roster_progress.csv` e `_roster_slots.csv`. Só momentos `APROVADO` entram.
2. Crie `tools/database/batches/lote-NN.json`, seguindo o do lote 1. Ele liga cada
   momento ao candidato do banco e informa geração, `trainerKey` e o nome da
   migração. Em `replaces` ficam as versões antigas que saem do jogo,
   com o motivo em `tools/database/seed/retiredTrainers.ts`. Em
   `inheritPassivesFrom` fica o elenco antigo que empresta as passivas. Use
   `"newCandidate": true` quando o candidato ainda não existir.
3. Formas especiais novas precisam do número do sprite em
   `tools/database/form_sprites.json`.
4. Gere e teste, a partir da raiz do projeto:

```powershell
node --experimental-strip-types tools/database/generate_curation_migration.mjs --batch 2
cd app
npm run db:seed:generate
cd ..
node tools/database/test_migrations.mjs postgresql://postgres@localhost:5432/postgres
```

O teste cria e apaga bancos temporários, por isso só aceita um PostgreSQL local.
Ele roda tudo do zero e duas vezes seguidas, e confere que o navegador não grava.

## Seed

`seed.sql` é gerado só com arquivos que estão no Git: os 1.447 candidatos de
`tools/database/seed/candidates.csv` e os elencos e versões aposentadas em
`tools/database/seed/*.ts`. Ele serve para montar um banco
novo. Em um banco existente, não muda o status de quem já está cadastrado.

O aplicativo não importa esses arquivos: em execução, treinadores e elencos são
carregados exclusivamente do Supabase.
