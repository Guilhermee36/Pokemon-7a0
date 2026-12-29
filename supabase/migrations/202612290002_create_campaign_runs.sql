-- Histórico de partidas: uma linha por campanha terminada.
-- Cada jogador entra pelo login anônimo do Supabase e só alcança as próprias linhas.
-- Pode ser executado de novo sem perder o que já foi gravado.
begin;

create table if not exists public.campaign_runs (
  -- Criado pelo jogo: repetir o envio da mesma campanha não grava duas vezes.
  id uuid primary key,
  user_id uuid not null default auth.uid()
    references auth.users(id) on delete cascade,
  formation_id text not null check (char_length(formation_id) between 1 and 60),
  difficulty text not null check (difficulty in ('facil', 'medio', 'dificil')),
  battle_mode text not null check (battle_mode in ('x1', 'continuo')),
  wins smallint not null check (wins between 0 and 7),
  losses smallint not null check (losses between 0 and 7),
  ko_balance smallint not null check (ko_balance between -60 and 60),
  champion boolean not null,
  unbeaten boolean not null,
  perfect boolean not null,
  -- Cópias do time e das partidas: o histórico não muda quando o catálogo mudar.
  team jsonb not null,
  rounds jsonb not null,
  created_at timestamptz not null default now(),
  constraint campaign_runs_total_check check (wins + losses between 1 and 7),
  constraint campaign_runs_achievements_check check (
    unbeaten = (wins = 7)
    and (champion or not unbeaten)
    and (unbeaten or not perfect)
  ),
  constraint campaign_runs_team_check check (
    case when jsonb_typeof(team) = 'array' then jsonb_array_length(team) = 6 else false end
    and octet_length(team::text) <= 8000
  ),
  constraint campaign_runs_rounds_check check (
    case when jsonb_typeof(rounds) = 'array' then jsonb_array_length(rounds) = wins + losses else false end
    and octet_length(rounds::text) <= 8000
  )
);

create index if not exists campaign_runs_user_idx
  on public.campaign_runs (user_id, created_at desc);

alter table public.campaign_runs enable row level security;

-- Sem login não há acesso. Com login, só ler e incluir: nada é alterado ou apagado pelo
-- navegador, que também não escolhe o dono (user_id) nem a data (created_at).
revoke all on public.campaign_runs from public, anon, authenticated;
grant select on public.campaign_runs to authenticated;
grant insert (
  id, formation_id, difficulty, battle_mode, wins, losses, ko_balance,
  champion, unbeaten, perfect, team, rounds
) on public.campaign_runs to authenticated;

drop policy if exists "Players read their own runs" on public.campaign_runs;
create policy "Players read their own runs"
  on public.campaign_runs for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Players add their own runs" on public.campaign_runs;
create policy "Players add their own runs"
  on public.campaign_runs for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

commit;
