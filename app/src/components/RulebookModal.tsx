import { BookOpen, X } from 'lucide-react'

interface RulebookModalProps {
  onClose: () => void
}

export function RulebookModal({ onClose }: RulebookModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FAF8F2] border-4 border-[#1A1A1A] rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 shadow-2xl relative space-y-5">
        <div className="flex items-center justify-between border-b-2 border-[#D5CFB1] pb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#E24E34]" />
            <h2 className="text-xl font-black text-[#111111] uppercase tracking-tight">
              Manual de Variáveis & Mecânicas do Motor
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-[#EDE8D0] text-black cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-4 text-xs text-[#2A2A2A] leading-relaxed">
          <div className="bg-white p-3.5 rounded-xl border border-[#D5CFB1] space-y-1">
            <h3 className="font-black text-sm text-[#111111]">1. Overall (Rating 50-99) — O Maior Peso</h3>
            <p>O Rating é a métrica principal. Cada ponto de diferença ajusta a margem base do duelo em 0.45x.</p>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-[#D5CFB1] space-y-1">
            <h3 className="font-black text-sm text-[#111111]">2. Triângulo Tático Simétrico</h3>
            <p>• <strong>Veloz vs Ofensivo Frágil</strong>: Veloz ganha iniciativa (+3.5%) sobre atacantes com defesa baixa.</p>
            <p>• <strong>Tanque anula Velocidade</strong>: Se a Defesa for ≥ 92, a velocidade do rival perde relevância.</p>
            <p>• <strong>Defesa</strong>: Defesa excedente anula o ataque rival, mas não vira ataque próprio.</p>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-[#D5CFB1] space-y-1">
            <h3 className="font-black text-sm text-[#111111]">3. Passiva de Suporte Exige Slot de Suporte!</h3>
            <p>O buff passivo de suporte só é ativado se o Pokémon estiver posicionado no slot funcional <strong>Suporte</strong>.</p>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-[#D5CFB1] space-y-1">
            <h3 className="font-black text-sm text-[#111111]">4. Níveis de Dificuldade da IA</h3>
            <p>• <strong>Fácil</strong>: IA escolhe semi-aleatoriamente e o jogador recebe +2% de reforço geral de sorte.</p>
            <p>• <strong>Médio</strong>: IA escala seus melhores Pokémon e counters diretos.</p>
            <p>• <strong>Difícil (Mind Games)</strong>: IA prevê que você tentará counterar as forças dela e escala os counters dos seus counters.</p>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="py-2 px-6 rounded-xl bg-[#1A1A1A] text-white font-black text-xs uppercase cursor-pointer"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  )
}
