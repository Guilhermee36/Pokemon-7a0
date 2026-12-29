import { FormationCard } from '../components/FormationCard'
import { FORMATIONS, type Formation } from '../types/game'

interface FormationScreenProps {
  onSelectFormation: (formation: Formation) => void
}

export function FormationScreen({ onSelectFormation }: FormationScreenProps) {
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
    </div>
  )
}
