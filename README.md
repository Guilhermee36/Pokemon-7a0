# Pokémon 7a0

Protótipo de draft estratégico e campanha probabilística com treinadores de diferentes mídias de Pokémon.

## Estrutura

- `app/`: aplicação React + TypeScript e regras executáveis do jogo.
- `data/catalog/`: fonte de curadoria em JSON e suas projeções CSV/Markdown.
- `tools/catalog/`: geração, exportação e auditoria do catálogo.
- `docs/design/`: regras consolidadas, mapeamento de mídias e auditoria do projeto.
- `docs/references/`: documentos e transcrições originais usados no design.
- `docs/research/`: estudos e propostas de evolução do projeto.
- `docs/curation/`: protocolo e prompt de continuidade para curadoria dos times.
- `assets/diagrams/`: fonte Mermaid editável e render SVG do domínio.
- `artifacts/candidates/`: planilhas e prévias geradas para curadoria.
- `runtime/logs/`: partidas exportadas para análise.
- `supabase/`: migrações e documentação do banco remoto.

## Executar e verificar

```powershell
cd app
npm install
npm test
npm run lint
npm run build
npm run dev
cd ..
node tools/catalog/audit_catalog.mjs
node tools/catalog/validate_roster_curation.mjs
```

Leia `docs/design/AUDITORIA_PROJETO.md` antes de ampliar o banco. Hoje o catálogo de curadoria e o conjunto carregado pelo jogo ainda são fontes separadas.

## Banco remoto

O cliente Supabase está em `app/src/lib/supabase.ts`. As credenciais locais
ficam em `app/.env.local`, ignorado pelo Git. O aplicativo busca treinadores
aprovados e seus elencos no banco, sem importar catálogos locais no bundle.
O esquema em `supabase/migrations/` separa candidatos das vagas de Pokémon e
permite espécies repetidas em slots diferentes.
