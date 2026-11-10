# Supabase

A integração do front-end usa as variáveis `VITE_SUPABASE_URL` e
`VITE_SUPABASE_PUBLISHABLE_KEY`. Copie `app/.env.example` para
`app/.env.local` e preencha os valores do projeto.

O arquivo local não entra no Git. A chave `service_role` nunca deve ser usada
no navegador ou salva no repositório.

## Modelo inicial

- `trainer_candidates`: uma linha por treinador, obra e momento.
- `trainer_pokemon`: até seis vagas independentes por candidato, permitindo
  espécies repetidas sem confundir a identidade de cada vaga.

A migração em `migrations/` habilita RLS, leitura pública e escrita somente
para usuários autenticados. Ela ainda precisa ser aplicada ao projeto Supabase
antes de importar a planilha.

