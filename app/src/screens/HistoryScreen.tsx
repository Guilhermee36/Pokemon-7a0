import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, RefreshCw, Trophy } from 'lucide-react'
import { PokemonSprite } from '../components/PokemonSprite'
import { loadRuns } from '../data/runRepository'
import type { CampaignRunRow } from '../types/database'
import { FORMATIONS } from '../types/game'
import { describeOutcome, HISTORY_LIMIT, mergeRuns, readLocalRuns, type HistoryRun } from './localHistory'

const DIFFICULTY_LABELS = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil' }
const MODE_LABELS = { x1: '1v1', continuo: 'Contínuo' }

const formatDate = (value: string) => (
  new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
)
const formatBalance = (value: number) => (value > 0 ? `+${value}` : String(value))

function RunCard({ run }: { run: HistoryRun }) {
  const formation = FORMATIONS.find(item => item.id === run.formation_id)?.name ?? run.formation_id
  return (
    <li className={`bg-[#FFFFFF] border-2 rounded-xl p-4 shadow-xs space-y-3 ${run.champion ? 'border-[#C2371F]' : 'border-[#D5CFB1]'}`}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <div>
          <h3 className="text-sm font-black text-[#111111] flex items-center gap-1.5">
            {run.champion && <Trophy className="w-4 h-4 text-[#C2371F]" />}
            {describeOutcome(run)}
          </h3>
          <p className="text-[11px] font-semibold text-[#645F4B]">
            {formatDate(run.created_at)} • {DIFFICULTY_LABELS[run.difficulty]} • {MODE_LABELS[run.battle_mode]} • {formation}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-black uppercase">
          {run.perfect
            ? <span className="px-2 py-0.5 rounded bg-[#C2371F] text-white">Run perfeita</span>
            : run.unbeaten && <span className="px-2 py-0.5 rounded bg-[#1E7A44] text-white">Invicto</span>}
          <span className="px-2 py-0.5 rounded bg-[#EDE8D0] text-[#4A4533]">{run.wins}V {run.losses}D</span>
          <span className="px-2 py-0.5 rounded bg-[#EDE8D0] text-[#4A4533]">KOs {formatBalance(run.ko_balance)}</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {run.team.map((pokemon, index) => (
          <PokemonSprite key={index} src={pokemon.sprite} label={`${pokemon.name} (${pokemon.rating})`} className="w-10 h-10 object-contain" />
        ))}
      </div>

      <details className="text-xs">
        <summary className="cursor-pointer font-bold text-[#4A4533]">Ver partidas</summary>
        <ol className="mt-2 space-y-1">
          {run.rounds.map((round, index) => (
            <li key={index} className="flex items-baseline justify-between gap-3 border-t border-[#E5E0C8] pt-1">
              <span>
                <strong>{round.opponentName}</strong> <span className="text-[#645F4B]">({round.name.split(' - ').at(-1)})</span>
              </span>
              <span className={`font-black whitespace-nowrap ${round.won ? 'text-[#1E8449]' : 'text-[#C0392B]'}`}>
                {round.playerScore} x {round.opponentScore}
                {round.tiebreak && ` (desempate ${round.tiebreak.playerScore} x ${round.tiebreak.opponentScore})`}
              </span>
            </li>
          ))}
        </ol>
      </details>
    </li>
  )
}

export function HistoryScreen({ onBack }: { onBack: () => void }) {
  const [localRuns] = useState(readLocalRuns)
  const [remoteRuns, setRemoteRuns] = useState<CampaignRunRow[]>([])
  const [status, setStatus] = useState<'carregando' | 'pronto' | 'falhou'>('carregando')

  const load = useCallback(async () => {
    try {
      setRemoteRuns(await loadRuns(HISTORY_LIMIT))
      setStatus('pronto')
    } catch (error) {
      console.warn(error)
      setStatus('falhou')
    }
  }, [])

  useEffect(() => {
    // Sincroniza uma fonte externa; as atualizações ocorrem após a resposta assíncrona.
    // oxlint-disable-next-line react/set-state-in-effect
    void load()
  }, [load])

  const runs = mergeRuns(remoteRuns, localRuns)
  const titles = runs.filter(run => run.champion).length
  const stats = [
    { label: runs.length === HISTORY_LIMIT ? 'Últimas campanhas' : 'Campanhas', value: runs.length },
    { label: 'Títulos', value: titles },
    { label: 'Mais vitórias em uma', value: `${Math.max(0, ...runs.map(run => run.wins))} / 7` },
  ]

  return (
    <div className="max-w-3xl mx-auto w-full space-y-4 my-auto">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">Histórico de partidas</h2>
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 py-2 px-4 rounded-lg bg-[#1A1A1A] hover:bg-[#333333] text-white text-xs font-black uppercase cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </button>
      </div>

      {status === 'falhou' && (
        <div role="alert" className="bg-[#FDF3E7] border border-[#C2371F] rounded-xl p-3 flex items-center justify-between gap-3 text-xs font-semibold text-[#4A4533]">
          <span>Não consegui buscar o histórico na internet, então as partidas salvas lá não aparecem agora.{runs.length > 0 && ' Abaixo estão só as deste navegador.'}</span>
          <button
            onClick={() => {
              setStatus('carregando')
              void load()
            }}
            className="flex items-center gap-1.5 py-1.5 px-3 rounded-lg bg-[#FFFFFF] border-2 border-[#1A1A1A] font-black uppercase cursor-pointer shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Tentar de novo
          </button>
        </div>
      )}

      {runs.length > 0 && (
        <>
          <dl className="grid grid-cols-3 gap-2 text-center">
            {stats.map(({ label, value }) => (
              <div key={label} className="bg-[#F7F4E9] border border-[#D5CFB1] rounded-xl p-3 flex flex-col justify-between">
                <dt className="text-[10px] font-black uppercase text-[#645F4B]">{label}</dt>
                <dd className="text-xl font-black text-[#111111]">{value}</dd>
              </div>
            ))}
          </dl>
          {runs.some(run => run.onlyHere) && status !== 'falhou' && (
            <p className="text-[11px] font-semibold text-[#645F4B]">
              Parte das partidas está guardada só neste navegador. Limpar os dados do navegador apaga essas partidas.
            </p>
          )}
          <ul className="space-y-3">
            {runs.map(run => <RunCard key={run.id} run={run} />)}
          </ul>
        </>
      )}

      {status === 'carregando' && (
        <p role="status" className="flex items-center justify-center gap-2 text-xs font-bold text-[#645F4B]">
          <RefreshCw className="w-4 h-4 animate-spin" />
          Buscando suas partidas…
        </p>
      )}
      {runs.length === 0 && status === 'pronto' && (
        <div className="bg-[#F7F4E9] border border-[#D5CFB1] rounded-xl p-8 text-center">
          <p className="text-sm font-black text-[#111111]">Nenhuma partida por aqui ainda</p>
          <p className="mt-1 text-xs text-[#645F4B]">Termine uma campanha e ela aparece nesta tela.</p>
        </div>
      )}
    </div>
  )
}
