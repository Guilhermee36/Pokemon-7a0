import { ChevronRight } from 'lucide-react'
import type { Campaign } from '../engine/campaign'

interface BattleRunningScreenProps {
  campaign: Campaign
  roundIndex: number
  /** Conta os duelos da partida e, em seguida, os do desempate. */
  currentDuelStep: number
  onNextDuel: () => void
  onNextMatch: () => void
}

export function BattleRunningScreen({
  campaign,
  roundIndex,
  currentDuelStep,
  onNextDuel,
  onNextMatch,
}: BattleRunningScreenProps) {
  const { name, opponent, result } = campaign.rounds[roundIndex]
  if (!result) return null

  const tiebreakStep = currentDuelStep - result.duels.length
  const tiebreak = tiebreakStep >= 0 ? result.tiebreak : null
  const duels = tiebreak ? tiebreak.duels : result.duels
  const step = tiebreak ? tiebreakStep : currentDuelStep
  const duel = duels[step]
  const isLastOfSeries = step === duels.length - 1
  const tiebreakIsNext = isLastOfSeries && !tiebreak && result.tiebreak !== null
  const isLastDuel = isLastOfSeries && !tiebreakIsNext

  return (
    <div className="max-w-3xl mx-auto w-full space-y-5">
      <div className="bg-[#FFFFFF] border-2 border-[#1A1A1A] rounded-2xl p-5 shadow-sm text-center">
        <span className="text-xs font-black uppercase text-[#E24E34] tracking-widest block mb-1">
          {name}
        </span>
        <div className="flex items-center justify-around">
          <div className="w-1/3 text-left">
            <p className="text-[10px] font-bold text-[#736E58] uppercase">Seu Time</p>
            <h3 className="text-lg font-black text-[#111111]">Treinador</h3>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-5xl font-black text-[#E24E34]">{result.playerScore}</span>
            <span className="text-2xl font-bold text-[#B8B090]">:</span>
            <span className="text-5xl font-black text-[#4A4533]">{result.opponentScore}</span>
          </div>

          <div className="w-1/3 text-right">
            <p className="text-[10px] font-bold text-[#736E58] uppercase">Oponente</p>
            <h3 className="text-lg font-black text-[#111111]">{opponent.trainerName}</h3>
          </div>
        </div>
        {tiebreak && (
          <p className="mt-2 text-xs font-bold text-[#4A4533]">
            Desempate: <strong className="text-[#E24E34]">{tiebreak.playerScore} : {tiebreak.opponentScore}</strong>.
            Quem vence continua, cansado, até um time ficar sem Pokémon.
          </p>
        )}
      </div>

      <div className="bg-[#FAF8F2] border-2 border-[#D5CFB1] rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[#E5E0C8] pb-2">
          <span className="text-xs font-black text-[#111111] uppercase tracking-wide">
            {tiebreak ? 'Desempate • ' : ''}Luta {step + 1} de {duels.length}
          </span>
          <span className={`text-xs font-black px-2.5 py-0.5 rounded uppercase ${
            duel.winner === 'player' ? 'bg-[#27AE60] text-white' : 'bg-[#E24E34] text-white'
          }`}>
            {duel.winner === 'player' ? 'Vitória do seu Pokémon!' : 'Vitória do Oponente!'}
          </span>
        </div>

        <div className="flex items-center justify-between py-6">
          {/* Lado do Jogador */}
          <div className="flex flex-col items-center text-center w-5/12 space-y-2">
            <span className="text-xl font-black text-[#111111] bg-[#EDE8D0] px-2.5 py-0.5 rounded shadow-2xs">
              {duel.playerPokemon.rating}
            </span>
            <img src={duel.playerPokemon.sprite} alt="" className="w-24 h-24 object-contain filter drop-shadow" />
            <div>
              <h4 className="font-black text-sm text-[#111111]">{duel.playerPokemon.species}</h4>
              <span className="text-[10px] font-bold text-[#736E58] uppercase">
                {duel.playerPokemon.types.join(' / ')}
              </span>
            </div>
          </div>

          <div className="text-2xl font-black text-[#E24E34]">
            VS
          </div>

          {/* Lado do Oponente */}
          <div className="flex flex-col items-center text-center w-5/12 space-y-2">
            <span className="text-xl font-black text-[#111111] bg-[#EDE8D0] px-2.5 py-0.5 rounded shadow-2xs">
              {duel.opponentPokemon.rating}
            </span>
            <img src={duel.opponentPokemon.sprite} alt="" className="w-24 h-24 object-contain filter drop-shadow" />
            <div>
              <h4 className="font-black text-sm text-[#111111]">{duel.opponentPokemon.species}</h4>
              <span className="text-[10px] font-bold text-[#736E58] uppercase">
                {duel.opponentPokemon.types.join(' / ')}
              </span>
            </div>
          </div>
        </div>

        {/* Botão de Avançar */}
        <div className="pt-2 border-t border-[#E5E0C8] flex justify-end">
          <button
            onClick={isLastDuel ? onNextMatch : onNextDuel}
            className="py-2.5 px-6 rounded-xl bg-[#1A1A1A] hover:bg-[#333333] text-white font-black text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-all shadow-sm"
          >
            {isLastDuel
              ? (campaign.status === 'em-andamento' ? 'Próxima Partida' : 'Ver Resultado da Temporada')
              : tiebreakIsNext ? 'Ir para o Desempate' : 'Próxima Luta'}
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
