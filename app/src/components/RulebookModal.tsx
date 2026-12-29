import { BookOpen, X } from 'lucide-react'
import { DUEL_CONFIG, ELIMINATION_CONFIG, formatPlayerBonus, SUPPORT_CONFIG, TYPE_CONFIG } from '../engine/config'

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
            <p>O Rating é a métrica principal. Cada ponto de diferença ajusta a margem do duelo em {DUEL_CONFIG.ratingWeight}. Os bônus abaixo são pontos dessa margem, não porcentagem.</p>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-[#D5CFB1] space-y-1">
            <h3 className="font-black text-sm text-[#111111]">2. Triângulo Tático Simétrico</h3>
            <p>• <strong>Veloz vs Ofensivo Frágil</strong>: Veloz ganha iniciativa (+{DUEL_CONFIG.initiative.bonus}) sobre atacantes com defesa baixa.</p>
            <p>• <strong>Tanque anula Velocidade</strong>: Se a Defesa for ≥ {DUEL_CONFIG.tankDefense}, a velocidade do rival perde relevância.</p>
            <p>• <strong>Defesa</strong>: Defesa excedente anula o ataque rival, mas não vira ataque próprio.</p>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-[#D5CFB1] space-y-1">
            <h3 className="font-black text-sm text-[#111111]">3. Passiva de Suporte Exige Slot de Suporte!</h3>
            <p>Quem ocupa o slot <strong>Suporte</strong> ajuda o time todo, mesmo sem ser escalado na partida. Sem passiva própria, vale +{SUPPORT_CONFIG.defaultBonus}.</p>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-[#D5CFB1] space-y-1">
            <h3 className="font-black text-sm text-[#111111]">4. Níveis de Dificuldade</h3>
            <p>Cada nível soma ou tira pontos do jogador em todos os duelos.</p>
            <p>• <strong>Fácil ({formatPlayerBonus('facil')})</strong>: IA escolhe ao acaso.</p>
            <p>• <strong>Médio ({formatPlayerBonus('medio')})</strong>: IA escala seus melhores Pokémon e counters diretos.</p>
            <p>• <strong>Difícil ({formatPlayerBonus('dificil')})</strong>: IA dá mais peso aos counters e, contra times muito ofensivos, também a Velozes e Tanques.</p>
            <p>Dificuldade e modo ficam travados quando a campanha começa.</p>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-[#D5CFB1] space-y-1">
            <h3 className="font-black text-sm text-[#111111]">5. Tipos</h3>
            <p>A vantagem de tipo vai de -{TYPE_CONFIG.cap} a +{TYPE_CONFIG.cap}, contando fraquezas, resistências e imunidades dos dois lados.</p>
            <p>A partir de {TYPE_CONFIG.repeatedFrom} Pokémon do mesmo tipo, o time perde {TYPE_CONFIG.penaltyPerRepeated} por repetição.</p>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-[#D5CFB1] space-y-1">
            <h3 className="font-black text-sm text-[#111111]">6. Campanha e Eliminação</h3>
            <p>São 7 partidas. No grupo, é preciso vencer {ELIMINATION_CONFIG.groupWinsNeeded} das 3.</p>
            <p>{ELIMINATION_CONFIG.knockoutLossEnds ? 'Das oitavas em diante, uma derrota encerra a campanha.' : 'Das oitavas em diante, a campanha segue mesmo com derrota.'}</p>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-[#D5CFB1] space-y-1">
            <h3 className="font-black text-sm text-[#111111]">7. Modos e Desempate</h3>
            <p>• <strong>1v1</strong>: cada Pokémon luta uma vez.</p>
            <p>• <strong>Contínuo</strong>: quem vence continua, com fadiga de {DUEL_CONFIG.fatiguePerWin} por vitória seguida.</p>
            <p>• <strong>Desempate</strong>: a final em 1v1 pode empatar. Os 6 voltam, do mais veloz ao mais lento, no formato Contínuo.</p>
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
