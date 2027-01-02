import { ArrowLeft, Check, Lock } from 'lucide-react'
import { FEATS, trainerKey, type Career } from '../engine/career'
import { FORMATIONS, type TrainerMoment } from '../types/game'

const MODES = [{ id: 'x1', name: '1v1' }, { id: 'continuo', name: 'Contínuo' }] as const

interface CareerScreenProps {
  career: Career
  trainers: readonly TrainerMoment[]
  onBack: () => void
}

/** O que ficou das campanhas: conquistas, títulos por estilo e treinadores vencidos. */
export function CareerScreen({ career, trainers, onBack }: CareerScreenProps) {
  const names = new Map(trainers.map(({ trainerName }) => [trainerKey(trainerName), trainerName]))
  const beaten = Object.entries(career.beaten).sort((a, b) => b[1] - a[1])
  const stats = [
    { label: 'Campanhas', value: career.campaigns },
    { label: 'Títulos', value: career.titles },
    { label: 'Conquistas', value: `${career.feats.length} / ${FEATS.length}` },
    { label: 'Treinadores vencidos', value: `${beaten.length} / ${names.size}` },
  ]
  const titleMarks = [
    ...FORMATIONS.map(({ id, name }) => ({ id, name, done: career.titleFormations.includes(id) })),
    ...MODES.map(({ id, name }) => ({ id, name: `Modo ${name}`, done: career.titleModes.includes(id) })),
  ]

  return (
    <div className="max-w-3xl mx-auto w-full space-y-5 my-auto">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">Sua carreira</h2>
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 py-2 px-4 rounded-lg bg-[#1A1A1A] hover:bg-[#333333] text-white text-xs font-black uppercase cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </button>
      </div>
      <p className="text-xs font-semibold text-[#645F4B]">
        Nada aqui dá força nas lutas. Fica guardado só neste navegador.
      </p>

      <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
        {stats.map(({ label, value }) => (
          <div key={label} className="bg-[#F7F4E9] border border-[#D5CFB1] rounded-xl p-3 flex flex-col justify-between">
            <dt className="text-[10px] font-black uppercase text-[#645F4B]">{label}</dt>
            <dd className="text-xl font-black text-[#111111]">{value}</dd>
          </div>
        ))}
      </dl>

      <section className="space-y-2">
        <h3 className="text-sm font-black text-[#111111]">Conquistas</h3>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {FEATS.map(feat => {
            const isDone = career.feats.includes(feat.id)
            const isHidden = feat.secret && !isDone
            return (
              <li key={feat.id} className={`flex items-start gap-2.5 rounded-xl border-2 p-3 ${isDone ? 'bg-[#FFFFFF] border-[#1E7A44]' : 'bg-[#F7F4E9] border-[#D5CFB1]'}`}>
                <span className={`mt-0.5 w-6 h-6 shrink-0 rounded-full flex items-center justify-center ${isDone ? 'bg-[#1E7A44] text-white' : 'bg-[#E5E0C8] text-[#645F4B]'}`}>
                  {isDone ? <Check className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
                </span>
                <span>
                  <span className="block text-sm font-black text-[#111111]">
                    {isHidden ? 'Conquista secreta' : feat.name}
                    <span className="sr-only">{isDone ? ' (feita)' : ' (a fazer)'}</span>
                  </span>
                  <span className="block text-xs text-[#4A4533]">{isHidden ? 'Você descobre quando acontecer.' : feat.description}</span>
                </span>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="space-y-2">
        <h3 className="text-sm font-black text-[#111111]">Já foi campeão com</h3>
        <ul className="flex flex-wrap gap-1.5">
          {titleMarks.map(({ id, name, done }) => (
            <li key={id} className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${done ? 'bg-[#1E7A44] text-white' : 'bg-[#E5E0C8] text-[#4A4533]'}`}>
              {done && <Check className="w-3.5 h-3.5" aria-label="Feito:" />}
              {name}
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-2">
        <h3 className="text-sm font-black text-[#111111]">Treinadores vencidos</h3>
        {beaten.length === 0
          ? <p className="text-xs text-[#645F4B]">Vença uma partida e o treinador entra nesta lista.</p>
          : (
            <ul className="flex flex-wrap gap-1.5">
              {beaten.map(([key, count]) => (
                <li key={key} className="px-2.5 py-1 rounded-lg bg-[#FFFFFF] border border-[#D5CFB1] text-xs font-bold text-[#111111]">
                  {names.get(key) ?? key}{count > 1 && <span className="text-[#645F4B]"> ×{count}</span>}
                </li>
              ))}
            </ul>
          )}
      </section>
    </div>
  )
}
