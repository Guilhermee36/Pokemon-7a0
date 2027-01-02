import { useState } from 'react'
import { ArenaBadge, ArenaBanner } from '../components/ArenaBanner'
import { CampaignPath } from '../components/CampaignPath'
import { HappeningCard } from '../components/HappeningCard'
import { LineupBar } from '../components/LineupBar'
import { MatchupBadge, MatchupCount } from '../components/MatchupBadge'
import { PokemonName } from '../components/PokemonName'
import { PokemonSprite } from '../components/PokemonSprite'
import { PokemonStats } from '../components/PokemonStats'
import { SwapPanel } from '../components/SwapPanel'
import { TypeChips } from '../components/TypeChips'
import { findCup } from '../data/cups'
import { getArena, getArenaPoints } from '../engine/arena'
import type { Campaign } from '../engine/campaign'
import { getPendingHappening } from '../engine/happenings'
import { getMatchup } from './draftHints'

interface BattleStrategyScreenProps {
  campaign: Campaign
  playerLineup: readonly number[]
  /** O adversário já eliminou o jogador e ainda não foi vencido depois disso. */
  isRematch: boolean
  onSwap: (rosterSlotId: string, slotIndex: number) => void
  onTogglePokemon: (teamIndex: number) => void
  onStartMatch: () => void
  onSkipCampaign: () => void
  onChooseHappening: (choice: 0 | 1) => void
}

export function BattleStrategyScreen({
  campaign,
  playerLineup,
  isRematch,
  onSwap,
  onTogglePokemon,
  onStartMatch,
  onSkipCampaign,
  onChooseHappening,
}: BattleStrategyScreenProps) {
  const { team, rounds, elimination } = campaign
  const match = rounds[campaign.currentRound]
  const arena = getArena(match.arenaId)
  const pending = getPendingHappening(campaign)
  const isFullTeam = match.slotsCount === team.length
  const lineup = isFullTeam ? team.map((_, index) => index) : playerLineup
  /** De quem são as marcas de vantagem no elenco rival: o último tocado ou sob o mouse. */
  const [focused, setFocused] = useState<number | null>(null)
  const focusedPokemon = focused === null ? null : team[focused]
  const bonus = match.happeningBonus ?? 0
  const cup = findCup(campaign.cupId)
  const groupWins = rounds.filter(round => round.stage === 'grupo' && round.result?.won).length
  const stakes = match.stage === 'grupo'
    ? elimination.groupWinsNeeded > 0
      ? `Grupo: ${groupWins} de ${elimination.groupWinsNeeded} vitórias para passar.`
      : null
    : elimination.knockoutLossEnds
      ? 'Perdeu, acabou.'
      : null

  return (
    <div className="max-w-4xl mx-auto w-full space-y-4">
      <CampaignPath rounds={rounds} current={campaign.currentRound} />
      <div className="bg-[#FFFFFF] border border-[#D5CFB1] rounded-xl p-4 flex items-center justify-between shadow-xs">
        <div>
          <span className="text-sm font-black text-[#C2371F] block">
            {cup && `${cup.name} • `}{match.name}
          </span>
          <h2 className="text-2xl font-black text-[#111111] tracking-tight">
            {isFullTeam ? 'Final: entram os 6' : 'Escolha 3'} contra {match.opponent.trainerName}
          </h2>
          {isRematch && <p className="text-sm text-[#C2371F] font-black mt-1">Revanche! {match.opponent.trainerName} já eliminou você no mata-mata.</p>}
          {stakes && <p className="text-sm text-[#C2371F] font-bold mt-1">{stakes}</p>}
          {bonus !== 0 && <p className="text-xs text-[#111111] font-bold mt-1">Acontecimento: {bonus > 0 && '+'}{bonus} por duelo para você</p>}
        </div>
      </div>

      {pending && (
        <HappeningCard
          happening={pending.happening}
          opponent={match.opponent}
          nextOpponent={rounds[campaign.currentRound + 1]?.opponent}
          onChoose={onChooseHappening}
        />
      )}
      {arena && <ArenaBanner arena={arena} />}
      <SwapPanel key={campaign.currentRound} campaign={campaign} onSwap={onSwap} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        {/* Seu Time */}
        <div className="bg-[#FFFFFF] border-2 border-[#1A1A1A] rounded-xl p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-[#E5E0C8] pb-2">
            <h3 className="text-base font-black text-[#111111]">
              Seu time
            </h3>
            <span className="text-xs font-bold text-[#645F4B]">▲ vantagem ▼ perigo</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {team.map((poke, idx) => {
              const order = lineup.indexOf(idx)
              const isSelected = order >= 0

              return (
                <button
                  type="button"
                  aria-pressed={isSelected}
                  key={idx}
                  onClick={() => {
                    setFocused(idx)
                    onTogglePokemon(idx)
                  }}
                  onMouseEnter={() => setFocused(idx)}
                  onFocus={() => setFocused(idx)}
                  className={`min-w-0 p-2 max-sm:px-0.5 max-sm:py-1 rounded-xl border-2 flex flex-col items-center justify-between text-center transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#FDF3E7] border-[#C2371F] shadow-xs scale-102'
                      : 'bg-[#FAF8F2] border-[#E5E0C8] hover:border-[#B5B095]'
                  }`}
                >
                  <span className="flex items-center gap-1">
                    {isSelected && (
                      <span className="w-5 h-5 rounded-full bg-[#1A1A1A] text-white text-[11px] font-black flex items-center justify-center">
                        <span className="sr-only">Luta </span>{order + 1}
                      </span>
                    )}
                    <span className="text-[10px] font-black text-[#111111] bg-[#EDE8D0] px-1 rounded">{poke.rating}</span>
                    <ArenaBadge points={getArenaPoints(poke, arena)} />
                  </span>
                  <PokemonSprite src={poke.sprite} className="w-12 h-12 object-contain my-1" />
                  <PokemonName species={poke.species} className="text-[10px] sm:text-xs text-[#111111]" />
                  <TypeChips types={poke.types} />
                  <MatchupCount matchups={match.opponent.roster.map(rival => getMatchup(poke, rival))} />
                  <span className="hidden sm:block mt-1"><PokemonStats pokemon={poke} /></span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Equipe Inteira do Oponente */}
        <div className="bg-[#FAF8F2] border border-[#D5CFB1] rounded-xl p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-[#E5E0C8] pb-2">
            <div>
              <h3 className="text-base font-black text-[#111111]">
                {match.opponent.trainerName}{focusedPokemon && <span className="text-[#645F4B]"> contra {focusedPokemon.species}</span>}
              </h3>
              <p className="text-xs text-[#6B664F]">
                {isFullTeam
                  ? 'Todos lutam'
                  : campaign.difficulty === 'facil'
                  ? 'Escala 3 em segredo, ao acaso'
                  : 'Escala 3 em segredo, de olho no seu time'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {match.opponent.roster.map((oppPoke, oIdx) => (
              <div
                key={oIdx}
                className="min-w-0 p-2 max-sm:p-1 rounded-xl border border-[#D5CFB1] bg-white flex flex-col items-center justify-between text-center shadow-2xs"
              >
                <span className="flex items-center gap-1">
                  <span className="text-[10px] font-black text-[#111111] bg-[#EDE8D0] px-1 rounded">{oppPoke.rating}</span>
                  <ArenaBadge points={getArenaPoints(oppPoke, arena)} />
                </span>
                <PokemonSprite src={oppPoke.sprite} className="w-12 h-12 object-contain my-1" />
                <PokemonName species={oppPoke.species} className="text-[10px] sm:text-xs text-[#111111]" />
                <TypeChips types={oppPoke.types} />
                {focusedPokemon && <MatchupBadge matchup={getMatchup(focusedPokemon, oppPoke)} />}
                <span className="hidden sm:block mt-1"><PokemonStats pokemon={oppPoke} /></span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <LineupBar
        team={team}
        lineup={lineup}
        slotsCount={match.slotsCount}
        isBlocked={pending !== null}
        onStart={onStartMatch}
        onSkip={onSkipCampaign}
      />
    </div>
  )
}
