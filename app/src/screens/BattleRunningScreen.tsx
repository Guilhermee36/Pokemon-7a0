import { useEffect, useState, type CSSProperties } from 'react'
import { ChevronRight, FastForward } from 'lucide-react'
import { CampaignPath } from '../components/CampaignPath'
import { PokemonSprite } from '../components/PokemonSprite'
import { TypeChips } from '../components/TypeChips'
import { getArena } from '../engine/arena'
import type { Campaign } from '../engine/campaign'
import type { Pokemon } from '../types/game'
import { getBattleProgress } from './battleProgress'
import { getDuelStory } from './duelStory'
import { getTypeColor } from './labels'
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
      <span className="text-xl font-black text-[#111111] bg-[#FFC72E] px-2.5 py-0.5 rounded">
        {pokemon.rating}
      </span>
      <div className="duel-floor" style={{ '--type': getTypeColor(pokemon.types[0]) } as CSSProperties}>
        <div className={motion} style={{ '--side': side === 'player' ? 1 : -1 } as CSSProperties}>
          {/* Os sprites olham para a esquerda: o do jogador é espelhado para encarar o rival. */}
          <PokemonSprite
            src={pokemon.sprite}
            className={`w-24 h-24 sm:w-36 sm:h-36 object-contain ${side === 'player' ? '-scale-x-100' : ''}`}
          />
        </div>
      </div>
      <div className="space-y-1">
        <h4 className="font-black text-sm sm:text-base text-white">{pokemon.species}</h4>
        <TypeChips types={pokemon.types} />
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

  const { name, stage, opponent, result, arenaId } = campaign.rounds[roundIndex]
  if (!result) return null

  const {
    duel, duelNumber, duelTotal, tiebreakIsNext, isLastDuel, ...progress
  } = getBattleProgress(result, currentDuelStep, campaign.mode)
  const score = isRevealed ? progress.score : progress.scoreBefore
  const tiebreakScore = isRevealed ? progress.tiebreakScore : progress.tiebreakScoreBefore

  const story = isRevealed ? getDuelStory(duel) : null
  const arena = getArena(arenaId)
  const isFinal = roundIndex === campaign.rounds.length - 1

  return (
    <div className="max-w-3xl mx-auto w-full space-y-4">
      <CampaignPath rounds={campaign.rounds} current={roundIndex} />

      <div className="bg-[#FFFFFF] border-2 border-[#1A1A1A] rounded-2xl p-5 shadow-sm text-center">
        <span className="text-xs font-black uppercase text-[#C2371F] tracking-widest block mb-1">
          {name}
        </span>
        <div className="flex items-center justify-around">
          <div className="w-1/3 text-left">
            <p className="text-[10px] font-bold text-[#645F4B] uppercase">Seu Time</p>
            <h3 className="text-base sm:text-lg font-black text-[#111111]">Treinador</h3>
          </div>

          <div className="flex items-center gap-3">
            <span key={`p${score.player}`} className={`text-5xl font-black text-[#C2371F] ${score.player > 0 ? 'score-pop' : ''}`}>{score.player}</span>
            <span className="text-2xl font-bold text-[#B8B090]">:</span>
            <span key={`o${score.opponent}`} className={`text-5xl font-black text-[#4A4533] ${score.opponent > 0 ? 'score-pop' : ''}`}>{score.opponent}</span>
          </div>

          <div className="w-1/3 text-right">
            <p className="text-[10px] font-bold text-[#645F4B] uppercase">Oponente</p>
            <h3 className="text-base sm:text-lg font-black text-[#111111]">{opponent.trainerName}</h3>
          </div>
        </div>
        {tiebreakScore && (
          <p className="mt-2 text-xs font-bold text-[#4A4533]">
            Desempate: <strong className="text-[#C2371F]">{tiebreakScore.player} : {tiebreakScore.opponent}</strong>.
            Quem vence continua, cansado, até um time ficar sem Pokémon.
          </p>
        )}
      </div>

      <div className="arena border-4 border-[#1A1A1A] rounded-2xl p-4 sm:p-6 space-y-3" data-stage={isFinal ? 'final' : stage} data-arena={arena?.id}>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-black text-white uppercase tracking-wide">
            {arena && <span className="block">{arena.name}</span>}
            {tiebreakScore ? 'Desempate • ' : ''}Luta {duelNumber}{duelTotal && ` de ${duelTotal}`}
          </span>
          <span role="status" className={`shrink-0 whitespace-nowrap text-xs font-black px-2.5 py-0.5 rounded uppercase ${
            !isRevealed ? 'bg-[#EDE8D0] text-[#4A4533]'
              : duel.winner === 'player' ? 'bg-[#1E7A44] text-white' : 'bg-[#C2371F] text-white'
          }`}>
            {!isRevealed ? 'Em luta…'
              : duel.winner === 'player' ? 'Vitória do seu Pokémon!' : 'Vitória do Oponente!'}
          </span>
        </div>

        <div className="relative flex items-center justify-between py-3">
          <Fighter
            key={`player-${duelKey}`}
            pokemon={duel.playerPokemon}
            side="player"
            outcome={isRevealed ? duel.winner === 'player' : null}
          />

          <div className="text-3xl font-black italic text-white">
            VS
          </div>
          {!isRevealed && [duel.playerPokemon, duel.opponentPokemon].map((pokemon, index) => (
            <div
              key={`${duelKey}-${index}`}
              className="duel-impact"
              style={{ '--type': getTypeColor(pokemon.types[0]), '--at': index === 0 ? '700ms' : '1060ms' } as CSSProperties}
              aria-hidden
            />
          ))}

          <Fighter
            key={`opponent-${duelKey}`}
            pokemon={duel.opponentPokemon}
            side="opponent"
            outcome={isRevealed ? duel.winner === 'opponent' : null}
          />
        </div>

        {/* Botão de Avançar */}
        <div className="pt-3 border-t border-white/25 flex flex-wrap items-center justify-between gap-3">
          <p role="status" className="flex-1 min-w-48 min-h-20 sm:min-h-10 text-sm text-white">
            {story && (
              <>
                <strong className={`block font-black ${story.isUpset ? 'text-base text-[#FFD65C]' : ''}`}>
                  {story.headline} {duel.winner === 'player' ? duel.playerPokemon.species : duel.opponentPokemon.species} tinha {story.winnerChance}% de chance.
                </strong>
                {story.reasons.length > 0 && `Pesou a favor: ${story.reasons.join(' e ')}.`}
              </>
            )}
          </p>
          <button
            onClick={!isRevealed ? () => setRevealedDuel(duelKey) : isLastDuel ? onNextMatch : onNextDuel}
            className="ml-auto min-h-12 px-6 rounded-xl bg-[#FFC72E] hover:bg-[#FFD65C] text-[#1A1A1A] font-black text-base flex items-center gap-2 cursor-pointer transition-all shadow-sm"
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
