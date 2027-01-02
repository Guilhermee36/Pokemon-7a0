# Pokémon 7a0

Jogo de navegador, feito por fã, sobre montar um time e tentar vencer uma campanha
de sete partidas.

1. Escolha uma formação, a dificuldade e o modo de batalha.
2. Sorteie treinadores e momentos de várias mídias de Pokémon e monte um time de seis.
3. Dispute três partidas de grupo, oitavas, quartas, semifinal e final.
4. Veja o resultado. Uma derrota no mata-mata encerra a campanha.

Há também o Desafio do Dia, igual para todos, 11 copas temáticas e uma carreira com 18
conquistas, guardada no navegador.

As regras que valem estão em [`docs/design/DECISOES.md`](docs/design/DECISOES.md).

## Rodar no seu computador

Você precisa do [Node.js](https://nodejs.org/) 22.12 ou mais novo e de um projeto no
[Supabase](https://supabase.com/), de onde o jogo carrega os treinadores.

1. Prepare o banco seguindo [`supabase/README.md`](supabase/README.md).
2. Copie `app/.env.example` para `app/.env.local` e preencha os dois valores com o
   endereço e a chave pública do seu projeto.
3. Instale e abra o jogo:

```powershell
cd app
npm ci
npm run dev
```

O endereço para abrir no navegador aparece no terminal. O `.env.local` não entra no
Git. Nunca coloque a chave `service_role` nele.

## Verificar

```powershell
cd app
npm test
npm run lint
npm run build
cd ..
node tools/catalog/audit_catalog.mjs
node tools/catalog/validate_roster_curation.mjs
```

O GitHub repete essas verificações a cada envio e também testa o banco em um
PostgreSQL descartável. O resultado fica na aba **Actions**. A receita está em
`.github/workflows/verificacao.yml`; ela não publica o jogo nem acessa o Supabase.

## Pastas

- `app/`: o jogo, em React e TypeScript. Detalhes em [`app/README.md`](app/README.md).
- `supabase/`: migrações, seed e guia do banco.
- `data/catalog/`: catálogo de pesquisa dos treinadores.
- `data/curation/`: times conferidos, em lotes, antes de entrar no jogo.
- `docs/design/`: decisões de regra, definições originais e auditoria.
- `docs/curation/`: protocolo de curadoria dos times.
- `docs/references/`: documentos originais usados no design.
- `tools/`: scripts de catálogo, banco e balanceamento.
- `artifacts/` e `outputs/`: planilhas e prévias geradas para a curadoria.
- `assets/diagrams/`: diagramas do projeto.

O catálogo de pesquisa não alimenta o jogo diretamente. Só entram os momentos
aprovados na curadoria e aplicados no Supabase.

## Direitos de terceiros

Este é um projeto de fã, sem vínculo com Nintendo, Creatures, GAME FREAK ou The
Pokémon Company, nem aprovação delas. Pokémon, os nomes e as imagens dos personagens
pertencem aos seus donos. As imagens dos Pokémon são carregadas do repositório
[PokeAPI/sprites](https://github.com/PokeAPI/sprites), que as identifica como
propriedade da The Pokémon Company.
