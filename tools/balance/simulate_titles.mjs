import { FORMATIONS } from '../../app/src/types/game.ts'
import { simulateDuel } from '../../app/src/engine/battle.ts'
import { createCampaign, getAutoLineup, playRound } from '../../app/src/engine/campaign.ts'
import { DIFFICULTY_CONFIG } from '../../app/src/engine/config.ts'
import * as draft from '../../app/src/engine/draft.ts'
import { createSeededRng } from '../../app/src/engine/rng.ts'
import { loadCuration } from '../database/lib/curation.mjs'
import { EXPANDED_TRAINER_ROSTER } from '../database/seed/expandedTrainers.ts'
import { RETIRED_TRAINERS } from '../database/seed/retiredTrainers.ts'
import { POKEMON_DATASET } from '../database/seed/trainers.ts'

// Mede a chance de título por dificuldade, com o catálogo local (seed + lotes APROVADO). Não acessa o banco.
// Uso: node --experimental-strip-types tools/balance/simulate_titles.mjs [campanhas] [semente] [ajustes em JSON]
// Ajustes: '{"dificil":{"playerBonus":-4}}' troca valores de DIFFICULTY_CONFIG só nesta execução.

const runs = Number(process.argv[2] ?? 2000)
const seed = process.argv[3] ?? 'titulos'
for (const [name, values] of Object.entries(JSON.parse(process.argv[4] ?? '{}'))) {
  Object.assign(DIFFICULTY_CONFIG[name], values)
}

async function loadCatalog() {
  const seedTrainers = [...POKEMON_DATASET, ...EXPANDED_TRAINER_ROSTER]
  const passives = Object.fromEntries(POKEMON_DATASET.find((trainer) => trainer.id === 'ash-kanto').roster
    .map((pokemon) => [pokemon.species, pokemon.passive]))
  const { progress, slots } = await loadCuration()
  const curated = progress.filter((row) => row.status === 'APROVADO').map((row) => ({
    id: row.trainer_moment_id,
    trainerName: row.trainer_name.split(' — ')[0],
    roster: slots.filter((slot) => slot.trainer_moment_id === row.trainer_moment_id).map((slot) => ({
      id: Number(slot.pokedex_id),
      species: slot.species,
      name: slot.display_name,
      rating: Number(slot.rating),
      offense: Number(slot.offense),
      defense: Number(slot.defense),
      speed: Number(slot.speed),
      types: slot.types.split('|'),
      roles: slot.roles.split('|'),
      primaryRole: slot.primary_role,
      passive: row.batch === '1' ? passives[slot.species] : undefined,
    })),
  }))
  return [...seedTrainers.filter((trainer) => !RETIRED_TRAINERS[trainer.id]), ...curated]
}

/** Draft de quem busca os melhores ratings na função certa e troca elencos fracos. */
function draftTeam(catalog, runSeed, rng) {
  const formation = FORMATIONS[Math.floor(rng() * FORMATIONS.length)]
  let state = draft.startDraft(catalog, formation, runSeed)
  for (let step = 0; step < 100 && !draft.isDraftComplete(state); step += 1) {
    if (draft.isDraftStuck(state, catalog)) { state = draft.forceDraw(state, catalog); continue }
    const options = draft.getRosterCandidates(state.current).flatMap((pokemon) => formation.slots
      .map((role, slot) => ({ pokemon, slot, value: pokemon.rating + (pokemon.primaryRole === role ? 8 : 0) }))
      .filter(({ slot }) => draft.placePokemon(state.team, formation, slot, pokemon).ok))
      .sort((a, b) => b.value - a.value)
    const isWeak = options.every(({ pokemon }) => pokemon.rating < 86)
    if (isWeak && draft.canRerollTrainer(state, catalog)) { state = draft.rerollTrainer(state, catalog); continue }
    if (options.length > 0) {
      state = draft.pickPokemon(state, catalog, options[0].pokemon, options[0].slot).state
      continue
    }
    if (draft.canRerollMoment(state, catalog)) { state = draft.rerollMoment(state, catalog); continue }
    // Só cabe abrindo espaço: faz uma mudança de lugar ao acaso e tenta de novo.
    const moves = formation.slots.flatMap((_, from) => formation.slots
      .map((__, to) => (state.team[to] ? { ok: false } : draft.movePokemon(state.team, formation, from, to)))
      .filter((change) => change.ok))
    if (moves.length === 0) return null
    state = { ...state, team: moves[Math.floor(rng() * moves.length)].team }
  }
  return draft.isDraftComplete(state) ? state : null
}

/** Escalação de quem lê o elenco adversário: os 3 com maior chance média contra ele. */
function readOpponent(campaign, { slotsCount, opponent }) {
  if (slotsCount === campaign.team.length) return getAutoLineup(campaign.team, slotsCount)
  const chances = campaign.team.map((pokemon, slot) => opponent.roster.reduce((sum, rival) => (
    sum + simulateDuel(pokemon, rival, campaign.formation.slots[slot], rival.primaryRole).playerProb
  ), 0))
  return campaign.team.map((_, slot) => slot).sort((a, b) => chances[b] - chances[a]).slice(0, slotsCount)
}

const LINEUPS = {
  'melhores ratings': (campaign, round) => getAutoLineup(campaign.team, round.slotsCount),
  'lê o adversário': readOpponent,
}

const catalog = await loadCatalog()
console.log(`${catalog.length} momentos, ${runs} campanhas por linha, semente "${seed}"`)
for (const [lineupName, chooseLineup] of Object.entries(LINEUPS)) {
  for (const mode of ['x1', 'continuo']) {
    const cells = Object.keys(DIFFICULTY_CONFIG).map((difficulty) => {
      const rng = createSeededRng(`${seed}:${lineupName}:${mode}:${difficulty}`)
      let titles = 0
      let played = 0
      for (let run = 0; run < runs; run += 1) {
        const team = draftTeam(catalog, `${seed}:${run}`, rng)
        if (!team) continue
        played += 1
        let campaign = createCampaign({ ...team, trainers: catalog, difficulty, mode }, rng)
        while (campaign.status === 'em-andamento') {
          campaign = playRound(campaign, chooseLineup(campaign, campaign.rounds[campaign.currentRound]), rng)
        }
        if (campaign.status === 'campeao') titles += 1
      }
      return `${difficulty} ${(100 * titles / played).toFixed(1).padStart(4)}%`
    })
    console.log(`${lineupName.padEnd(17)} ${mode.padEnd(8)} ${cells.join('  ')}`)
  }
}
