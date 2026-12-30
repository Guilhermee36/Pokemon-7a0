import type { TrainerMoment } from '../../../app/src/types/game.ts'

/**
 * ==============================================================================
 * MODELO PADRÃO PARA CADASTRO DE NOVOS TREINADORES & MOMENTOS
 * ==============================================================================
 * Este template foi desenhado para facilitar a importação e mapeamento direto
 * com tabelas relacionais do banco de dados (ex: Supabase / PostgreSQL).
 * 
 * ESTRUTURA DO BANCO CORRESPONDENTE:
 * 1. Tabela: trainers (id, name)
 * 2. Tabela: moments (id, name, generation)
 * 3. Tabela: trainer_moments (id, trainer_id, moment_id, title, is_apex)
 * 4. Tabela: pokemons (id, species, base_atk, base_def, base_spd, types, sprite)
 * 5. Tabela: contextual_roster (trainer_moment_id, pokemon_id, rating, primary_role, roles, passive)
 */

export const TRAINER_MOMENT_TEMPLATE: TrainerMoment = {
  id: 'nome-do-treinador_momento-especifico', // Chave única
  trainerName: 'Nome do Treinador',
  momentName: 'Recorte da Saga / Torneio / Jogo',
  title: 'Título Contextual (Ex: Campeão de Kanto)',
  generation: 1, // Época de lançamento
  isTrainerApex: false, // Define se é considerado o ápice do treinador
  roster: [
    {
      id: 25, // ID oficial da Pokédex nacional
      species: 'Pikachu',
      name: 'Pikachu do Treinador',
      rating: 85, // Escala 50 a 99 (overall contextual)
      offense: 80, // Média normalizada (Atk + SpAtk) / 2
      defense: 65, // Média normalizada (Def + SpDef) / 2
      speed: 92, // Velocidade normalizada
      types: ['electric'],
      roles: ['Veloz', 'Ofensivo'], // Funções compatíveis
      primaryRole: 'Veloz', // Posição favorita que vale +3,5 pontos
      trainerId: 'id-do-treinador',
      sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/25.gif',
      isApex: false,
      // Opcional para Pokémon da função Suporte:
      passive: {
        id: 'identificador_passiva',
        name: 'Nome da Habilidade',
        description: 'Frase curta sobre o golpe, sem números.',
        effectType: 'team_rating', // 'team_rating' | 'type_shield' | 'speed_boost' | 'heal_fatigue'
        value: 3 // Pontos de margem para o time todo. A tela já mostra o número
      }
    }
  ]
}

/**
 * Helper para criar novos treinadores rapidamente mantendo os tipos estritos.
 */
export function createTrainerMoment(data: TrainerMoment): TrainerMoment {
  return data
}
