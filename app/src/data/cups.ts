import { getOpponentForRound, getOpponentPoolForRound, getTrainerKey, pickTrainerMoment } from './trainerRegistry.ts'
import type { Rng } from '../engine/rng.ts'
import type { TrainerMoment } from '../types/game.ts'

/**
 * Copas: mudam só quem são os adversários. O draft continua com o catálogo inteiro.
 * As listas usam o `game_id` do catálogo; um id que não existir é ignorado.
 */
export interface Cup {
  id: string
  name: string
  description: string
  includes: (moment: TrainerMoment) => boolean
}

const list = (...ids: string[]) => {
  const wanted = new Set(ids)
  return (moment: TrainerMoment) => wanted.has(moment.id)
}

const VILLAINS = list(
  'archer_game_crystal_radio_tower', 'archer_game_lgpe_hideout', 'ariana_game_crystal_radio_tower',
  'petrel_game_crystal_radio_tower', 'butch_cassidy_anime_johto', 'jessie_james_anime_hoenn',
  'jessie_james_game_yellow_silph', 'rocket-grunt-kanto', 'giovanni-viridian', 'giovanni_game_us_rainbow_rocket',
  'archie_game_usum_rainbow_rocket', 'maxie_game_usum_rainbow_rocket', 'maxie_game_emerald_magma_hideout',
  'tabitha_game_emerald_magma_hideout', 'matt_game_sapphire_aqua_hideout', 'cyrus_game_us_rainbow_rocket',
  'mars_game_platinum_lake_verity', 'jupiter_game_platinum_spear_pillar', 'saturn_game_platinum_galactic_hq',
  'ghetsis_game_us_rainbow_rocket', 'colress_game_b2w2_rematch', 'lysandre_game_um_rainbow_rocket',
  'lysandre_game_xy_flare_hq', 'faba_game_usum_aether', 'guzma_game_sm_aether', 'agrev_game_colosseum_hideout',
  'bluno_game_colosseum_hideout', 'rosso_game_colosseum_hideout', 'verde_game_colosseum_hideout',
  'skrub_game_colosseum_hideout', 'gonzap_game_colosseum_hideout', 'ein_game_colosseum_lab',
  'evice_game_colosseum_tower', 'greevil_game_xd_citadark', 'billy_ranger_gorock_base', 'clyde_ranger_gorock_base',
)

/** Líderes nas fases iniciais; quem vence os ginásios encontra campeões na semifinal e na final. */
const GYMS_AND_CHAMPIONS = list(
  'brock-pewter', 'misty-cerulean', 'volkner-sunyshore',
  'allister_game_shield_stow', 'bea_game_sword_stow', 'blaine_game_rb_cinnabar', 'brassius_game_sv_artazon',
  'brassius_game_sv_rematch', 'brawly_game_emerald_dewford', 'brawly_game_emerald_rematch', 'brycen_game_bw_icirrus',
  'burgh_game_bw_castelia', 'byron_game_platinum_canalave', 'candice_game_platinum_snowpoint',
  'clair_game_crystal_blackthorn', 'clay_game_bw_driftveil', 'clemont_game_xy_lumiose', 'erika_game_rb_celadon',
  'fantina_game_platinum_hearthome', 'flannery_game_emerald_lavaridge', 'flannery_game_emerald_rematch',
  'gordie_game_sword_circhester', 'janine_game_crystal_fuchsia', 'jasmine_game_crystal_olivine',
  'juan_game_emerald_sootopolis', 'kabu_game_swsh_motostoke', 'katy_game_sv_cortondo', 'katy_game_sv_rematch',
  'kofu_game_sv_cascarrafa', 'kofu_game_sv_rematch', 'koga_game_rb_fuchsia', 'korrina_game_xy_shalour',
  'maylene_game_platinum_veilstone', 'melony_game_shield_circhester', 'morty_game_crystal_ecruteak',
  'nessa_game_swsh_hulbury', 'norman_game_emerald_rematch', 'opal_game_swsh_ballonlea', 'piers_game_swsh_spikemuth',
  'pryce_game_crystal_mahogany', 'raihan_game_swsh_hammerlocke', 'roark_game_platinum_oreburgh',
  'roxanne_game_emerald_rustboro', 'roxanne_game_emerald_rematch', 'sabrina_game_rb_saffron',
  'skyla_game_bw_mistralton', 'surge_game_rb_vermilion', 'tate_liza_game_emerald_rematch', 'valerie_game_xy_laverre',
  'wake_game_platinum_pastoria', 'wattson_game_emerald_mauville', 'wattson_game_emerald_rematch',
  'winona_game_emerald_fortree',
  'alder_game_bw_champion', 'blue_game_frlg_rematch', 'cynthia_game_platinum_rematch', 'diantha_game_xy_champion',
  'geeta_game_sv_blueberry', 'iris_game_b2w2_champion', 'lance_game_hgss_rematch', 'steven_game_oras_rematch',
)

const ofGeneration = (generation: number, name: string, note = ''): Cup => ({
  id: `geracao-${generation}`,
  name,
  description: `Só treinadores da geração ${generation}, dos jogos, do anime e de spin-offs.${note}`,
  includes: moment => moment.generation === generation,
})

export const CUPS: readonly Cup[] = [
  {
    id: 'viloes',
    name: 'Noite dos Vilões',
    description: 'Rocket, Magma, Aqua, Galáctica, Plasma, Flare, Snagem e Cipher tomaram a chave. No fim, a Liga manda quem sobrou.',
    includes: VILLAINS,
  },
  {
    id: 'insignias',
    name: 'Estrada das Insígnias',
    description: 'Líderes de ginásio de várias regiões. Quem passar deles encontra os campeões.',
    includes: GYMS_AND_CHAMPIONS,
  },
  {
    id: 'lugar-do-ash',
    name: 'No Lugar do Ash',
    description: 'Todos os adversários já enfrentaram o Ash no anime. Agora é com você. Mais difícil que a Liga Aberta.',
    includes: moment => moment.id.endsWith('_ash') && !moment.id.startsWith('ash_'),
  },
  {
    id: 'mundos-paralelos',
    name: 'Mundos Paralelos',
    description: 'Orre, Ransei, Pokétopia e outros cantos que as ligas oficiais fingem que não existem.',
    includes: moment => /_(conquest|pbr|colosseum|xd|ranger|go)_/.test(moment.id),
  },
  ofGeneration(3, 'Taça Mar e Terra'),
  ofGeneration(4, 'Taça Coroa de Sinnoh'),
  ofGeneration(5, 'Taça Verdade e Ideal'),
  ofGeneration(6, 'Taça Cidade-Luz', ' Mais difícil que a Liga Aberta.'),
  ofGeneration(7, 'Taça das Ilhas'),
  ofGeneration(8, 'Taça Arena de Galar', ' Mais difícil que a Liga Aberta.'),
  ofGeneration(9, 'Taça Paldea'),
]

export const findCup = (id: string | null | undefined): Cup | undefined => CUPS.find(cup => cup.id === id)

/**
 * Adversário da rodada dentro da copa. Respeita as faixas de força e não repete
 * treinador; se a copa não tiver mais ninguém na faixa, chama alguém do catálogo todo.
 */
export function getCupOpponent(
  cup: Cup | undefined,
  roundIndex: number,
  trainers: TrainerMoment[],
  rng: Rng,
  usedTrainers: ReadonlySet<string>
): TrainerMoment {
  const pool = cup === undefined ? [] : getOpponentPoolForRound(roundIndex, trainers)
    .filter(moment => cup.includes(moment) && !usedTrainers.has(getTrainerKey(moment)))
  return pool.length > 0
    ? pickTrainerMoment(pool, rng)
    : getOpponentForRound(roundIndex, trainers, rng, usedTrainers)
}
