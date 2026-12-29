import { Download, Trophy } from 'lucide-react'
import type { MatchData } from './gameTypes'

interface ResultsScreenProps {
  matches: MatchData[]
  onPlayAgain: () => void
  onExportLog: () => void
}

export function ResultsScreen({ matches, onPlayAgain, onExportLog }: ResultsScreenProps) {
  const wins = matches.filter(m => m.won).length
  const isChampion = matches[6]?.won || false
  const isUnbeaten = wins === 7
  const kosFor = matches.reduce((acc, m) => acc + m.playerScore, 0)
  const kosAgainst = matches.reduce((acc, m) => acc + m.opponentScore, 0)
  const saldo = kosFor - kosAgainst
  const isPerfect = isUnbeaten && kosAgainst === 0

  return (
    <div className="max-w-2xl mx-auto w-full text-center space-y-5">
      <div className="w-14 h-14 rounded-2xl bg-[#E24E34] text-white flex items-center justify-center mx-auto shadow-md">
        <Trophy className="w-7 h-7" />
      </div>

      <div>
        <h2 className="text-3xl font-black text-[#111111] tracking-tight">Fim da Temporada!</h2>
        <p className="text-xs text-[#736E58] font-medium mt-1">
          Confira o desempenho oficial nos 5 Indicadores do 7a0:
        </p>
      </div>

      {/* Grid 3 em cima e 2 embaixo (Idêntico ao solicitado!) */}
      <div className="space-y-3">
        {/* Fileira Superior: 3 Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl bg-[#FFFFFF] border-2 border-[#D5CFB1] shadow-xs">
            <p className="text-[10px] font-black text-[#736E58] uppercase">Campeão</p>
            <p className={`text-base font-black mt-1 ${isChampion ? 'text-[#E24E34]' : 'text-[#99947D]'}`}>
              {isChampion ? 'SIM' : 'NÃO'}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FFFFFF] border-2 border-[#D5CFB1] shadow-xs">
            <p className="text-[10px] font-black text-[#736E58] uppercase">Invicto</p>
            <p className={`text-base font-black mt-1 ${isUnbeaten ? 'text-[#27AE60]' : 'text-[#99947D]'}`}>
              {isUnbeaten ? 'SIM' : 'NÃO'}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FFFFFF] border-2 border-[#D5CFB1] shadow-xs">
            <p className="text-[10px] font-black text-[#736E58] uppercase">7 Vitórias</p>
            <p className={`text-base font-black mt-1 ${wins === 7 ? 'text-[#E24E34]' : 'text-[#111111]'}`}>
              {wins} / 7
            </p>
          </div>
        </div>

        {/* Fileira Inferior: 2 Cards centralizados */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md mx-auto">
          <div className="p-3.5 rounded-xl bg-[#FFFFFF] border-2 border-[#D5CFB1] shadow-xs">
            <p className="text-[10px] font-black text-[#736E58] uppercase">Run Perfeita</p>
            <p className={`text-base font-black mt-1 ${isPerfect ? 'text-[#E24E34]' : 'text-[#99947D]'}`}>
              {isPerfect ? 'CONQUISTADA' : 'NÃO'}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FFFFFF] border-2 border-[#D5CFB1] shadow-xs">
            <p className="text-[10px] font-black text-[#736E58] uppercase">Saldo de KOs</p>
            <p className="text-base font-black mt-1 text-[#2980B9]">
              {saldo > 0 ? `+${saldo}` : saldo}
            </p>
          </div>
        </div>
      </div>

      {/* Ações Finais: Jogar de novo + Exportar Log JSON */}
      <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
        <button
          onClick={onPlayAgain}
          className="w-full sm:w-auto py-3 px-8 rounded-xl bg-[#E24E34] hover:bg-[#C93B23] text-white font-black text-sm uppercase tracking-wider transition-all shadow-md active:scale-98 cursor-pointer"
        >
          Jogar Nova Temporada
        </button>

        <button
          onClick={onExportLog}
          className="w-full sm:w-auto py-3 px-6 rounded-xl bg-[#FFFFFF] hover:bg-[#FAF8F2] border-2 border-[#1A1A1A] text-[#111111] font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-xs active:scale-98 cursor-pointer"
        >
          <Download className="w-4 h-4 text-[#E24E34]" />
          Baixar Log JSON de Teste
        </button>
      </div>
    </div>
  )
}
