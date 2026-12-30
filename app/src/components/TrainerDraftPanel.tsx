import { RefreshCw, RotateCcw, Star } from 'lucide-react'
import { canFitInTeam, getRosterCandidates, isCompatible, isRosterSlotAlreadyInTeam, type Team } from '../engine/draft'
import type { HoveredPassive } from '../screens/gameTypes'
import type { Formation, Pokemon, TrainerMoment } from '../types/game'
import { PassiveDetails } from './PassiveDetails'
import { PokemonSprite } from './PokemonSprite'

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
  onHoverPassive,
}: TrainerDraftPanelProps) {
  return (
    <div className="space-y-3">
      <div className="bg-[#FFFFFF] border border-[#D5CFB1] rounded-xl p-4 shadow-sm relative">
        <span className="text-[10px] font-black uppercase text-[#99947D] tracking-widest block">
          SAIU
        </span>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-xl font-bold text-[#736E58]">TR</span>
          <h2 className="text-2xl font-black text-[#111111] tracking-tight leading-none">
            {currentTrainer.trainerName}
          </h2>
        </div>
        <div className="mt-1">
          <span className="text-xl font-black text-[#E24E34]">
            {currentTrainer.momentName}
          </span>
        </div>
        <p className="text-[10px] font-semibold text-[#8C876F] mt-1 uppercase">
          {currentTrainer.title} • Gen {currentTrainer.generation}
        </p>
      </div>

      {/* Botões de Re-sorteio (Só habilitam se tiver alternativas válidas no banco) */}
      <div className="bg-[#F7F4E9] border border-[#D5CFB1] rounded-xl p-3 shadow-xs">
        <p className="text-[10px] font-bold text-[#736E58] uppercase tracking-wider mb-2">
          NÃO CURTIU? RE-SORTEIE ({trainerRerolls + momentRerolls} RESTANTES)
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onTrainerReroll}
            disabled={!canRerollTrainer}
            title={!canRerollTrainer ? 'Sem outros treinadores disponíveis ou limite atingido' : ''}
            className="py-2 px-3 rounded-lg bg-[#FFFFFF] border-2 border-[#1A1A1A] hover:bg-[#F0ECE1] disabled:opacity-30 disabled:cursor-not-allowed text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer uppercase transition-all shadow-xs"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Outro Treinador ({trainerRerolls})
          </button>
          <button
            onClick={onMomentReroll}
            disabled={!canRerollMoment}
            title={!canRerollMoment ? 'Este treinador não possui outro momento cadastrado ou limite atingido' : ''}
            className="py-2 px-3 rounded-lg bg-[#FFFFFF] border-2 border-[#1A1A1A] hover:bg-[#F0ECE1] disabled:opacity-30 disabled:cursor-not-allowed text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer uppercase transition-all shadow-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Outro Momento ({momentRerolls})
          </button>
        </div>
        {isStuck && (
          <div className="mt-2 space-y-2">
            <p className="text-[11px] font-semibold text-[#4A4533]">
              Ninguém deste elenco cabe no seu time e não há troca disponível. O próximo sorteio é por nossa conta.
            </p>
            <button
              onClick={onForceDraw}
              className="w-full py-2 px-3 rounded-lg bg-[#E24E34] hover:bg-[#C93B23] text-white text-xs font-black uppercase cursor-pointer transition-all shadow-xs"
            >
              Sortear quem cabe, sem custo
            </button>
          </div>
        )}
      </div>

      {/* Lista Vertical de Escolha de Pokémon */}
      <div className="bg-[#FFFFFF] border border-[#D5CFB1] rounded-xl p-3 shadow-sm">
        <span className="text-[10px] font-black uppercase text-[#736E58] tracking-wider block mb-2">
          ESCOLHA UM POKÉMON ({currentTrainer.roster.length} DISPONÍVEIS):
        </span>

        <div className="space-y-2 md:max-h-[320px] md:overflow-y-auto md:pr-1">
          {getRosterCandidates(currentTrainer).map(poke => {
            const isSelected = selectedPokemonToPlace?.rosterSlotId === poke.rosterSlotId
            const isDuplicate = isRosterSlotAlreadyInTeam(team, poke)
            const isUnavailable = !canFitInTeam(team, formation, poke)
            const fitsDirectly = formation.slots.some((role, index) => !team[index] && isCompatible(poke, role))

            return (
              <div
                key={poke.rosterSlotId}
                className={`rounded-lg border-2 transition-all ${
                  isUnavailable
                    ? 'opacity-40 bg-gray-100 border-gray-300'
                    : isSelected
                    ? 'bg-[#FDF3E7] border-[#E24E34] shadow-xs'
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
                    <PokemonSprite src={poke.sprite} className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 object-contain" />
                    <span className="min-w-0">
                      <span className="block text-xs font-black text-[#111111]">{poke.species}</span>
                      {poke.name !== poke.species && (
                        <span className="text-[9px] font-semibold text-[#736E58] block wrap-break-word max-w-52">
                          {poke.name}
                        </span>
                      )}
                      <span className="flex flex-wrap items-center gap-1 mt-0.5">
                        <span className="text-[9px] font-black text-amber-700 bg-amber-100 px-1 rounded flex items-center gap-0.5">
                          <Star className="w-2.5 h-2.5 fill-amber-600" />
                          {poke.primaryRole}
                        </span>
                        {poke.roles.filter(role => role !== poke.primaryRole).map(role => (
                          <span key={role} className="text-[9px] font-bold text-[#736E58] bg-[#EDE8D0] px-1 rounded">{role}</span>
                        ))}
                      </span>
                    </span>
                  </span>

                  <span className="flex items-center gap-2 shrink-0">
                    <span className="text-base font-black text-[#111111]">{poke.rating}</span>
                    <span className={`max-w-20 text-center text-[10px] font-bold px-2 py-1 rounded transition-colors ${
                      isUnavailable
                        ? 'bg-gray-200 text-gray-500'
                        : isSelected
                        ? 'bg-[#E24E34] text-white'
                        : 'bg-[#EDE8D0] text-[#4A4533]'
                    }`}>
                      {isDuplicate ? 'REPETIDO'
                        : isUnavailable ? 'SEM VAGA'
                        : !fitsDirectly ? 'ABRA ESPAÇO'
                        : isSelected ? 'ESCOLHA O SLOT' : 'ESCOLHER'}
                    </span>
                  </span>
                </button>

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
