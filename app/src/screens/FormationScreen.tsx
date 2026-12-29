import { History, Play } from 'lucide-react'
import { FormationCard } from '../components/FormationCard'
import type { DraftState } from '../engine/draft'
import { FORMATIONS, type Formation } from '../types/game'

interface FormationScreenProps {
  onSelectFormation: (formation: Formation) => void
  /** Draft interrompido que ainda pode continuar. */
  savedDraft: DraftState | null
  onResumeDraft: () => void
  onDiscardDraft: () => void
  onOpenHistory: () => void
}

export function FormationScreen({
  onSelectFormation,
  savedDraft,
  onResumeDraft,
  onDiscardDraft,
  onOpenHistory,
}: FormationScreenProps) {
  return (
    <div className="max-w-4xl mx-auto w-full text-center space-y-5">
      <div className="space-y-1.5">
        <span className="text-xs font-black uppercase tracking-widest text-[#E24E34] bg-[#E24E34]/10 px-3 py-1 rounded-full border border-[#E24E34]/20">
          Pré-Jogo
        </span>
        <h2 className="text-3xl font-black text-[#1A1A1A] tracking-tight">Escolha a Formação Tática</h2>
        <p className="text-xs text-[#736E58] font-medium">
          Defina a distribuição dos 6 slots funcionais no campo de batalha 3x2.
        </p>
      </div>

      {savedDraft && (
        <section className="max-w-2xl mx-auto bg-[#FFFFFF] border-2 border-[#E24E34] rounded-xl p-4 text-left shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-black text-[#111111]">Você tem um draft pela metade</h3>
            <p className="text-xs text-[#736E58] font-medium">
              {savedDraft.formation.name}, com {savedDraft.team.filter(pokemon => pokemon !== null).length} de 6 Pokémon.
              Escolher uma formação abaixo começa outro no lugar dele.
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={onDiscardDraft}
              className="py-2 px-3 rounded-lg bg-[#F7F4E9] hover:bg-[#EFEAD8] border border-[#D5CFB1] text-xs font-black uppercase text-[#4A4533] cursor-pointer"
            >
              Descartar
            </button>
            <button
              onClick={onResumeDraft}
              className="flex-1 py-2 px-4 rounded-lg bg-[#E24E34] hover:bg-[#C93B23] text-white text-xs font-black uppercase flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              Continuar draft
            </button>
          </div>
        </section>
      )}

      {/* Grid 3 em cima e 2 embaixo */}
      <div className="space-y-3">
        {/* Fileira Superior: 3 Formações */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {FORMATIONS.slice(0, 3).map(f => (
            <FormationCard key={f.id} formation={f} onSelect={onSelectFormation} />
          ))}
        </div>

        {/* Fileira Inferior: 2 Formações centralizadas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto">
          {FORMATIONS.slice(3, 5).map(f => (
            <FormationCard key={f.id} formation={f} onSelect={onSelectFormation} />
          ))}
        </div>
      </div>

      <button
        onClick={onOpenHistory}
        className="inline-flex items-center gap-2 py-2 px-4 rounded-lg bg-[#FFFFFF] hover:bg-[#FAF8F2] border-2 border-[#1A1A1A] text-xs font-black uppercase cursor-pointer shadow-xs"
      >
        <History className="w-4 h-4 text-[#E24E34]" />
        Histórico de partidas
      </button>
    </div>
  )
}
