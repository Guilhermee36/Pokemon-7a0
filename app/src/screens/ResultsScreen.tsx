import { Download, History, Trophy } from 'lucide-react'
import { summarizeCampaign, type Campaign } from '../engine/campaign'
import type { SaveStatus } from './gameTypes'

const SAVE_LABELS: Record<SaveStatus, string> = {
  salvando: 'Salvando no histórico…',
  salva: 'Partida salva no histórico.',
  local: 'Partida salva no histórico, só neste navegador.',
  falhou: 'Não foi possível salvar esta partida no histórico.',
}

interface ResultsScreenProps {
  campaign: Campaign
  saveStatus: SaveStatus
  onPlayAgain: () => void
  onOpenHistory: () => void
  onExportLog: () => void
}

export function ResultsScreen({ campaign, saveStatus, onPlayAgain, onOpenHistory, onExportLog }: ResultsScreenProps) {
  const {
    champion: isChampion,
    unbeaten: isUnbeaten,
    perfect: isPerfect,
    koBalance: saldo,
    wins,
    losses,
  } = summarizeCampaign(campaign)
  const lastRound = campaign.rounds[campaign.currentRound]
  const outcome = isChampion
    ? `Título conquistado contra ${lastRound.opponent.trainerName}!`
    : lastRound.stage === 'grupo'
    ? `Eliminado na fase de grupos, com ${wins} ${wins === 1 ? 'vitória' : 'vitórias'} em ${wins + losses} partidas.`
    : `Eliminado por ${lastRound.opponent.trainerName} na ${lastRound.name}.`

  return (
    <div className="max-w-2xl mx-auto w-full text-center space-y-5">
      <div className="w-14 h-14 rounded-2xl bg-[#E24E34] text-white flex items-center justify-center mx-auto shadow-md">
        <Trophy className="w-7 h-7" />
      </div>

      <div>
        <h2 className="text-3xl font-black text-[#111111] tracking-tight">{isChampion ? 'Campeão da Liga!' : 'Fim da Temporada!'}</h2>
        <p className="text-sm font-bold text-[#4A4533] mt-1">{outcome}</p>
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
      <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap items-center justify-center gap-3">
        <button
          onClick={onPlayAgain}
          className="w-full sm:w-auto whitespace-nowrap py-3 px-8 rounded-xl bg-[#E24E34] hover:bg-[#C93B23] text-white font-black text-sm uppercase tracking-wider transition-all shadow-md active:scale-98 cursor-pointer"
        >
          Jogar Nova Temporada
        </button>

        <button
          onClick={onOpenHistory}
          className="w-full sm:w-auto whitespace-nowrap py-3 px-6 rounded-xl bg-[#FFFFFF] hover:bg-[#FAF8F2] border-2 border-[#1A1A1A] text-[#111111] font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-xs active:scale-98 cursor-pointer"
        >
          <History className="w-4 h-4 text-[#E24E34]" />
          Histórico
        </button>

        <button
          onClick={onExportLog}
          className="w-full sm:w-auto whitespace-nowrap py-3 px-6 rounded-xl bg-[#FFFFFF] hover:bg-[#FAF8F2] border-2 border-[#1A1A1A] text-[#111111] font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-xs active:scale-98 cursor-pointer"
        >
          <Download className="w-4 h-4 text-[#E24E34]" />
          Baixar Log JSON de Teste
        </button>
      </div>
      <p role="status" className="text-xs font-semibold text-[#736E58]">{SAVE_LABELS[saveStatus]}</p>
    </div>
  )
}
