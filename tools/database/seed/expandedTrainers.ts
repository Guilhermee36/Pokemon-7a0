import type { TrainerMoment } from '../../../app/src/types/game.ts'

export const EXPANDED_TRAINER_ROSTER: TrainerMoment[] = [
  // 1. GIOVANNI (Chefe da Equipe Rocket) - Fase intermediária
  {
    id: 'giovanni-viridian',
    trainerName: 'Giovanni',
    momentName: 'Ginásio de Viridian / Equipe Rocket',
    title: 'Líder da Equipe Rocket',
    generation: 1,
    isTrainerApex: false,
    roster: [
      {
        id: 34,
        species: 'Nidoking',
        name: 'Nidoking do Giovanni',
        rating: 87,
        offense: 89,
        defense: 83,
        speed: 85,
        types: ['poison', 'ground'],
        roles: ['Ofensivo', 'Defensivo'],
        primaryRole: 'Ofensivo',
        trainerId: 'giovanni',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/34.gif'
      },
      {
        id: 31,
        species: 'Nidoqueen',
        name: 'Nidoqueen do Giovanni',
        rating: 86,
        offense: 84,
        defense: 88,
        speed: 76,
        types: ['poison', 'ground'],
        roles: ['Defensivo', 'Suporte'],
        primaryRole: 'Defensivo',
        trainerId: 'giovanni',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/31.gif',
        passive: {
          id: 'toxic_spikes',
          name: 'Púas Tóxicas',
          description: 'Espalha espinhos venenosos que enfraquecem os rivais.',
          effectType: 'team_rating',
          value: 3
        }
      },
      {
        id: 112,
        species: 'Rhydon',
        name: 'Rhydon do Giovanni',
        rating: 88,
        offense: 93,
        defense: 95,
        speed: 40,
        types: ['ground', 'rock'],
        roles: ['Defensivo', 'Ofensivo'],
        primaryRole: 'Defensivo',
        trainerId: 'giovanni',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/112.gif'
      },
      {
        id: 53,
        species: 'Persian',
        name: 'Persian do Giovanni',
        rating: 84,
        offense: 75,
        defense: 65,
        speed: 95,
        types: ['normal'],
        roles: ['Veloz'],
        primaryRole: 'Veloz',
        trainerId: 'giovanni',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/53.gif'
      },
      {
        id: 68,
        species: 'Machamp',
        name: 'Machamp do Giovanni',
        rating: 86,
        offense: 92,
        defense: 84,
        speed: 55,
        types: ['fighting'],
        roles: ['Ofensivo', 'Defensivo'],
        primaryRole: 'Ofensivo',
        trainerId: 'giovanni',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/68.gif'
      },
      {
        id: 115,
        species: 'Kangaskhan',
        name: 'Kangaskhan do Giovanni',
        rating: 85,
        offense: 86,
        defense: 85,
        speed: 80,
        types: ['normal'],
        roles: ['Defensivo', 'Ofensivo'],
        primaryRole: 'Defensivo',
        trainerId: 'giovanni',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/115.gif'
      }
    ]
  },

  // 2. BLUE / GARY (Rival Lendário de Kanto)
  {
    id: 'blue-champion',
    trainerName: 'Blue Oak',
    momentName: 'Planalto Índigo (Campeão de Kanto)',
    title: 'Campeão da Liga Índigo',
    generation: 1,
    isTrainerApex: true,
    roster: [
      {
        id: 18,
        species: 'Pidgeot',
        name: 'Pidgeot do Blue',
        rating: 88,
        offense: 84,
        defense: 76,
        speed: 93,
        types: ['normal', 'flying'],
        roles: ['Veloz', 'Ofensivo'],
        primaryRole: 'Veloz',
        trainerId: 'blue',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/18.gif'
      },
      {
        id: 65,
        species: 'Alakazam',
        name: 'Alakazam do Blue',
        rating: 94,
        offense: 97,
        defense: 65,
        speed: 96,
        types: ['psychic'],
        roles: ['Ofensivo', 'Veloz'],
        primaryRole: 'Veloz',
        trainerId: 'blue',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/65.gif'
      },
      {
        id: 112,
        species: 'Rhydon',
        name: 'Rhydon do Blue',
        rating: 89,
        offense: 92,
        defense: 94,
        speed: 45,
        types: ['ground', 'rock'],
        roles: ['Defensivo', 'Ofensivo'],
        primaryRole: 'Defensivo',
        trainerId: 'blue',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/112.gif'
      },
      {
        id: 103,
        species: 'Exeggutor',
        name: 'Exeggutor do Blue',
        rating: 89,
        offense: 91,
        defense: 80,
        speed: 55,
        types: ['grass', 'psychic'],
        roles: ['Ofensivo', 'Suporte'],
        primaryRole: 'Suporte',
        trainerId: 'blue',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/103.gif',
        passive: {
          id: 'hypnosis',
          name: 'Hipnose Psíquica',
          description: 'Deixa os rivais sonolentos e dá tempo para os aliados agirem.',
          effectType: 'speed_boost',
          value: 4
        }
      },
      {
        id: 59,
        species: 'Arcanine',
        name: 'Arcanine do Blue',
        rating: 92,
        offense: 94,
        defense: 80,
        speed: 90,
        types: ['fire'],
        roles: ['Ofensivo', 'Veloz'],
        primaryRole: 'Ofensivo',
        trainerId: 'blue',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/59.gif'
      },
      {
        id: 130,
        species: 'Gyarados',
        name: 'Gyarados do Blue',
        rating: 93,
        offense: 95,
        defense: 86,
        speed: 81,
        types: ['water', 'flying'],
        roles: ['Ofensivo', 'Defensivo'],
        primaryRole: 'Ofensivo',
        trainerId: 'blue',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/130.gif'
      }
    ]
  },

  // 3. LANCE (Campeão dos Dragões de Johto/Kanto)
  {
    id: 'lance-johto',
    trainerName: 'Lance',
    momentName: 'Planalto Índigo (G/S/C)',
    title: 'Mestre dos Dragões & Campeão',
    generation: 2,
    isTrainerApex: true,
    roster: [
      {
        id: 149,
        species: 'Dragonite',
        name: 'Dragonite do Lance (Ápice)',
        rating: 96,
        offense: 97,
        defense: 90,
        speed: 80,
        types: ['dragon', 'flying'],
        roles: ['Ofensivo', 'Defensivo'],
        primaryRole: 'Ofensivo',
        trainerId: 'lance',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/149.gif',
        isApex: true
      },
      {
        id: 130,
        species: 'Gyarados',
        name: 'Gyarados do Lance',
        rating: 92,
        offense: 94,
        defense: 85,
        speed: 81,
        types: ['water', 'flying'],
        roles: ['Ofensivo', 'Defensivo'],
        primaryRole: 'Ofensivo',
        trainerId: 'lance',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/130.gif'
      },
      {
        id: 142,
        species: 'Aerodactyl',
        name: 'Aerodactyl do Lance',
        rating: 91,
        offense: 91,
        defense: 75,
        speed: 98,
        types: ['rock', 'flying'],
        roles: ['Veloz', 'Ofensivo'],
        primaryRole: 'Veloz',
        trainerId: 'lance',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/142.gif'
      },
      {
        id: 6,
        species: 'Charizard',
        name: 'Charizard do Lance',
        rating: 92,
        offense: 93,
        defense: 80,
        speed: 89,
        types: ['fire', 'flying'],
        roles: ['Ofensivo', 'Veloz'],
        primaryRole: 'Ofensivo',
        trainerId: 'lance',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/6.gif'
      },
      {
        id: 149,
        species: 'Dragonite',
        name: 'Dragonite do Lance (Secundário)',
        rating: 93,
        offense: 94,
        defense: 88,
        speed: 80,
        types: ['dragon', 'flying'],
        roles: ['Ofensivo', 'Defensivo'],
        primaryRole: 'Ofensivo',
        trainerId: 'lance',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/149.gif'
      },
      {
        id: 149,
        species: 'Dragonite',
        name: 'Dragonite do Lance (Barreira)',
        rating: 92,
        offense: 91,
        defense: 91,
        speed: 80,
        types: ['dragon', 'flying'],
        roles: ['Defensivo', 'Suporte'],
        primaryRole: 'Suporte',
        trainerId: 'lance',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/149.gif',
        passive: {
          id: 'dragon_roar',
          name: 'Rugido Dracônico',
          description: 'O rugido enche os aliados de coragem.',
          effectType: 'team_rating',
          value: 3
        }
      }
    ]
  },

  // 4. BROCK (Líder Clássico de Kanto) - Fase inicial
  {
    id: 'brock-pewter',
    trainerName: 'Brock',
    momentName: 'Ginásio de Pewter / Kanto',
    title: 'Líder do Ginásio de Pedra',
    generation: 1,
    isTrainerApex: false,
    roster: [
      {
        id: 95,
        species: 'Onix',
        name: 'Onix do Brock',
        rating: 79,
        offense: 65,
        defense: 96,
        speed: 70,
        types: ['rock', 'ground'],
        roles: ['Defensivo', 'Suporte'],
        primaryRole: 'Defensivo',
        trainerId: 'brock',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/95.gif',
        passive: {
          id: 'rock_armor',
          name: 'Pele Rochosa',
          description: 'A pele de pedra absorve golpes no lugar dos aliados.',
          effectType: 'team_rating',
          value: 4
        }
      },
      {
        id: 74,
        species: 'Geodude',
        name: 'Geodude do Brock',
        rating: 74,
        offense: 75,
        defense: 88,
        speed: 40,
        types: ['rock', 'ground'],
        roles: ['Defensivo'],
        primaryRole: 'Defensivo',
        trainerId: 'brock',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/74.gif'
      },
      {
        id: 41,
        species: 'Zubat',
        name: 'Zubat do Brock',
        rating: 72,
        offense: 65,
        defense: 60,
        speed: 85,
        types: ['poison', 'flying'],
        roles: ['Veloz'],
        primaryRole: 'Veloz',
        trainerId: 'brock',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/41.gif'
      },
      {
        id: 37,
        species: 'Vulpix',
        name: 'Vulpix do Brock',
        rating: 76,
        offense: 72,
        defense: 70,
        speed: 78,
        types: ['fire'],
        roles: ['Ofensivo', 'Suporte'],
        primaryRole: 'Suporte',
        trainerId: 'brock',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/37.gif',
        passive: {
          id: 'will_o_wisp',
          name: 'Fogo-Fátuo',
          description: 'Chamas azuladas queimam os rivais e tiram a força deles.',
          effectType: 'team_rating',
          value: 3
        }
      }
    ]
  },

  // 5. MISTY (Líder Clássica de Cerulean) - Fase inicial
  {
    id: 'misty-cerulean',
    trainerName: 'Misty',
    momentName: 'Ginásio de Cerulean / Kanto',
    title: 'A Bela Sereia Moleca',
    generation: 1,
    isTrainerApex: false,
    roster: [
      {
        id: 121,
        species: 'Starmie',
        name: 'Starmie da Misty',
        rating: 86,
        offense: 88,
        defense: 85,
        speed: 95,
        types: ['water', 'psychic'],
        roles: ['Veloz', 'Ofensivo'],
        primaryRole: 'Veloz',
        trainerId: 'misty',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/121.gif'
      },
      {
        id: 120,
        species: 'Staryu',
        name: 'Staryu da Misty',
        rating: 76,
        offense: 75,
        defense: 72,
        speed: 85,
        types: ['water'],
        roles: ['Veloz'],
        primaryRole: 'Veloz',
        trainerId: 'misty',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/120.gif'
      },
      {
        id: 54,
        species: 'Psyduck',
        name: 'Psyduck da Misty',
        rating: 78,
        offense: 78,
        defense: 68,
        speed: 55,
        types: ['water'],
        roles: ['Suporte', 'Ofensivo'],
        primaryRole: 'Suporte',
        trainerId: 'misty',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/54.gif',
        passive: {
          id: 'headache_confusion',
          name: 'Enxaqueca Confusa',
          description: 'A dor de cabeça vira poder psíquico e deixa os rivais confusos.',
          effectType: 'team_rating',
          value: 4
        }
      },
      {
        id: 118,
        species: 'Goldeen',
        name: 'Goldeen da Misty',
        rating: 73,
        offense: 72,
        defense: 65,
        speed: 73,
        types: ['water'],
        roles: ['Ofensivo'],
        primaryRole: 'Ofensivo',
        trainerId: 'misty',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/118.gif'
      }
    ]
  },

  // 6. VOLKNER (8º Líder de Sinnoh) - Fase avançada
  {
    id: 'volkner-sunyshore',
    trainerName: 'Volkner',
    momentName: 'Farol de Sunyshore / Sinnoh',
    title: 'A Estrela Brilhante de Sinnoh',
    generation: 4,
    isTrainerApex: false,
    roster: [
      {
        id: 466,
        species: 'Electivire',
        name: 'Electivire do Volkner',
        rating: 91,
        offense: 95,
        defense: 78,
        speed: 92,
        types: ['electric'],
        roles: ['Ofensivo', 'Veloz'],
        primaryRole: 'Ofensivo',
        trainerId: 'volkner',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/466.gif'
      },
      {
        id: 405,
        species: 'Luxray',
        name: 'Luxray do Volkner',
        rating: 89,
        offense: 93,
        defense: 79,
        speed: 75,
        types: ['electric'],
        roles: ['Ofensivo', 'Defensivo'],
        primaryRole: 'Ofensivo',
        trainerId: 'volkner',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/405.gif'
      },
      {
        id: 135,
        species: 'Jolteon',
        name: 'Jolteon do Volkner',
        rating: 90,
        offense: 88,
        defense: 70,
        speed: 98,
        types: ['electric'],
        roles: ['Veloz'],
        primaryRole: 'Veloz',
        trainerId: 'volkner',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/135.gif'
      },
      {
        id: 26,
        species: 'Raichu',
        name: 'Raichu do Volkner',
        rating: 88,
        offense: 89,
        defense: 72,
        speed: 93,
        types: ['electric'],
        roles: ['Veloz', 'Suporte'],
        primaryRole: 'Suporte',
        trainerId: 'volkner',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/26.gif',
        passive: {
          id: 'lightning_rod',
          name: 'Para-Raios',
          description: 'Atrai a eletricidade do campo e passa a carga para os aliados.',
          effectType: 'speed_boost',
          value: 3
        }
      }
    ]
  },

  // 7. GRUNT DA EQUIPE ROCKET (NPC Genérico clássico) - Fase de grupos inicial
  {
    id: 'rocket-grunt-kanto',
    trainerName: 'Recruta Rocket',
    momentName: 'Esconderijo de Celadon / Kanto',
    title: 'Membro da Equipe Rocket',
    generation: 1,
    isTrainerApex: false,
    roster: [
      {
        id: 19,
        species: 'Rattata',
        name: 'Rattata do Recruta',
        rating: 68,
        offense: 66,
        defense: 50,
        speed: 80,
        types: ['normal'],
        roles: ['Veloz'],
        primaryRole: 'Veloz',
        trainerId: 'rocket_grunt',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/19.gif'
      },
      {
        id: 41,
        species: 'Zubat',
        name: 'Zubat do Recruta',
        rating: 69,
        offense: 64,
        defense: 55,
        speed: 82,
        types: ['poison', 'flying'],
        roles: ['Veloz'],
        primaryRole: 'Veloz',
        trainerId: 'rocket_grunt',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/41.gif'
      },
      {
        id: 109,
        species: 'Koffing',
        name: 'Koffing do Recruta',
        rating: 72,
        offense: 75,
        defense: 85,
        speed: 40,
        types: ['poison'],
        roles: ['Defensivo', 'Suporte'],
        primaryRole: 'Defensivo',
        trainerId: 'rocket_grunt',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/109.gif',
        passive: {
          id: 'smokescreen',
          name: 'Cortina de Fumaça',
          description: 'Solta uma fumaça que esconde os aliados do rival.',
          effectType: 'team_rating',
          value: 3
        }
      }
    ]
  },

  // 8. JOVEM DA ROTA (NPC Genérico) - Fase inicial
  {
    id: 'youngster-joey',
    trainerName: 'Jovem Joey',
    momentName: 'Rota 30 / Johto',
    title: 'Treinador da Rota 30',
    generation: 2,
    isTrainerApex: false,
    roster: [
      {
        id: 19,
        species: 'Rattata',
        name: 'Rattata Top-Percentage do Joey',
        rating: 75,
        offense: 75,
        defense: 62,
        speed: 88,
        types: ['normal'],
        roles: ['Veloz', 'Ofensivo'],
        primaryRole: 'Veloz',
        trainerId: 'joey',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/19.gif'
      },
      {
        id: 16,
        species: 'Pidgey',
        name: 'Pidgey do Joey',
        rating: 68,
        offense: 65,
        defense: 58,
        speed: 75,
        types: ['normal', 'flying'],
        roles: ['Veloz'],
        primaryRole: 'Veloz',
        trainerId: 'joey',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/16.gif'
      },
      {
        id: 10,
        species: 'Caterpie',
        name: 'Caterpie do Joey',
        rating: 64,
        offense: 55,
        defense: 60,
        speed: 50,
        types: ['bug'],
        roles: ['Suporte'],
        primaryRole: 'Suporte',
        trainerId: 'joey',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/10.gif',
        passive: {
          id: 'string_shot',
          name: 'Tiro de Estilingue',
          description: 'Prende os rivais com fios de seda e ajuda os aliados.',
          effectType: 'speed_boost',
          value: 2
        }
      }
    ]
  }
]
