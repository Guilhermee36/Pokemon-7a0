import { useState } from 'react'
import { ArrowLeftRight } from 'lucide-react'
import { getSwapOffers, getSwapSlots } from '../engine/troca'
import type { Campaign } from '../engine/campaign'
import type { Pokemon } from '../types/game'
import { PokemonSprite } from './PokemonSprite'
import { TypeChips } from './TypeChips'

interface SwapPanelProps {
  campaign: Campaign
  onSwap: (rosterSlotId: string, slotIndex: number) => void
}

function Card({ pokemon }: { pokemon: Pokemon }) {
  return (
    <>
      <span className="text-[10px] font-black text-[#111111] bg-[#EDE8D0] px-1 rounded">{pokemon.rating}</span>
      <PokemonSprite src={pokemon.sprite} className="w-12 h-12 object-contain" />
      <span className="text-xs font-black text-[#111111]">{pokemon.species}</span>
      <TypeChips types={pokemon.types} />
    </>
  )
}

/** Troca da Fábrica: aparece depois de uma vitória, enquanto a troca da campanha não foi usada. */
export function SwapPanel({ campaign, onSwap }: SwapPanelProps) {
  const [offerId, setOfferId] = useState<string | null>(null)
  const offers = getSwapOffers(campaign)
  if (offers.length === 0) return null

  const offer = offers.find(item => item.rosterSlotId === offerId)
  const loser = campaign.rounds[campaign.currentRound - 1].opponent.trainerName
  const cardClass = 'min-w-0 w-28 p-2 rounded-xl border-2 flex flex-col items-center gap-0.5 text-center cursor-pointer'

  return (
    <details className="bg-[#FFFFFF] border-2 border-[#1D62C4] rounded-xl p-4 shadow-xs">
      <summary className="cursor-pointer text-sm font-black text-[#111111]">
        <ArrowLeftRight className="inline w-4 h-4 mr-1.5 text-[#1D62C4]" aria-hidden />
        Troca disponível: fique com um Pokémon de {loser}
      </summary>
      <div className="mt-3 space-y-3 text-xs text-[#4A4533]">
        <p>Vale uma vez por campanha. Você também pode guardar a troca para depois de outra vitória, com o elenco daquele rival.</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label={`Pokémon escalados por ${loser}`}>
          {offers.map(item => (
            <button
              key={item.rosterSlotId}
              type="button"
              aria-pressed={item === offer}
              onClick={() => setOfferId(item.rosterSlotId ?? null)}
              className={`${cardClass} ${item === offer ? 'bg-[#EAF1FC] border-[#1D62C4]' : 'bg-[#FAF8F2] border-[#E5E0C8] hover:border-[#B5B095]'}`}
            >
              <Card pokemon={item} />
            </button>
          ))}
        </div>
        {offer && (
          <div className="space-y-2 border-t border-[#E5E0C8] pt-3">
            <p className="font-bold">Quem sai para {offer.species} entrar? A troca não pode ser desfeita.</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Quem sai do seu time">
              {getSwapSlots(campaign, offer).map(slot => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => onSwap(offer.rosterSlotId!, slot)}
                  className={`${cardClass} bg-[#FAF8F2] border-[#E5E0C8] hover:border-[#C2371F]`}
                >
                  <Card pokemon={campaign.team[slot]} />
                  <span className="text-[10px] font-bold text-[#645F4B]">{campaign.formation.slots[slot]}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </details>
  )
}
