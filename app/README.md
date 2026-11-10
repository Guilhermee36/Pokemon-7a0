# Aplicativo Pokémon 7a0

Front-end do draft de seis Pokémon e da campanha de sete batalhas.

## Comandos

```powershell
npm run dev
npm test
npm run lint
npm run build
```

## Organização do código

- `src/data/`: elencos usados em tempo de execução e seleção de adversários.
- `src/engine/`: draft, IA e resolução probabilística dos duelos.
- `src/types/`: contratos de dados compartilhados.
- `src/App.tsx`: fluxo e interface da campanha.

O catálogo mestre fica em `../data/catalog/`, mas ainda não é importado automaticamente pelo aplicativo. Consulte a auditoria em `../docs/design/AUDITORIA_PROJETO.md`.

## Supabase

Copie `.env.example` para `.env.local` e configure `VITE_SUPABASE_URL` e
`VITE_SUPABASE_PUBLISHABLE_KEY`. O cliente compartilhado fica em
`src/lib/supabase.ts`; o modelo inicial do banco está em `../supabase/`.
