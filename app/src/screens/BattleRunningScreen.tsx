import { useEffect, useState, type CSSProperties } from 'react'
import { ChevronRight, FastForward } from 'lucide-react'
import { PokemonSprite } from '../components/PokemonSprite'
import type { Campaign } from '../engine/campaign'
import type { Pokemon } from '../types/game'
import { getBattleProgress } from './battleProgress'
import { formatTypes } from './labels'
import { prefersReducedMotion } from './motion'

/** Um pouco mais que a animação `duel-attack`. */
const DUEL_MS = 1600

interface BattleRunningScreenProps {
  campaign: Campaign
  roundIndex: number
  /** Conta os duelos da partida e, em seguida, os do desempate. */
  currentDuelStep: number
  onNextDuel: () => void
  onNextMatch: () => void
}

interface FighterProps {
  pokemon: Pokemon
  side: 'player' | 'opponent'
  /** Se venceu, ou `null` enquanto a luta não acaba. */
  outcome: boolean | null
}

function Fighter({ pokemon, side, outcome }: FighterProps) {
  const motion = outcome === null ? 'duel-attack' : outcome ? 'duel-won' : 'duel-lost'
  return (
    <div className="flex flex-col items-center text-center w-5/12 space-y-2">
      <span className="text-xl font-black text-[#111111] bg-[#EDE8D0] px-2.5 py-0.5 rounded shadow-2xs">
        {pokemon.rating}
      </span>
      <div className={motion} style={{ '--side': side === 'player' ? 1 : -1 } as CSSProperties}>
        <PokemonSprite src={pokemon.sprite} className="w-24 h-24 object-contain filter drop-shadow" />
      </div>
      <div>
        <h4 className="font-black text-sm text-[#111111]">{pokemon.species}</h4>
        <span className="text-[10px] font-bold text-[#736E58] uppercase">
          {formatTypes(pokemon.types)}
        </span>
      </div>
    </div>
  )
}

export function BattleRunningScreen({
  campaign,
  roundIndex,
  currentDuelStep,
  onNextDuel,
  onNextMatch,
}: BattleRunningScreenProps) {
  const duelKey = `${roundIndex}-${currentDuelStep}`
  const [revealedDuel, setRevealedDuel] = useState<string | null>(null)
  const [skipsMotion] = useState(prefersReducedMotion)
  const isRevealed = skipsMotion || revealedDuel === duelKey

  useEffect(() => {
    if (isRevealed) return
    const timer = setTimeout(() => setRevealedDuel(duelKey), DUEL_MS)
    return () => clearTimeout(timer)
  }, [duelKey, isRevealed])

  const { name, opponent, result } = campaign.rounds[roundIndex]
  if (!result) return null

  const {
    duel, duelNumber, duelTotal, tiebreakIsNext, isLastDuel, ...progress
  } = getBattleProgress(result, currentDuelStep, campaign.mode)
  const score = isRevealed ? progress.score : progress.scoreBefore
  const tiebreakScore = isRevealed ? progress.tiebreakScore : progress.tiebreakScoreBefore

  return (
    <div className="max-w-3xl mx-auto w-full space-y-5">
      <div className="bg-[#FFFFFF] border-2 border-[#1A1A1A] rounded-2xl p-5 shadow-sm text-center">
        <span className="text-xs font-black uppercase text-[#E24E34] tracking-widest block mb-1">
          {name}
        </span>
        <div className="flex items-center justify-around">
          <div className="w-1/3 text-left">
            <p className="text-[10px] font-bold text-[#736E58] uppercase">Seu Time</p>
            <h3 className="text-base sm:text-lg font-black text-[#111111]">Treinador</h3>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-5xl font-black text-[#E24E34]">{score.player}</span>
            <span className="text-2xl font-bold text-[#B8B090]">:</span>
            <span className="text-5xl font-black text-[#4A4533]">{score.opponent}</span>
          </div>

          <div className="w-1/3 text-right">
            <p className="text-[10px] font-bold text-[#736E58] uppercase">Oponente</p>
            <h3 className="text-base sm:text-lg font-black text-[#111111]">{opponent.trainerName}</h3>
          </div>
        </div>
        {tiebreakScore && (
          <p className="mt-2 text-xs font-bold text-[#4A4533]">
            Desempate: <strong className="text-[#E24E34]">{tiebreakScore.player} : {tiebreakScore.opponent}</strong>.
            Quem vence continua, cansado, até um time ficar sem Pokémon.
          </p>
        )}
      </div>

      <div className="bg-[#FAF8F2] border-2 border-[#D5CFB1] rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[#E5E0C8] pb-2">
          <span className="text-xs font-black text-[#111111] uppercase tracking-wide">
            {tiebreakScore ? 'Desempate • ' : ''}Luta {duelNumber}{duelTotal && ` de ${duelTotal}`}
          </span>
          <span role="status" className={`text-xs font-black px-2.5 py-0.5 rounded uppercase ${
            !isRevealed ? 'bg-[#EDE8D0] text-[#4A4533]'
              : duel.winner === 'player' ? 'bg-[#27AE60] text-white' : 'bg-[#E24E34] text-white'
          }`}>
            {!isRevealed ? 'Em luta…'
              : duel.winner === 'player' ? 'Vitória do seu Pokémon!' : 'Vitória do Oponente!'}
          </span>
        </div>

        <div className="flex items-center justify-between py-6 overflow-hidden">
          <Fighter
            key={`player-${duelKey}`}
            pokemon={duel.playerPokemon}
            side="player"
            outcome={isRevealed ? duel.winner === 'player' : null}
          />

          <div className="text-2xl font-black text-[#E24E34]">
            VS
          </div>

          <Fighter
            key={`opponent-${duelKey}`}
            pokemon={duel.opponentPokemon}
            side="opponent"
            outcome={isRevealed ? duel.winner === 'opponent' : null}
          />
        </div>

        {/* Botão de Avançar */}
        <div className="pt-2 border-t border-[#E5E0C8] flex justify-end">
          <button
            onClick={!isRevealed ? () => setRevealedDuel(duelKey) : isLastDuel ? onNextMatch : onNextDuel}
            className="py-2.5 px-6 rounded-xl bg-[#1A1A1A] hover:bg-[#333333] text-white font-black text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-all shadow-sm"
          >
            {!isRevealed ? 'Pular animação' : isLastDuel
              ? (campaign.status === 'em-andamento' ? 'Próxima Partida' : 'Ver Resultado da Temporada')
              : tiebreakIsNext ? 'Ir para o Desempate' : 'Próxima Luta'}
            {isRevealed ? <ChevronRight className="w-4 h-4" /> : <FastForward className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  )
}
