import type { ReactNode } from 'react'
import { BookOpen, X } from 'lucide-react'
import {
  ARENA_CONFIG,
  DRAFT_CONFIG,
  DUEL_CONFIG,
  ELIMINATION_CONFIG,
  formatPlayerBonus,
  ROUNDS,
  SUPPORT_CONFIG,
  TYPE_CONFIG,
} from '../engine/config'
import { SWAP_CONFIG } from '../engine/troca'

const { initiative } = DUEL_CONFIG
const groupRounds = ROUNDS.filter(round => round.stage === 'grupo').length
const format = (value: number) => value.toLocaleString('pt-BR')
/** Chance, em %, de vencer um duelo igual com essa margem a favor. */
const chance = (margin: number) => Math.round(100 / (1 + Math.exp(-margin / DUEL_CONFIG.logisticScale)))

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="bg-white p-3.5 rounded-xl border border-[#D5CFB1] space-y-1">
      <h3 className="font-black text-sm text-[#111111]">{title}</h3>
      {children}
    </section>
  )
}

interface RulebookModalProps {
  onClose: () => void
}

export function RulebookModal({ onClose }: RulebookModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FAF8F2] border-4 border-[#1A1A1A] rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 shadow-2xl relative space-y-5">
        <div className="flex items-center justify-between border-b-2 border-[#D5CFB1] pb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#C2371F]" />
            <h2 className="text-xl font-black text-[#111111] uppercase tracking-tight">
              Guia de Regras
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Fechar"
            className="w-11 h-11 flex items-center justify-center rounded-lg hover:bg-[#EDE8D0] text-black cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-4 text-sm text-[#2A2A2A] leading-relaxed">
          <Section title="1. Sorteio e draft">
            <p>Cada sorteio traz um treinador, em um momento da carreira. Escolha um Pokémon dele e encaixe em um slot que aceite uma das suas funções.</p>
            <p>• São {DRAFT_CONFIG.trainerRerolls} trocas de treinador e {DRAFT_CONFIG.momentRerolls} de momento para o draft inteiro.</p>
            <p>• Para abrir espaço, clique em um Pokémon do campo e mova-o para outro slot, ou troque dois de lugar.</p>
            <p>• Se ninguém couber e as trocas não resolverem, o próximo sorteio é grátis e traz alguém que cabe.</p>
          </Section>

          <Section title="2. Rating: a base do duelo">
            <p>Cada ponto de diferença no Rating muda a margem do duelo em {format(DUEL_CONFIG.ratingWeight)}. Todos os bônus deste guia são pontos dessa margem, não porcentagem: em um duelo igual, +3 leva a chance de 50% para cerca de {chance(3)}%, e +15, para cerca de {chance(15)}%.</p>
          </Section>

          <Section title="3. Ataque, defesa e velocidade">
            <p>• <strong>Ataque</strong>: conta o que passar da Defesa do rival, com peso {format(DUEL_CONFIG.attackVsDefenseWeight)}. Defesa sobrando não vira ataque.</p>
            <p>• <strong>Velocidade</strong>: tem peso {format(DUEL_CONFIG.speedWeight)}, que cai para {format(DUEL_CONFIG.speedWeightAgainstTank)} contra um tanque (Defesa {DUEL_CONFIG.tankDefense} ou mais).</p>
            <p>• <strong>Iniciativa</strong>: +{format(initiative.bonus)} para quem tem Velocidade {initiative.minSpeed} ou mais contra um atacante frágil (Ataque {initiative.minTargetOffense} ou mais e Defesa abaixo de {initiative.maxTargetDefense}).</p>
          </Section>

          <Section title="4. Função ideal e suporte">
            <p>• <strong>Função ideal (★)</strong>: o Pokémon no slot da sua função principal ganha +{format(DUEL_CONFIG.positionBonus)}.</p>
            <p>• <strong>Suporte</strong>: quem ocupa um slot Suporte ajuda o time todo, mesmo sem ser escalado. Vale o número da habilidade dele ou, sem habilidade, +{format(SUPPORT_CONFIG.defaultBonus)}. Fora do slot Suporte, a habilidade não conta.</p>
            <p>Com dois ou mais suportes, o maior bônus conta inteiro e cada um dos outros conta {format(SUPPORT_CONFIG.extraSupportShare * 100)}% do seu valor.</p>
            <p>O adversário segue a mesma regra, com cada Pokémon na sua função principal.</p>
          </Section>

          <Section title="5. Tipos">
            <p>Um golpe supereficaz vale {format(TYPE_CONFIG.superEffective)}, cada resistência tira {format(TYPE_CONFIG.resisted)} e a imunidade tira {format(TYPE_CONFIG.immune)}. A vantagem de um lado desconta a do outro, e o total fica entre -{TYPE_CONFIG.cap} e +{TYPE_CONFIG.cap}.</p>
            <p>Repetir tipo custa caro: com {TYPE_CONFIG.repeatedFrom} Pokémon do mesmo tipo o time perde {format(TYPE_CONFIG.penaltyPerRepeated)}, e mais {format(TYPE_CONFIG.penaltyPerRepeated)} a cada repetição seguinte.</p>
          </Section>

          <Section title="6. Arenas">
            <p>Cada partida acontece em uma arena. Quem tem um tipo favorecido ganha +{format(ARENA_CONFIG.points)}, e quem tem um tipo prejudicado perde {format(ARENA_CONFIG.points)}. Com um tipo de cada, os efeitos se anulam. Vale para os dois lados.</p>
          </Section>

          <Section title="7. Dificuldade">
            <p>Cada nível soma ou tira pontos do jogador em todos os duelos.</p>
            <p>• <strong>Fácil ({formatPlayerBonus('facil')})</strong>: o adversário escala ao acaso.</p>
            <p>• <strong>Médio ({formatPlayerBonus('medio')})</strong>: ele prefere os melhores ratings e quem tem vantagem de tipo contra o seu time, com alguma variação.</p>
            <p>• <strong>Difícil ({formatPlayerBonus('dificil')})</strong>: a vantagem de tipo pesa mais e ele valoriza Suportes. Contra times muito ofensivos, também busca Velozes e tanques. Aproveita bem a arena.</p>
            <p>Dificuldade e luta são escolhidas na tela inicial.</p>
          </Section>

          <Section title="8. Campanha e eliminação">
            <p>São {ROUNDS.length} partidas: {groupRounds} de grupo, oitavas, quartas, semifinal e final. Você escala 3 Pokémon por partida; na final, entram os 6.</p>
            {ELIMINATION_CONFIG.groupWinsNeeded > 0 && (
              <p>No grupo, é preciso vencer {ELIMINATION_CONFIG.groupWinsNeeded} das {groupRounds}.</p>
            )}
            <p>{ELIMINATION_CONFIG.knockoutLossEnds ? 'Das oitavas em diante, uma derrota encerra a campanha.' : 'Das oitavas em diante, a campanha segue mesmo com derrota.'}</p>
            <p>Uma copa muda só quem são os rivais. O draft continua com todos os treinadores.</p>
            <p>"Pular a campanha" joga o que falta com as mesmas regras, escalando os seus 3 melhores ratings.</p>
          </Section>

          <Section title="9. Modos e desempate">
            <p>• <strong>1v1</strong>: cada Pokémon luta uma vez, na ordem em que foi escolhido.</p>
            <p>• <strong>Contínuo</strong>: quem vence continua, com {DUEL_CONFIG.fatiguePerWin} pontos a menos por vitória seguida, até um time ficar sem Pokémon.</p>
            <p>• <strong>Desempate</strong>: a final em 1v1 pode terminar empatada. Os 6 voltam, do mais veloz ao mais lento, no formato Contínuo.</p>
          </Section>

          <Section title="10. Troca depois da vitória">
            <p>Depois de vencer uma partida, você pode dar um Pokémon do time e ficar com um dos que o rival escalou, em um slot que aceite a função dele. Vale {SWAP_CONFIG.perCampaign} vez por campanha.</p>
          </Section>

          <Section title="11. Desafio do Dia">
            <p>A data define a formação, o modo, os sorteios, os rivais e as arenas. Só o primeiro resultado do dia conta. Um desafio começado continua de onde parou, e abandonar a campanha no meio vale como resultado. Se o catálogo de treinadores mudar, o desafio muda junto.</p>
          </Section>

          <Section title="12. Acontecimentos">
            <p>Antes das oitavas, e às vezes antes da semifinal, algo sai do roteiro e você escolhe entre duas saídas. A escolha mostra os efeitos, vale na hora e não volta atrás. Quem pula a campanha fica sem os efeitos.</p>
          </Section>

          <Section title="13. Conquistas">
            <p>• <strong>Carreira</strong>: as conquistas e os treinadores vencidos ficam neste navegador e não dão força nas lutas.</p>
            <p>• <strong>Invicto</strong>: vencer as {ROUNDS.length} partidas. • <strong>Run Perfeita</strong>: vencer todas sem perder nenhuma luta.</p>
            <p>• <strong>Saldo de KOs</strong>: lutas vencidas menos perdidas, sem contar o desempate.</p>
          </Section>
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
