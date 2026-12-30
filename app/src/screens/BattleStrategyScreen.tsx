import { Swords } from 'lucide-react'
import { PokemonName } from '../components/PokemonName'
import { PokemonSprite } from '../components/PokemonSprite'
import type { Campaign } from '../engine/campaign'
import { formatTypes } from './labels'

interface BattleStrategyScreenProps {
  campaign: Campaign
  playerLineup: readonly number[]
  onTogglePokemon: (teamIndex: number) => void
  onStartMatch: () => void
  onSkipCampaign: () => void
}

export function BattleStrategyScreen({
  campaign,
  playerLineup,
  onTogglePokemon,
  onStartMatch,
  onSkipCampaign,
}: BattleStrategyScreenProps) {
  const { team, mode, rounds, elimination } = campaign
  const match = rounds[campaign.currentRound]
  const groupWins = rounds.filter(round => round.stage === 'grupo' && round.result?.won).length
  const stakes = match.stage === 'grupo'
    ? elimination.groupWinsNeeded > 0
      ? `Vitórias no grupo: ${groupWins}. São necessárias ${elimination.groupWinsNeeded} em 3 para se classificar.`
      : null
    : elimination.knockoutLossEnds
      ? 'Mata-mata: uma derrota encerra a campanha.'
      : null

  return (
    <div className="max-w-4xl mx-auto w-full space-y-4">
      <div className="bg-[#FFFFFF] border border-[#D5CFB1] rounded-xl p-4 flex items-center justify-between shadow-xs">
        <div>
          <span className="text-xs font-black uppercase text-[#E24E34] tracking-widest block">
            {match.name} • Modo {mode === 'x1' ? '1v1' : 'Contínuo'}
          </span>
          <h2 className="text-2xl font-black text-[#111111] tracking-tight">
            Confronto vs {match.opponent.trainerName}
          </h2>
          <p className="text-xs text-[#736E58] font-medium">
            {match.slotsCount === 6
              ? 'Grande Final! Todos os 6 Pokémon entram em combate.'
              : 'Analise o elenco do adversário e escale 3 Pokémon. Ele escolherá em segredo!'}
          </p>
          {stakes && <p className="text-xs text-[#E24E34] font-bold mt-1">{stakes}</p>}
        </div>

        <button
          onClick={onSkipCampaign}
          className="px-3.5 py-2 bg-[#F7F4E9] hover:bg-[#EFEAD8] border border-[#D5CFB1] text-xs font-black rounded-lg cursor-pointer text-[#4A4533] uppercase transition-colors"
        >
          Pular Campanha Toda
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        {/* Seu Time */}
        <div className="bg-[#FFFFFF] border-2 border-[#1A1A1A] rounded-xl p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-[#E5E0C8] pb-2">
            <h3 className="text-sm font-black text-[#111111] uppercase tracking-wide">
              Sua Escalação
            </h3>
            <span className="text-xs font-bold text-[#E24E34]">
              {match.slotsCount === 6
                ? '6 de 6 escalados'
                : `${playerLineup.length} / 3 selecionados`}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {team.map((poke, idx) => {
              const isSelected = match.slotsCount === 6 || playerLineup.includes(idx)

              return (
                <button
                  type="button"
                  aria-pressed={isSelected}
                  key={idx}
                  onClick={() => onTogglePokemon(idx)}
                  className={`min-w-0 p-2 max-sm:px-0.5 max-sm:py-1 rounded-xl border-2 flex flex-col items-center justify-between text-center transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#FDF3E7] border-[#E24E34] shadow-xs scale-102'
                      : 'bg-[#FAF8F2] border-[#E5E0C8] hover:border-[#B5B095] opacity-70'
                  }`}
                >
                  <span className="text-[10px] font-black text-[#111111] bg-[#EDE8D0] px-1 py-0.2 rounded">
                    {poke.rating}
                  </span>
                  <PokemonSprite src={poke.sprite} className="w-12 h-12 object-contain my-1" />
                  <PokemonName species={poke.species} className="text-[10px] sm:text-xs text-[#111111]" />
                  <span className="text-[9px] font-bold text-[#736E58] uppercase">
                    {formatTypes(poke.types)}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Equipe Inteira do Oponente */}
        <div className="bg-[#FAF8F2] border border-[#D5CFB1] rounded-xl p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-[#E5E0C8] pb-2">
            <div>
              <h3 className="text-sm font-black text-[#736E58] uppercase tracking-wide">
                Elenco Oponente ({match.opponent.trainerName})
              </h3>
              <p className="text-[10px] text-[#99947D] uppercase">
                {match.slotsCount === 6
                  ? 'Todos entram em combate!'
                  : campaign.difficulty === 'facil'
                  ? 'Ele escolherá 3 em segredo, ao acaso!'
                  : 'Ele escolherá 3 em segredo baseando-se no seu time!'}
              </p>
            </div>
            <span className="text-xs font-bold text-[#736E58]">
              {match.opponent.roster.length} Possíveis
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {match.opponent.roster.map((oppPoke, oIdx) => (
              <div
                key={oIdx}
                className="min-w-0 p-2 max-sm:p-1 rounded-xl border border-[#D5CFB1] bg-white flex flex-col items-center justify-between text-center shadow-2xs"
              >
                <span className="text-[10px] font-black text-[#111] bg-[#EDE8D0] px-1 py-0.2 rounded">
                  {oppPoke.rating}
                </span>
                <PokemonSprite src={oppPoke.sprite} className="w-12 h-12 object-contain my-1" />
                <PokemonName species={oppPoke.species} className="text-[10px] sm:text-xs text-[#111111]" />
                <span className="text-[9px] font-bold text-[#736E58] uppercase">
                  {formatTypes(oppPoke.types)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Botão de Entrar em Campo */}
      <div className="flex justify-end pt-2">
        <button
          onClick={onStartMatch}
          disabled={
            match.slotsCount !== 6 &&
            playerLineup.length < 3
          }
          className="py-3 px-8 rounded-xl bg-[#E24E34] hover:bg-[#C93B23] disabled:opacity-40 text-white font-black text-sm uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-all shadow-md active:scale-98"
        >
          <Swords className="w-4 h-4" />
          Lançar ao Estádio & Batalhar
        </button>
      </div>
    </div>
  )
}
