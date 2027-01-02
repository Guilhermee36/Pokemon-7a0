import { RefreshCw, RotateCcw, Star } from 'lucide-react'
import { canFitInTeam, getRosterCandidates, isRosterSlotAlreadyInTeam, type Team } from '../engine/draft'
import { getBestSlot } from '../screens/draftHints'
import type { HoveredPassive } from '../screens/gameTypes'
import type { Formation, Pokemon, TrainerMoment } from '../types/game'
import { PassiveDetails } from './PassiveDetails'
import { PokemonSprite } from './PokemonSprite'
import { PokemonStats } from './PokemonStats'
import { RoleIcon } from './RoleIcon'
import { TypeChips } from './TypeChips'

interface TrainerDraftPanelProps {
  formation: Formation
  currentTrainer: TrainerMoment
  team: Team
  selectedPokemonToPlace: Pokemon | null
  trainerRerolls: number
  momentRerolls: number
  canRerollTrainer: boolean
  canRerollMoment: boolean
  /** Ninguém do elenco cabe e não há troca disponível. */
  isStuck: boolean
  onTrainerReroll: () => void
  onMomentReroll: () => void
  onForceDraw: () => void
  onSelectPokemon: (pokemon: Pokemon) => void
  /** Encaixa o escolhido direto na vaga sugerida. */
  onSlotClick: (slotIndex: number) => void
  onHoverPassive: (passive: HoveredPassive | null) => void
}

/** Lado esquerdo do draft: treinador sorteado, re-sorteios e lista de Pokémon. */
export function TrainerDraftPanel({
  formation,
  currentTrainer,
  team,
  selectedPokemonToPlace,
  trainerRerolls,
  momentRerolls,
  canRerollTrainer,
  canRerollMoment,
  isStuck,
  onTrainerReroll,
  onMomentReroll,
  onForceDraw,
  onSelectPokemon,
  onSlotClick,
  onHoverPassive,
}: TrainerDraftPanelProps) {
  return (
    <div className="space-y-3">
      <div className="bg-[#FFFFFF] border border-[#D5CFB1] rounded-xl p-4 shadow-sm relative">
        <span className="text-xs font-black text-[#6B664F] block">
          Saiu
        </span>
        <div className="mt-1 flex items-baseline gap-2">
          <h2 className="text-2xl font-black text-[#111111] tracking-tight leading-none">
            {currentTrainer.trainerName}
          </h2>
        </div>
        <div className="mt-1">
          <span className="text-xl font-black text-[#C2371F]">
            {currentTrainer.momentName}
          </span>
        </div>
        <p className="text-xs font-semibold text-[#6B664F] mt-1">
          {currentTrainer.title} • Gen {currentTrainer.generation}
        </p>
      </div>

      {/* Botões de Re-sorteio (Só habilitam se tiver alternativas válidas no banco) */}
      <div className="bg-[#F7F4E9] border border-[#D5CFB1] rounded-xl p-3 shadow-xs">
        <p className="text-sm font-bold text-[#645F4B] mb-2">Não curtiu? Sorteie de novo</p>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onTrainerReroll}
            disabled={!canRerollTrainer}
            title={!canRerollTrainer ? 'Sem outros treinadores disponíveis ou limite atingido' : ''}
            className="min-h-11 py-2 px-3 rounded-lg bg-[#FFFFFF] border-2 border-[#1A1A1A] hover:bg-[#F0ECE1] disabled:opacity-40 disabled:cursor-not-allowed text-sm font-black flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-xs"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Outro treinador ({trainerRerolls})
          </button>
          <button
            onClick={onMomentReroll}
            disabled={!canRerollMoment}
            title={!canRerollMoment ? 'Este treinador não possui outro momento cadastrado ou limite atingido' : ''}
            className="min-h-11 py-2 px-3 rounded-lg bg-[#FFFFFF] border-2 border-[#1A1A1A] hover:bg-[#F0ECE1] disabled:opacity-40 disabled:cursor-not-allowed text-sm font-black flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Outra fase dele ({momentRerolls})
          </button>
        </div>
        {isStuck && (
          <div className="mt-2 space-y-2">
            <p className="text-sm font-semibold text-[#4A4533]">
              Ninguém deste elenco cabe no seu time e não há troca disponível. O próximo sorteio é por nossa conta.
            </p>
            <button
              onClick={onForceDraw}
              className="w-full min-h-11 py-2 px-3 rounded-lg bg-[#C2371F] hover:bg-[#A32C17] text-white text-sm font-black cursor-pointer transition-all shadow-xs"
            >
              Sortear quem cabe, sem custo
            </button>
          </div>
        )}
      </div>

      {/* Lista Vertical de Escolha de Pokémon */}
      <div className="bg-[#FFFFFF] border border-[#D5CFB1] rounded-xl p-3 shadow-sm">
        <span className="text-sm font-black text-[#111111] block mb-2">
          Fique com um
        </span>

        <div className="space-y-2 md:max-h-[420px] md:overflow-y-auto md:pr-1">
          {getRosterCandidates(currentTrainer).map(poke => {
            const isSelected = selectedPokemonToPlace?.rosterSlotId === poke.rosterSlotId
            const isDuplicate = isRosterSlotAlreadyInTeam(team, poke)
            const isUnavailable = !canFitInTeam(team, formation, poke)
            const bestSlot = getBestSlot(team, formation, poke)
            const fitsDirectly = bestSlot !== null

            return (
              <div
                key={poke.rosterSlotId}
                className={`rounded-lg border-2 transition-all ${
                  isUnavailable
                    ? 'opacity-40 bg-gray-100 border-gray-300'
                    : isSelected
                    ? 'bg-[#FDF3E7] border-[#C2371F] shadow-xs'
                    : 'bg-[#FAF8F2] border-[#E5E0C8] hover:border-[#B5B095] hover:bg-white'
                }`}
              >
                <button
                  type="button"
                  disabled={isUnavailable}
                  aria-pressed={isSelected}
                  onClick={() => onSelectPokemon(poke)}
                  className="w-full p-2.5 max-sm:px-1.5 rounded-lg text-left flex items-center justify-between gap-2 cursor-pointer disabled:cursor-not-allowed"
                >
                  <span className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
                    <PokemonSprite src={poke.sprite} className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 object-contain" />
                    <span className="min-w-0">
                      <span className="block text-sm font-black text-[#111111]">{poke.species}</span>
                      {poke.name !== poke.species && (
                        <span className="text-[11px] font-semibold text-[#645F4B] block wrap-break-word max-w-52">
                          {poke.name}
                        </span>
                      )}
                      <span className="flex flex-wrap items-center gap-1 mt-0.5">
                        <span className="text-xs font-black text-amber-800 bg-amber-100 pr-1.5 rounded flex items-center gap-1">
                          <RoleIcon role={poke.primaryRole} className="w-5 h-5" />
                          {poke.primaryRole}
                          <Star className="w-3 h-3 fill-amber-600" />
                        </span>
                        {poke.roles.filter(role => role !== poke.primaryRole).map(role => (
                          <span key={role} className="flex" title={role}><RoleIcon role={role} className="w-5 h-5" /><span className="sr-only">{role}</span></span>
                        ))}
                      </span>
                      <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <TypeChips types={poke.types} />
                        <PokemonStats pokemon={poke} />
                      </span>
                    </span>
                  </span>

                  <span className="flex items-center gap-2 shrink-0">
                    <span className="text-2xl font-black text-[#111111] tabular-nums">{poke.rating}</span>
                    {(isUnavailable || !fitsDirectly) && (
                      <span className="max-w-16 text-center text-xs font-bold text-[#4A4533]">
                        {isDuplicate ? 'Já no time' : isUnavailable ? 'Sem vaga' : 'Abra espaço'}
                      </span>
                    )}
                  </span>
                </button>

                {isSelected && bestSlot !== null && (
                  <button
                    type="button"
                    onClick={() => onSlotClick(bestSlot)}
                    className="m-2 mt-0 w-[calc(100%-1rem)] min-h-11 rounded-lg bg-[#C2371F] hover:bg-[#A32C17] text-white text-sm font-black flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RoleIcon role={formation.slots[bestSlot]} className="w-6 h-6 border border-white/60" />
                    Colocar em {formation.slots[bestSlot]}{formation.slots[bestSlot] === poke.primaryRole && ' ★'}
                  </button>
                )}
                {poke.passive && (
                  <PassiveDetails passive={poke.passive} onHoverPassive={onHoverPassive} />
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
