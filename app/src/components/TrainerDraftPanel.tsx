import { RefreshCw, RotateCcw, Sparkles, Star } from 'lucide-react'
import { canFitInTeam, getRosterCandidates, isCompatible, isRosterSlotAlreadyInTeam, type Team } from '../engine/draft'
import type { HoveredPassive } from '../screens/gameTypes'
import type { Formation, Pokemon, TrainerMoment } from '../types/game'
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
    <div className="md:col-span-5 space-y-3">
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

        <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
          {getRosterCandidates(currentTrainer).map(poke => {
            const isSelected = selectedPokemonToPlace?.rosterSlotId === poke.rosterSlotId
            const isDuplicate = isRosterSlotAlreadyInTeam(team, poke)
            const isUnavailable = !canFitInTeam(team, formation, poke)
            const fitsDirectly = formation.slots.some((role, index) => !team[index] && isCompatible(poke, role))

            return (
              <div
                key={poke.rosterSlotId}
                onClick={() => {
                  if (!isUnavailable) onSelectPokemon(poke)
                }}
                className={`p-2.5 rounded-lg border-2 flex items-center justify-between transition-all ${
                  isUnavailable
                    ? 'opacity-40 bg-gray-100 border-gray-300 cursor-not-allowed'
                    : isSelected
                    ? 'bg-[#FDF3E7] border-[#E24E34] shadow-xs cursor-pointer'
                    : 'bg-[#FAF8F2] border-[#E5E0C8] hover:border-[#B5B095] hover:bg-white cursor-pointer'
                }`}
              >
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <PokemonSprite src={poke.sprite} className="w-10 h-10 object-contain" />
                  <div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-xs font-black text-[#111111]">{poke.species}</span>
                      <span className="text-[9px] font-bold text-[#736E58] uppercase">
                        {poke.roles.join('/')}
                      </span>
                    </div>
                    {poke.name !== poke.species && (
                      <span className="text-[9px] font-semibold text-[#736E58] block truncate max-w-52">
                        {poke.name}
                      </span>
                    )}

                    <div className="flex items-center gap-1 mt-0.5">
                      <span className="text-[9px] font-black text-amber-700 bg-amber-100 px-1 py-0.2 rounded flex items-center gap-0.5">
                        <Star className="w-2.5 h-2.5 fill-amber-600" />
                        {poke.primaryRole}
                      </span>
                    </div>

                    {poke.passive && (
                      <div 
                        className="mt-1 flex items-center gap-1 cursor-help w-fit"
                        onMouseEnter={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect()
                          onHoverPassive({
                            name: poke.passive!.name,
                            desc: poke.passive!.description,
                            value: poke.passive!.value,
                            x: rect.right,
                            y: rect.top
                          })
                        }}
                        onMouseLeave={() => onHoverPassive(null)}
                      >
                        <span className="text-[9px] font-black text-purple-700 bg-purple-100 px-1.5 py-0.5 rounded flex items-center gap-1">
                          <Sparkles className="w-2.5 h-2.5" />
                          {poke.passive.name}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-base font-black text-[#111111]">{poke.rating}</span>
                  <span className={`text-[10px] font-bold px-2 py-1 rounded transition-colors ${
                    isUnavailable
                      ? 'bg-gray-200 text-gray-500'
                      : isSelected
                      ? 'bg-[#E24E34] text-white'
                      : 'bg-[#EDE8D0] text-[#4A4533]'
                  }`}>
                    {isDuplicate ? 'REPETIDO'
                      : isUnavailable ? 'SEM VAGA'
                      : !fitsDirectly ? 'ABRA ESPAÇO'
                      : isSelected ? 'CLIQUE NO SLOT' : 'ESCOLHER'}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
