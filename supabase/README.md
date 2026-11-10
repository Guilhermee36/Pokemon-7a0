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

## Atualização e verificação

```powershell
cd app
npm run db:seed:generate
npm run db:verify
```

O seed é gerado a partir da planilha inspecionada e do catálogo jogável
preservado em `tools/database/seed/`. O aplicativo não importa esses arquivos:
em execução, treinadores e elencos são carregados exclusivamente do Supabase.

