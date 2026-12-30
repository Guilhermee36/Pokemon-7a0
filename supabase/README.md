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
- `campaign_runs`: uma linha por campanha terminada, com time, partidas e
  conquistas. Cada jogador só lê e inclui as próprias linhas.

As migrações habilitam RLS. O catálogo tem leitura pública e escritas pelo
navegador bloqueadas; alterações administrativas devem passar por
migrações, seed ou ambiente servidor com `service_role`.

## Verificação

```powershell
cd app
npm run db:verify
```

O comando só lê o banco, com a chave pública do jogo. Ele confere os totais, os
elencos, os lotes aprovados na curadoria e as versões que eles substituem. Se
faltar um lote, diz qual arquivo executar e termina com erro. A linha "Histórico
de partidas" diz se ele está ligado ou o que falta; ela não gera erro, porque o
jogo funciona sem o histórico.

## Ligar o histórico de partidas

Não depende de nenhum lote e pode ser feito antes ou depois deles.

1. No painel do Supabase, abra **SQL Editor** e uma consulta nova. Cole
   `migrations/202612290002_create_campaign_runs.sql` inteiro e clique em **Run**.
2. Abra **Authentication**, a página dos provedores de login
   (<https://supabase.com/dashboard/project/_/auth/providers>), ligue **Allow
   anonymous sign-ins** e salve. **Allow new users to sign up** também precisa
   estar ligado.
3. Rode `npm run db:verify`. Deve aparecer "Histórico de partidas: ligado."

O jogo cria um jogador anônimo na primeira campanha terminada, sem pedir
cadastro. O histórico fica preso àquele navegador: limpar os dados dele ou trocar
de aparelho começa um histórico novo. Os resultados vêm do navegador, então não
servem de prova para um ranking.

O Supabase aceita, por padrão, 30 logins anônimos por hora em cada IP e não apaga
jogadores antigos sozinho. Antes de publicar o jogo, avalie ligar o CAPTCHA, que
também exige mudança no jogo.

Para parar todas as gravações sem perder nada:

```sql
revoke insert on public.campaign_runs from authenticated;
```

Para voltar a gravar, execute a migração do histórico de novo.

## Aplicar um lote no Supabase

1. Rode `npm run db:verify`. Antes do lote, a única pendência da lista deve ser
   "Lote N ainda não foi aplicado".
2. No painel do Supabase, abra o projeto, **SQL Editor** e uma consulta nova.
3. Cole o arquivo inteiro do lote, de `begin;` a `commit;`, e clique em **Run**.
   Lote 1: `migrations/202612290001_add_ash_rosters_batch_01.sql`.
   Lote 2: `migrations/202612290003_add_rosters_batch_02.sql`.
   Lote 3: `migrations/202612290004_add_rosters_batch_03.sql`.
   Lote 4: `migrations/202612290005_add_rosters_batch_04.sql`.
   Lote 5: `migrations/202612290006_add_rosters_batch_05.sql`.
   Lote 6: `migrations/202612290008_add_rosters_batch_06.sql`.
   Lote 7: `migrations/202612300001_add_rosters_batch_07.sql`.
   Lote 8: `migrations/202612300003_add_rosters_batch_08.sql`.
   Lote 9: `migrations/202612300004_add_rosters_batch_09.sql`.
   Lote 10: `migrations/202612300005_add_rosters_batch_10.sql`.
   Lote 11: `migrations/202612300006_add_rosters_batch_11.sql`.
   Lote 12: `migrations/202612300007_add_rosters_batch_12.sql`.
   Lote 13: `migrations/202612300008_add_rosters_batch_13.sql`.
   Lote 14: `migrations/202612300009_add_rosters_batch_14.sql`.
   Lote 15: `migrations/202612300010_add_rosters_batch_15.sql`.
   Lote 16: `migrations/202612300011_add_rosters_batch_16.sql`.
   Lote 17: `migrations/202612300012_add_rosters_batch_17.sql`.
   Lote 18: `migrations/202612300013_add_rosters_batch_18.sql`.
   Lote 19: `migrations/202612300014_add_rosters_batch_19.sql`.
   Aplique os lotes em ordem.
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

Os lotes 2 a 19 não trocam ninguém. Para tirar um deles do jogo sem apagar nada,
use os identificadores do mapa em `tools/database/batches/`. Exemplo do lote 2:

```sql
update public.trainer_candidates set status = 'candidate'
where game_id in (
  'ritchie_anime_indigo_ash',
  'bugsy_anime_azalea_ash',
  'whitney_anime_goldenrod_ash',
  'norman_anime_petalburg_ash',
  'gardenia_anime_eterna_ash',
  'elesa_anime_nimbasa_ash',
  'ramos_anime_coumarine_ash',
  'drake_anime_orange_ash',
  'paul_anime_sinnoh_ash',
  'alain_anime_kalos_ash'
);
```

## Corrigir os textos das habilidades

Em um banco que já tinha elencos, execute
`migrations/202612290007_fix_passive_descriptions.sql` uma vez, da mesma forma que
um lote. Ele troca só a descrição das habilidades de suporte; os bônus não mudam.
Os textos ficam em `tools/database/seed/*.ts`, sem números: a tela já mostra o
bônus em pontos a partir do campo `value`.

## Preparar um lote novo

1. A curadoria grava um par de arquivos em `data/curation/`, terminados em
   `_roster_progress.csv` e `_roster_slots.csv`. Só momentos `APROVADO` entram.
2. Crie `tools/database/batches/lote-NN.json`, seguindo o do lote 1. Ele liga cada
   momento ao candidato do banco e informa geração, `trainerKey` e o nome da
   migração. Em `replaces` ficam as versões antigas que saem do jogo,
   com o motivo em `tools/database/seed/retiredTrainers.ts`. Em
   `inheritPassivesFrom` fica o elenco antigo que empresta as passivas. Use
   `"newCandidate": true` quando o candidato ainda não existir. O jogo reconhece o
   treinador pelo nome: use o mesmo dos momentos que ele já tem. Se o candidato
   estiver no banco com outro nome, corrija `seed/candidates.csv` e ponha o nome
   antigo em `renamedFrom`.
   Cada candidato guarda um só elenco. No segundo momento do mesmo treinador no
   mesmo jogo, use outro texto em `moment` (ex.: "Paldea — revanches dos ginásios")
   com `newCandidate`.
   Pessoas diferentes com o mesmo nome precisam de nomes diferentes
   (ex.: "Jackson" do anime e "Jackson (Pokétopia)").
3. Formas especiais novas precisam do número do sprite em
   `tools/database/form_sprites.json`. Espécies sem GIF na PokeAPI entram em
   `tools/database/static_sprites.json` e usam a imagem parada.
4. Gere e teste, a partir da raiz do projeto:

```powershell
node --experimental-strip-types tools/database/generate_curation_migration.mjs --batch 2
cd app
npm run db:seed:generate
cd ..
node tools/database/test_migrations.mjs postgresql://postgres@localhost:5432/postgres
```

O teste cria e apaga bancos temporários, por isso só aceita um PostgreSQL local.
Ele roda tudo do zero e duas vezes seguidas, confere que o navegador não altera o
catálogo e testa o histórico com dois jogadores diferentes.

## Seed

`seed.sql` é gerado só com arquivos que estão no Git: os 1.447 candidatos de
`tools/database/seed/candidates.csv` e os elencos e versões aposentadas em
`tools/database/seed/*.ts`. Ele serve para montar um banco
novo. Em um banco existente, não muda o status de quem já está cadastrado.

O aplicativo não importa esses arquivos: em execução, treinadores e elencos são
carregados exclusivamente do Supabase.
