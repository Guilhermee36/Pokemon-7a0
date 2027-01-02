import { useState } from 'react'
import { Copy, Flag, Medal, History, Trophy } from 'lucide-react'
import { CampaignPath } from '../components/CampaignPath'
import { PokemonSprite } from '../components/PokemonSprite'
import { summarizeCampaign, type Campaign } from '../engine/campaign'
import type { CareerUpdate } from '../engine/career'
import type { SaveStatus } from './gameTypes'

const SAVE_LABELS: Record<SaveStatus, string> = {
  salvando: 'Salvando no histórico…',
  salva: 'Partida salva no histórico.',
  local: 'Partida salva no histórico, só neste navegador.',
  falhou: 'Não foi possível salvar esta partida no histórico.',
}

interface ResultsScreenProps {
  campaign: Campaign
  saveStatus: SaveStatus
  /** O que esta campanha acrescentou à carreira. */
  careerNews: Pick<CareerUpdate, 'newBeaten' | 'newFeats'> | null
  /** Resultado do Desafio do Dia para compartilhar, ou `null` em um jogo comum. */
  dailyText: string | null
  /** O dia já tinha resultado: este não conta. */
  isDailyRepeat: boolean
  onOpenCareer: () => void
  onPlayAgain: () => void
  onOpenHistory: () => void
  onExportLog: () => void
}

export function ResultsScreen({
  campaign, saveStatus, careerNews, dailyText, isDailyRepeat, onOpenCareer, onPlayAgain, onOpenHistory, onExportLog,
}: ResultsScreenProps) {
  const [copyLabel, setCopyLabel] = useState('Copiar resultado')
  const copyDaily = async () => {
    try {
      await navigator.clipboard.writeText(dailyText!)
      setCopyLabel('Copiado!')
    } catch {
      setCopyLabel('Selecione o texto e copie')
    }
  }
  const {
    champion: isChampion,
    unbeaten: isUnbeaten,
    perfect: isPerfect,
    koBalance: saldo,
    wins,
    losses,
  } = summarizeCampaign(campaign)
  const lastRound = campaign.rounds[campaign.currentRound]
  const outcome = isChampion
    ? `Título conquistado contra ${lastRound.opponent.trainerName}!`
    : lastRound.stage === 'grupo'
    ? `Eliminado na fase de grupos, com ${wins} ${wins === 1 ? 'vitória' : 'vitórias'} em ${wins + losses} partidas.`
    : `Eliminado por ${lastRound.opponent.trainerName} na ${lastRound.name}.`

  return (
    <div className="max-w-2xl mx-auto w-full text-center space-y-5">
      <div className="arena rounded-2xl border-4 border-[#1A1A1A] p-5 sm:p-7 space-y-3 text-white" data-stage={isChampion ? 'final' : 'mata-mata'}>
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto ${isChampion ? 'bg-[#FFC72E] text-[#1A1A1A]' : 'bg-white/20'}`}>
          {isChampion ? <Trophy className="w-7 h-7" /> : <Flag className="w-7 h-7" />}
        </div>
        <h2 className="text-3xl font-black tracking-tight">{isChampion ? 'Campeão da Liga!' : 'Fim da Temporada!'}</h2>
        <p className="text-sm font-bold">{outcome}</p>
        <ul className="grid grid-cols-6 items-end" aria-label="Seu time">
          {campaign.team.map((pokemon, index) => (
            <li key={index} className="min-w-0">
              <PokemonSprite
                src={pokemon.sprite}
                label={pokemon.species}
                className={`w-full h-14 sm:h-20 object-contain ${isChampion ? '' : 'grayscale opacity-80'}`}
              />
            </li>
          ))}
        </ul>
      </div>

      <CampaignPath rounds={campaign.rounds} current={campaign.currentRound} revealAll />

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={onPlayAgain}
          className="max-sm:w-full min-h-14 px-10 rounded-xl bg-[#C2371F] hover:bg-[#A32C17] text-white font-black text-lg shadow-md cursor-pointer"
        >
          Jogar de novo
        </button>
        <button
          onClick={onOpenHistory}
          className="max-sm:w-full min-h-14 px-6 rounded-xl bg-white hover:bg-[#FAF8F2] border-2 border-[#1A1A1A] text-[#111111] font-black text-base flex items-center justify-center gap-2 cursor-pointer"
        >
          <History className="w-4 h-4 text-[#C2371F]" />
          Histórico
        </button>
      </div>

      {dailyText && (
        <section className="bg-[#FFFFFF] border-2 border-[#1D62C4] rounded-xl p-4 space-y-2">
          <pre className="font-sans text-sm font-bold text-[#111111] whitespace-pre-wrap select-text">{dailyText}</pre>
          {isDailyRepeat && (
            <p className="text-xs text-[#645F4B]">Hoje você já tinha jogado, então vale o primeiro resultado. O texto acima é o dele.</p>
          )}
          <button
            onClick={() => void copyDaily()}
            className="inline-flex items-center gap-1.5 py-2 px-4 rounded-lg bg-[#1D62C4] hover:bg-[#174F9E] text-white text-xs font-black uppercase cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            <span aria-live="polite">{copyLabel}</span>
          </button>
        </section>
      )}

      {careerNews && (careerNews.newFeats.length > 0 || careerNews.newBeaten.length > 0) && (
        <section className="bg-[#FFFFFF] border-2 border-[#1E7A44] rounded-xl p-4 text-left space-y-2">
          <h3 className="text-sm font-black text-[#111111]">Novo na sua carreira</h3>
          <ul className="space-y-1.5">
            {careerNews.newFeats.map(feat => (
              <li key={feat.id} className="flex items-start gap-2 text-xs text-[#4A4533]">
                <Medal className="w-4 h-4 shrink-0 text-[#1E7A44]" />
                <span><strong className="text-[#111111]">{feat.name}.</strong> {feat.description}</span>
              </li>
            ))}
          </ul>
          {careerNews.newBeaten.length > 0 && (
            <p className="text-xs text-[#4A4533]">Vencidos pela primeira vez: <strong>{careerNews.newBeaten.join(', ')}</strong>.</p>
          )}
          <button onClick={onOpenCareer} className="min-h-11 text-sm font-black underline text-[#1E7A44] cursor-pointer">Ver carreira completa</button>
        </section>
      )}

      {/* Grid 3 em cima e 2 embaixo (Idêntico ao solicitado!) */}
      <div className="space-y-3">
        {/* Fileira Superior: 3 Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl bg-[#FFFFFF] border-2 border-[#D5CFB1] shadow-xs">
            <p className="text-[10px] font-black text-[#645F4B] uppercase">Campeão</p>
            <p className={`text-base font-black mt-1 ${isChampion ? 'text-[#C2371F]' : 'text-[#6B664F]'}`}>
              {isChampion ? 'SIM' : 'NÃO'}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FFFFFF] border-2 border-[#D5CFB1] shadow-xs">
            <p className="text-[10px] font-black text-[#645F4B] uppercase">Invicto</p>
            <p className={`text-base font-black mt-1 ${isUnbeaten ? 'text-[#1E7A44]' : 'text-[#6B664F]'}`}>
              {isUnbeaten ? 'SIM' : 'NÃO'}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FFFFFF] border-2 border-[#D5CFB1] shadow-xs">
            <p className="text-[10px] font-black text-[#645F4B] uppercase">7 Vitórias</p>
            <p className={`text-base font-black mt-1 ${wins === 7 ? 'text-[#C2371F]' : 'text-[#111111]'}`}>
              {wins} / 7
            </p>
          </div>
        </div>

        {/* Fileira Inferior: 2 Cards centralizados */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md mx-auto">
          <div className="p-3.5 rounded-xl bg-[#FFFFFF] border-2 border-[#D5CFB1] shadow-xs">
            <p className="text-[10px] font-black text-[#645F4B] uppercase">Run Perfeita</p>
            <p className={`text-base font-black mt-1 ${isPerfect ? 'text-[#C2371F]' : 'text-[#6B664F]'}`}>
              {isPerfect ? 'CONQUISTADA' : 'NÃO'}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FFFFFF] border-2 border-[#D5CFB1] shadow-xs">
            <p className="text-[10px] font-black text-[#645F4B] uppercase">Saldo de KOs</p>
            <p className="text-base font-black mt-1 text-[#1D62C4]">
              {saldo > 0 ? `+${saldo}` : saldo}
            </p>
          </div>
        </div>
      </div>

      <p role="status" className="text-xs font-semibold text-[#645F4B]">{SAVE_LABELS[saveStatus]}{' '}
        <button onClick={onExportLog} className="min-h-11 px-2 underline cursor-pointer">Baixar registro das lutas</button>
      </p>
    </div>
  )
}
