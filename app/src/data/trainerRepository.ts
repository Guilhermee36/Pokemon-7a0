import { supabase } from '../lib/supabase'
import { loadAllRows } from './loadAllRows'
import type { TrainerMoment } from '../types/game'
import type { TrainerCandidateRow, TrainerPokemonRow } from '../types/database'

const CANDIDATE_COLUMNS = [
  'id',
  'game_id',
  'name',
  'moment',
  'title',
  'generation',
  'is_trainer_apex',
].join(',')

const POKEMON_COLUMNS = [
  'id',
  'trainer_candidate_id',
  'slot',
  'pokedex_id',
  'species',
  'display_name',
  'rating',
  'offense',
  'defense',
  'speed',
  'types',
  'roles',
  'primary_role',
  'sprite_url',
  'trainer_key',
  'is_apex',
  'passive',
].join(',')

const failWith = (context: string) => (error: unknown): never => {
  throw new Error(`${context}: ${error instanceof Error ? error.message : String(error)}`)
}

export async function loadPlayableTrainers(): Promise<TrainerMoment[]> {
  const candidates = await loadAllRows<TrainerCandidateRow>((from, to) => supabase
    .from('trainer_candidates')
    .select(CANDIDATE_COLUMNS, { count: 'exact' })
    .eq('status', 'approved')
    .not('game_id', 'is', null)
    .order('game_id')
    .range(from, to),
  ).catch(failWith('Falha ao carregar treinadores'))

  if (candidates.length === 0) {
    throw new Error('O banco não possui treinadores aprovados para o jogo.')
  }

  const candidateIds = candidates.map((candidate) => candidate.id)
  const pokemonRows = await loadAllRows<TrainerPokemonRow>((from, to) => supabase
    .from('trainer_pokemon')
    .select(POKEMON_COLUMNS, { count: 'exact' })
    .in('trainer_candidate_id', candidateIds)
    .order('trainer_candidate_id')
    .order('slot')
    .range(from, to),
  ).catch(failWith('Falha ao carregar elencos'))

  const rosterByCandidate = new Map<number, TrainerPokemonRow[]>()

  for (const pokemon of pokemonRows) {
    const roster = rosterByCandidate.get(pokemon.trainer_candidate_id) ?? []
    roster.push(pokemon)
    rosterByCandidate.set(pokemon.trainer_candidate_id, roster)
  }

  const trainers = candidates.map<TrainerMoment>((candidate) => ({
    id: candidate.game_id,
    trainerName: candidate.name,
    momentName: candidate.moment,
    title: candidate.title,
    generation: candidate.generation,
    isTrainerApex: candidate.is_trainer_apex,
    roster: (rosterByCandidate.get(candidate.id) ?? []).map((pokemon) => ({
      id: pokemon.pokedex_id,
      rosterSlotId: `${candidate.game_id}:${pokemon.slot - 1}`,
      species: pokemon.species,
      name: pokemon.display_name,
      rating: pokemon.rating,
      offense: pokemon.offense,
      defense: pokemon.defense,
      speed: pokemon.speed,
      types: pokemon.types,
      roles: pokemon.roles,
      primaryRole: pokemon.primary_role,
      sprite: pokemon.sprite_url,
      trainerId: pokemon.trainer_key ?? undefined,
      isApex: pokemon.is_apex,
      passive: pokemon.passive ?? undefined,
    })),
  }))

  const withoutRoster = trainers.filter((trainer) => trainer.roster.length === 0)
  if (withoutRoster.length > 0) {
    throw new Error(`Treinadores aprovados sem elenco: ${withoutRoster.map((trainer) => trainer.id).join(', ')}`)
  }

  return trainers
}

