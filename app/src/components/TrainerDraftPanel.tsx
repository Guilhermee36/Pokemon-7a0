import { RefreshCw, RotateCcw, Sparkles, Star } from 'lucide-react'
import { createDraftCandidate, isRosterSlotAlreadyInTeam } from '../engine/draft'
import type { HoveredPassive } from '../screens/gameTypes'
import type { Pokemon, TrainerMoment } from '../types/game'

interface TrainerDraftPanelProps {
  currentTrainer: TrainerMoment
  team: (Pokemon | null)[]
  selectedPokemonToPlace: Pokemon | null
  trainerRerolls: number
  momentRerolls: number
  canRerollTrainer: boolean
  canRerollMoment: boolean
  onTrainerReroll: () => void
  onMomentReroll: () => void
  onSelectPokemon: (pokemon: Pokemon) => void
  onHoverPassive: (passive: HoveredPassive | null) => void
}

/** Lado esquerdo do draft: treinador sorteado, re-sorteios e lista de Pokémon. */
export function TrainerDraftPanel({
  currentTrainer,
  team,
  selectedPokemonToPlace,
  trainerRerolls,
  momentRerolls,
  canRerollTrainer,
  canRerollMoment,
  onTrainerReroll,
  onMomentReroll,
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
      </div>

      {/* Lista Vertical de Escolha de Pokémon */}
      <div className="bg-[#FFFFFF] border border-[#D5CFB1] rounded-xl p-3 shadow-sm">
        <span className="text-[10px] font-black uppercase text-[#736E58] tracking-wider block mb-2">
          ESCOLHA UM POKÉMON ({currentTrainer.roster.length} DISPONÍVEIS):
        </span>

        <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
          {currentTrainer.roster.map((poke, rosterIndex) => {
            const candidate = createDraftCandidate(currentTrainer.id, rosterIndex, poke)
            const isSelected = selectedPokemonToPlace?.rosterSlotId === candidate.rosterSlotId
            const isDuplicate = isRosterSlotAlreadyInTeam(team, candidate)

            return (
              <div
                key={candidate.rosterSlotId}
                onClick={() => {
                  if (isDuplicate) {
                    alert('Este exemplar já está no seu time. Escolha outra vaga do elenco.')
                    return
                  }
                  onSelectPokemon(candidate)
                }}
                className={`p-2.5 rounded-lg border-2 flex items-center justify-between transition-all ${
                  isDuplicate
                    ? 'opacity-40 bg-gray-100 border-gray-300 cursor-not-allowed'
                    : isSelected
                    ? 'bg-[#FDF3E7] border-[#E24E34] shadow-xs cursor-pointer'
                    : 'bg-[#FAF8F2] border-[#E5E0C8] hover:border-[#B5B095] hover:bg-white cursor-pointer'
                }`}
              >
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <img src={poke.sprite} alt="" className="w-10 h-10 object-contain" />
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
                    isDuplicate
                      ? 'bg-gray-200 text-gray-500'
                      : isSelected
                      ? 'bg-[#E24E34] text-white'
                      : 'bg-[#EDE8D0] text-[#4A4533]'
                  }`}>
                    {isDuplicate ? 'REPETIDO' : isSelected ? 'CLIQUE NO SLOT' : 'ESCOLHER'}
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
