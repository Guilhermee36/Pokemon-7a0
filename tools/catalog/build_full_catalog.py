# -*- coding: utf-8 -*-
"""
Script para compilar a Planilha Mestra Completa de Treinadores e Momentos de Pokémon 7a0.
Organiza amostras das famílias de mídia previstas no diagrama:
1. Jogos Principais (Gen 1 a Gen 9 + DLCs + Legends Arceus)
2. Anime Principal (Kanto, Laranja, Johto, Hoenn, Sinnoh, Unova, Kalos, Alola, Jornadas, Horizontes)
3. Filmes do Anime (Filmes 1, 2, 3, 4, 8, 10, 18, 20, etc.)
4. Séries Especiais (Origins, Generations, Evolutions, Twilight Wings)
5. Jogos Spin-Off (Colosseum, XD Gale of Darkness, Masters EX, Battle Revolution)

Chaves de treinador cobertas em cada mídia/conteúdo:
- Protagonistas
- Antagonistas / Rivais
- Líderes de Ginásio / Kahunas / Trial Captains
- Campeões & Elite 4
- Vilão (Líder da Equipe Vilã)
- Membro de Equipe Vilã (Grunts / NPCs genéricos vilões)
- NPCs Genéricos de Rota / Batalha (Pescador, Treinador Ás, Jovem, Montanhês, etc.)
- NPCs Famosos / Mestres / Cérebro da Fronteira
"""

import json
import csv
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[2]
CATALOG_DIR = PROJECT_ROOT / "data" / "catalog"

# Base curada em expansão, com representantes das chaves e mídias
trainers = [
    # =========================================================================
    # 1. JOGOS PRINCIPAIS - GERAÇÃO 1 (Red / Blue / Yellow / FRLG)
    # =========================================================================
    {
        "id": "gen1_red_pallet",
        "treinador": "Red",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Protagonista",
        "midia": "Jogos Principais (Red/Blue/Yellow & FRLG)",
        "conteudo": "Kanto Clássico",
        "momento": "Jornada Inicial — Rota 1 a Cerulean",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 1 (Fase de Grupos)",
        "faixa_nivel": "10-25",
        "ancora_especie": "Pikachu",
        "pokemons": [
            {"nome": "Pikachu", "tipo1": "Electric", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 74},
            {"nome": "Bulbasaur", "tipo1": "Grass", "tipo2": "Poison", "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 70},
            {"nome": "Charmander", "tipo1": "Fire", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 72},
            {"nome": "Squirtle", "tipo1": "Water", "tipo2": None, "funcao": "Defensivo", "posicao_ideal": "Defesa", "overall": 71}
        ],
        "outros_momentos_possiveis": ["Mt. Silver (GSC)", "Mt. Silver (HGSS)", "Battle Tree (SM)", "Campeonato Mundial (PWT)"],
        "outros_treinadores_no_momento": ["Blue (Rival Pallet)", "Jovem Joey (Rota 3)", "Pescador Ralph (Rota 12)"]
    },
    {
        "id": "gen1_blue_champion",
        "treinador": "Blue (Green)",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Campeão",
        "midia": "Jogos Principais (Red/Blue/Yellow & FRLG)",
        "conteudo": "Kanto Clássico",
        "momento": "Batalha do Campeão Inaugural — Indigo Plateau",
        "tipo_momento": "LIGA_TORNEIO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "60-65",
        "ancora_especie": "Pidgeot",
        "pokemons": [
            {"nome": "Pidgeot", "tipo1": "Normal", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 87},
            {"nome": "Alakazam", "tipo1": "Psychic", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 91},
            {"nome": "Rhydon", "tipo1": "Ground", "tipo2": "Rock", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 88},
            {"nome": "Exeggutor", "tipo1": "Grass", "tipo2": "Psychic", "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 88},
            {"nome": "Gyarados", "tipo1": "Water", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 90},
            {"nome": "Charizard", "tipo1": "Fire", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 92}
        ],
        "outros_momentos_possiveis": ["Líder de Ginásio de Viridian (Gen 2)", "Battle Tree (Gen 7)", "PWT (Gen 5)"],
        "outros_treinadores_no_momento": ["Lance (E4)", "Red (Challenger)"]
    },
    {
        "id": "gen1_brock_pewter",
        "treinador": "Brock",
        "tipo_treinador": "HIBRIDO",
        "categoria": "Líder de Ginásio",
        "midia": "Jogos Principais (Red/Blue/Yellow & FRLG)",
        "conteudo": "Kanto Clássico",
        "momento": "Ginásio de Pewter — O Bastião de Pedra",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 1 (Fase de Grupos)",
        "faixa_nivel": "12-14",
        "ancora_especie": "Onix",
        "pokemons": [
            {"nome": "Geodude", "tipo1": "Rock", "tipo2": "Ground", "funcao": "Defensivo", "posicao_ideal": "Defesa", "overall": 68},
            {"nome": "Onix", "tipo1": "Rock", "tipo2": "Ground", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 73},
            {"nome": "Zubat", "tipo1": "Poison", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 64}
        ],
        "outros_momentos_possiveis": ["PWT Kanto Leaders (Gen 5)", "Revanche HGSS (Gen 4)"],
        "outros_treinadores_no_momento": ["Campista Liam (Ginásio Pewter)"]
    },
    {
        "id": "gen1_misty_cerulean",
        "treinador": "Misty",
        "tipo_treinador": "HIBRIDO",
        "categoria": "Líder de Ginásio",
        "midia": "Jogos Principais (Red/Blue/Yellow & FRLG)",
        "conteudo": "Kanto Clássico",
        "momento": "Ginásio de Cerulean — A Sereia Moleca",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 1 (Fase de Grupos)",
        "faixa_nivel": "18-21",
        "ancora_especie": "Starmie",
        "pokemons": [
            {"nome": "Staryu", "tipo1": "Water", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 70},
            {"nome": "Starmie", "tipo1": "Water", "tipo2": "Psychic", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 78},
            {"nome": "Psyduck", "tipo1": "Water", "tipo2": None, "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 69}
        ],
        "outros_momentos_possiveis": ["PWT Kanto Leaders", "Revanche HGSS"],
        "outros_treinadores_no_momento": ["Nadador Luis", "Red (Desafiante)"]
    },
    {
        "id": "gen1_giovanni_viridian",
        "treinador": "Giovanni",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Vilão",
        "midia": "Jogos Principais (Red/Blue/Yellow & FRLG)",
        "conteudo": "Kanto Clássico",
        "momento": "O Último Líder & Queda da Equipe Rocket (Viridian)",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 2 (Oitavas & Quartas)",
        "faixa_nivel": "45-50",
        "ancora_especie": "Nidoking",
        "pokemons": [
            {"nome": "Rhyhorn", "tipo1": "Ground", "tipo2": "Rock", "funcao": "Defensivo", "posicao_ideal": "Defesa", "overall": 80},
            {"nome": "Dugtrio", "tipo1": "Ground", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 82},
            {"nome": "Nidoqueen", "tipo1": "Poison", "tipo2": "Ground", "funcao": "Equilibrado", "posicao_ideal": "Centro", "overall": 84},
            {"nome": "Nidoking", "tipo1": "Poison", "tipo2": "Ground", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 86},
            {"nome": "Rhydon", "tipo1": "Ground", "tipo2": "Rock", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 85}
        ],
        "outros_momentos_possiveis": ["Silph Co. Invasão", "Rainbow Rocket Boss (USUM)", "PWT Líderes"],
        "outros_treinadores_no_momento": ["Treinador Ás Yuji (Viridian Gym)"]
    },
    {
        "id": "gen1_rocket_grunt_silph",
        "treinador": "Recruta da Equipe Rocket",
        "tipo_treinador": "LOGICO",
        "categoria": "Membro de Equipe Vilã",
        "midia": "Jogos Principais (Red/Blue/Yellow & FRLG)",
        "conteudo": "Kanto Clássico",
        "momento": "Invasão Silph Co. — Guarda de Corredor",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 1 (Fase de Grupos)",
        "faixa_nivel": "25-30",
        "ancora_especie": "Koffing",
        "pokemons": [
            {"nome": "Koffing", "tipo1": "Poison", "tipo2": None, "funcao": "Defensivo", "posicao_ideal": "Defesa", "overall": 68},
            {"nome": "Zubat", "tipo1": "Poison", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 65},
            {"nome": "Raticate", "tipo1": "Normal", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 70}
        ],
        "outros_momentos_possiveis": ["Monte Lua", "Covil do Cassino de Celadon"],
        "outros_treinadores_no_momento": ["Cientista da Silph Co.", "Giovanni"]
    },
    {
        "id": "gen1_lance_e4",
        "treinador": "Lance",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Campeão & Elite 4",
        "midia": "Jogos Principais (Red/Blue/Yellow & FRLG)",
        "conteudo": "Kanto Clássico",
        "momento": "Cúpula da Elite dos 4 — Mestre dos Dragões",
        "tipo_momento": "LIGA_TORNEIO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "58-62",
        "ancora_especie": "Dragonite",
        "pokemons": [
            {"nome": "Gyarados", "tipo1": "Water", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 89},
            {"nome": "Dragonair A", "tipo1": "Dragon", "tipo2": None, "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 84},
            {"nome": "Dragonair B", "tipo1": "Dragon", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 85},
            {"nome": "Aerodactyl", "tipo1": "Rock", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 90},
            {"nome": "Dragonite", "tipo1": "Dragon", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 93},
            {"nome": "Charizard", "tipo1": "Fire", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 89}
        ],
        "outros_momentos_possiveis": ["Campeão de Johto (HGSS)", "PWT Campeões", "Invasão Esconderijo Rocket Mahogany"],
        "outros_treinadores_no_momento": ["Agatha (E4)", "Lorelei (E4)", "Bruno (E4)"]
    },
    {
        "id": "gen1_npc_youngster_joey",
        "treinador": "Jovem Joey",
        "tipo_treinador": "LOGICO",
        "categoria": "NPC Genérico de Rota",
        "midia": "Jogos Principais (Red/Blue/Yellow & FRLG)",
        "conteudo": "Kanto Clássico",
        "momento": "Rota 3 — O Top Percentage Rattata",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 1 (Fase de Grupos)",
        "faixa_nivel": "11-14",
        "ancora_especie": "Rattata",
        "pokemons": [
            {"nome": "Rattata", "tipo1": "Normal", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 65},
            {"nome": "Spearow", "tipo1": "Normal", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 66},
            {"nome": "Pidgey", "tipo1": "Normal", "tipo2": "Flying", "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 63}
        ],
        "outros_momentos_possiveis": ["Rota 30 (Johto)"],
        "outros_treinadores_no_momento": ["Menino dos Insetos Sammy", "Red (Jornada)"]
    },
    {
        "id": "gen1_npc_ace_trainer_victory",
        "treinador": "Treinador Ás Naomi",
        "tipo_treinador": "LOGICO",
        "categoria": "NPC Genérico de Rota",
        "midia": "Jogos Principais (Red/Blue/Yellow & FRLG)",
        "conteudo": "Kanto Clássico",
        "momento": "Victory Road Kanto — O Teste Final da Caverna",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 2 (Oitavas & Quartas)",
        "faixa_nivel": "44-48",
        "ancora_especie": "Ninetales",
        "pokemons": [
            {"nome": "Persian", "tipo1": "Normal", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 80},
            {"nome": "Ninetales", "tipo1": "Fire", "tipo2": None, "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 82},
            {"nome": "Raichu", "tipo1": "Electric", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 81},
            {"nome": "Cloyster", "tipo1": "Water", "tipo2": "Ice", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 83}
        ],
        "outros_momentos_possiveis": ["Cerulean Cave Guard"],
        "outros_treinadores_no_momento": ["Treinador Ás Rolando", "Faquir da Caverna"]
    },
    {
        "id": "gen1_prof_oak_cut",
        "treinador": "Professor Carvalho (Oak)",
        "tipo_treinador": "FANSERVICE",
        "categoria": "NPC Famoso",
        "midia": "Jogos Principais (Red/Blue/Yellow & FRLG)",
        "conteudo": "Kanto Clássico",
        "momento": "A Batalha Mítica Cancelada — O Mestre dos Mestres",
        "tipo_momento": "EVENTO_FANSERVICE",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "66-70",
        "ancora_especie": "Tauros",
        "pokemons": [
            {"nome": "Tauros", "tipo1": "Normal", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 91},
            {"nome": "Exeggutor", "tipo1": "Grass", "tipo2": "Psychic", "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 89},
            {"nome": "Arcanine", "tipo1": "Fire", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 90},
            {"nome": "Gyarados", "tipo1": "Water", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 90},
            {"nome": "Venusaur", "tipo1": "Grass", "tipo2": "Poison", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 92},
            {"nome": "Snorlax", "tipo1": "Normal", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 92}
        ],
        "outros_momentos_possiveis": ["Laboratório de Pallet", "Estádio Pokémon Stadium"],
        "outros_treinadores_no_momento": ["Red", "Blue"]
    },

    # =========================================================================
    # 2. JOGOS PRINCIPAIS - GERAÇÃO 2 (Gold / Silver / Crystal & HGSS)
    # =========================================================================
    {
        "id": "gen2_ethan_postgame",
        "treinador": "Ethan (Gold)",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Protagonista",
        "midia": "Jogos Principais (Gold/Silver/Crystal & HGSS)",
        "conteudo": "Johto & Kanto Pós-Jogo",
        "momento": "Desafio ao Topo do Mt. Silver",
        "tipo_momento": "POS_JOGO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "75-80",
        "ancora_especie": "Typhlosion",
        "pokemons": [
            {"nome": "Typhlosion", "tipo1": "Fire", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 92},
            {"nome": "Feraligatr", "tipo1": "Water", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 91},
            {"nome": "Meganium", "tipo1": "Grass", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 89},
            {"nome": "Ampharos", "tipo1": "Electric", "tipo2": None, "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 88},
            {"nome": "Heracross", "tipo1": "Bug", "tipo2": "Fighting", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 90},
            {"nome": "Togekiss", "tipo1": "Fairy", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 91}
        ],
        "outros_momentos_possiveis": ["Liga Índigo Johto", "Pokéathlon Master"],
        "outros_treinadores_no_momento": ["Red (Mt. Silver)"]
    },
    {
        "id": "gen2_silver_goldenrod",
        "treinador": "Silver",
        "tipo_treinador": "HIBRIDO",
        "categoria": "Antagonistas / Rivais",
        "midia": "Jogos Principais (Gold/Silver/Crystal & HGSS)",
        "conteudo": "Johto & Kanto",
        "momento": "Subterrâneo de Goldenrod — O Rival Sem Piedade",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 2 (Oitavas & Quartas)",
        "faixa_nivel": "32-36",
        "ancora_especie": "Feraligatr",
        "pokemons": [
            {"nome": "Golbat", "tipo1": "Poison", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 77},
            {"nome": "Magnemite", "tipo1": "Electric", "tipo2": "Steel", "funcao": "Defensivo", "posicao_ideal": "Defesa", "overall": 76},
            {"nome": "Haunter", "tipo1": "Ghost", "tipo2": "Poison", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 79},
            {"nome": "Sneasel", "tipo1": "Dark", "tipo2": "Ice", "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 81},
            {"nome": "Feraligatr", "tipo1": "Water", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 84}
        ],
        "outros_momentos_possiveis": ["Victory Road Johto", "Mt. Moon Revanche Pós-Jogo"],
        "outros_treinadores_no_momento": ["Ethan (Protagonista)", "Guarda da Radio Tower"]
    },
    {
        "id": "gen2_whitney_goldenrod",
        "treinador": "Whitney",
        "tipo_treinador": "HIBRIDO",
        "categoria": "Líder de Ginásio",
        "midia": "Jogos Principais (Gold/Silver/Crystal & HGSS)",
        "conteudo": "Johto & Kanto",
        "momento": "Ginásio de Goldenrod — O Pesadelo do Rollout",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 1 (Fase de Grupos)",
        "faixa_nivel": "18-20",
        "ancora_especie": "Miltank",
        "pokemons": [
            {"nome": "Clefairy", "tipo1": "Normal", "tipo2": None, "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 72},
            {"nome": "Miltank", "tipo1": "Normal", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Centro", "overall": 80},
            {"nome": "Snubbull", "tipo1": "Fairy", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 71}
        ],
        "outros_momentos_possiveis": ["Revanche Pós-Jogo Dojo Saffron", "PWT Johto Leaders"],
        "outros_treinadores_no_momento": ["Garota Linda Samantha"]
    },
    {
        "id": "gen2_archer_radio_tower",
        "treinador": "Archer",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Vilão",
        "midia": "Jogos Principais (Gold/Silver/Crystal & HGSS)",
        "conteudo": "Johto & Kanto",
        "momento": "Torre de Rádio de Goldenrod — O Renascimento da Rocket",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 2 (Oitavas & Quartas)",
        "faixa_nivel": "35-38",
        "ancora_especie": "Houndoom",
        "pokemons": [
            {"nome": "Koffing", "tipo1": "Poison", "tipo2": None, "funcao": "Defensivo", "posicao_ideal": "Defesa", "overall": 76},
            {"nome": "Weezing", "tipo1": "Poison", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 82},
            {"nome": "Houndour", "tipo1": "Dark", "tipo2": "Fire", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 78},
            {"nome": "Houndoom", "tipo1": "Dark", "tipo2": "Fire", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 85}
        ],
        "outros_momentos_possiveis": ["Rainbow Rocket (USUM)"],
        "outros_treinadores_no_momento": ["Petrel (Executivo)", "Proton (Executivo)", "Ariana (Executiva)"]
    },
    {
        "id": "gen2_rocket_grunt_slowpoke",
        "treinador": "Recruta Rocket de Johto",
        "tipo_treinador": "LOGICO",
        "categoria": "Membro de Equipe Vilã",
        "midia": "Jogos Principais (Gold/Silver/Crystal & HGSS)",
        "conteudo": "Johto & Kanto",
        "momento": "Poço Slowpoke de Azalea — Corte de Caudas",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 1 (Fase de Grupos)",
        "faixa_nivel": "9-12",
        "ancora_especie": "Rattata",
        "pokemons": [
            {"nome": "Rattata", "tipo1": "Normal", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 62},
            {"nome": "Zubat", "tipo1": "Poison", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 63},
            {"nome": "Ekans", "tipo1": "Poison", "tipo2": None, "funcao": "Defensivo", "posicao_ideal": "Defesa", "overall": 61}
        ],
        "outros_momentos_possiveis": ["Esconderijo de Mahogany", "Radio Tower"],
        "outros_treinadores_no_momento": ["Proton (Executivo)", "Kurt (Artesão de Pokébolas)"]
    },
    {
        "id": "gen2_red_mtsilver",
        "treinador": "Red (Mt. Silver)",
        "tipo_treinador": "FANSERVICE",
        "categoria": "NPC Famoso",
        "midia": "Jogos Principais (Gold/Silver/Crystal & HGSS)",
        "conteudo": "Johto & Kanto Pós-Jogo",
        "momento": "Pico Congelado do Mt. Silver — O Confronto Lendário",
        "tipo_momento": "POS_JOGO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "81-88",
        "ancora_especie": "Pikachu",
        "pokemons": [
            {"nome": "Pikachu", "tipo1": "Electric", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 95},
            {"nome": "Lapras", "tipo1": "Water", "tipo2": "Ice", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 93},
            {"nome": "Snorlax", "tipo1": "Normal", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 94},
            {"nome": "Venusaur", "tipo1": "Grass", "tipo2": "Poison", "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 93},
            {"nome": "Charizard", "tipo1": "Fire", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 95},
            {"nome": "Blastoise", "tipo1": "Water", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 93}
        ],
        "outros_momentos_possiveis": ["Battle Tree (Gen 7)", "PWT (Gen 5)"],
        "outros_treinadores_no_momento": ["Ethan (Desafiante)", "Lyra (Desafiante)"]
    },
    {
        "id": "gen2_npc_hiker_anthony",
        "treinador": "Montanhês Anthony",
        "tipo_treinador": "LOGICO",
        "categoria": "NPC Genérico de Rota",
        "midia": "Jogos Principais (Gold/Silver/Crystal & HGSS)",
        "conteudo": "Johto & Kanto",
        "momento": "Rota 33 — O Guardião do Túnel de União",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 1 (Fase de Grupos)",
        "faixa_nivel": "11-13",
        "ancora_especie": "Geodude",
        "pokemons": [
            {"nome": "Geodude", "tipo1": "Rock", "tipo2": "Ground", "funcao": "Defensivo", "posicao_ideal": "Defesa", "overall": 64},
            {"nome": "Machop", "tipo1": "Fighting", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 66},
            {"nome": "Onix", "tipo1": "Rock", "tipo2": "Ground", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 67}
        ],
        "outros_momentos_possiveis": ["Rota 45", "Caverna Dark Cave"],
        "outros_treinadores_no_momento": ["Treinador de Pássaros Toby"]
    },

    # =========================================================================
    # 3. JOGOS PRINCIPAIS - GERAÇÃO 3 (Ruby / Sapphire / Emerald & ORAS)
    # =========================================================================
    {
        "id": "gen3_brendan_hoenn",
        "treinador": "Brendan",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Protagonista",
        "midia": "Jogos Principais (Ruby/Sapphire/Emerald & ORAS)",
        "conteudo": "Hoenn",
        "momento": "Batalha da Rota 119 — O Mestre de Hoenn",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 2 (Oitavas & Quartas)",
        "faixa_nivel": "31-35",
        "ancora_especie": "Sceptile",
        "pokemons": [
            {"nome": "Slugma", "tipo1": "Fire", "tipo2": None, "funcao": "Defensivo", "posicao_ideal": "Defesa", "overall": 73},
            {"nome": "Lombre", "tipo1": "Water", "tipo2": "Grass", "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 74},
            {"nome": "Swellow", "tipo1": "Normal", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 78},
            {"nome": "Sceptile", "tipo1": "Grass", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 84}
        ],
        "outros_momentos_possiveis": ["Battle Resort", "Rota 103 (Primeira Luta)"],
        "outros_treinadores_no_momento": ["May (Rival)", "Wally (Rival)"]
    },
    {
        "id": "gen3_wally_victory",
        "treinador": "Wally",
        "tipo_treinador": "HIBRIDO",
        "categoria": "Antagonistas / Rivais",
        "midia": "Jogos Principais (Ruby/Sapphire/Emerald & ORAS)",
        "conteudo": "Hoenn",
        "momento": "Fim da Victory Road — O Florescer de Wally",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 2 (Oitavas & Quartas)",
        "faixa_nivel": "45-50",
        "ancora_especie": "Gallade",
        "pokemons": [
            {"nome": "Altaria", "tipo1": "Dragon", "tipo2": "Flying", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 83},
            {"nome": "Delcatty", "tipo1": "Normal", "tipo2": None, "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 78},
            {"nome": "Magneton", "tipo1": "Electric", "tipo2": "Steel", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 84},
            {"nome": "Roserade", "tipo1": "Grass", "tipo2": "Poison", "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 85},
            {"nome": "Gallade", "tipo1": "Psychic", "tipo2": "Fighting", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 89}
        ],
        "outros_momentos_possiveis": ["Battle Maison (ORAS)", "Battle Tree (Gen 7)"],
        "outros_treinadores_no_momento": ["Treinador Ás Vito Winstrate"]
    },
    {
        "id": "gen3_steven_champion",
        "treinador": "Steven Stone",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Campeão",
        "midia": "Jogos Principais (Ruby/Sapphire/Emerald & ORAS)",
        "conteudo": "Hoenn",
        "momento": "Câmara do Campeão de Ever Grande — O Mestre do Aço",
        "tipo_momento": "LIGA_TORNEIO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "55-58",
        "ancora_especie": "Metagross",
        "pokemons": [
            {"nome": "Skarmory", "tipo1": "Steel", "tipo2": "Flying", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 89},
            {"nome": "Claydol", "tipo1": "Ground", "tipo2": "Psychic", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 88},
            {"nome": "Aggron", "tipo1": "Steel", "tipo2": "Rock", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 89},
            {"nome": "Cradily", "tipo1": "Rock", "tipo2": "Grass", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 88},
            {"nome": "Armaldo", "tipo1": "Rock", "tipo2": "Bug", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 88},
            {"nome": "Metagross", "tipo1": "Steel", "tipo2": "Psychic", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 94}
        ],
        "outros_momentos_possiveis": ["Meteor Falls (Emerald Pós-Jogo)", "PWT Campeões"],
        "outros_treinadores_no_momento": ["Drake (E4)", "Wallace (Campeão Emerald)"]
    },
    {
        "id": "gen3_maxie_magma",
        "treinador": "Maxie",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Vilão",
        "midia": "Jogos Principais (Ruby/Sapphire/Emerald & ORAS)",
        "conteudo": "Hoenn",
        "momento": "Cratera do Monte Chimney — O Despertar do Magma",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 2 (Oitavas & Quartas)",
        "faixa_nivel": "37-41",
        "ancora_especie": "Camerupt",
        "pokemons": [
            {"nome": "Mightyena", "tipo1": "Dark", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 80},
            {"nome": "Golbat", "tipo1": "Poison", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 79},
            {"nome": "Camerupt", "tipo1": "Fire", "tipo2": "Ground", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 86},
            {"nome": "Crobat", "tipo1": "Poison", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 85}
        ],
        "outros_momentos_possiveis": ["Caverna Seafloor Cavern", "Rainbow Rocket (USUM)"],
        "outros_treinadores_no_momento": ["Tabitha (Admin Magma)", "Courtney (Admin Magma)"]
    },
    {
        "id": "gen3_archie_aqua",
        "treinador": "Archie",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Vilão",
        "midia": "Jogos Principais (Ruby/Sapphire/Emerald & ORAS)",
        "conteudo": "Hoenn",
        "momento": "Profundezas de Seafloor Cavern — O Despertar dos Mares",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 2 (Oitavas & Quartas)",
        "faixa_nivel": "41-44",
        "ancora_especie": "Sharpedo",
        "pokemons": [
            {"nome": "Mightyena", "tipo1": "Dark", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 80},
            {"nome": "Crobat", "tipo1": "Poison", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 85},
            {"nome": "Muk", "tipo1": "Poison", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 83},
            {"nome": "Sharpedo", "tipo1": "Water", "tipo2": "Dark", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 87}
        ],
        "outros_momentos_possiveis": ["Mt. Pyre", "Rainbow Rocket (USUM)"],
        "outros_treinadores_no_momento": ["Matt (Admin Aqua)", "Shelly (Admin Aqua)"]
    },
    {
        "id": "gen3_magma_grunt_chimney",
        "treinador": "Recruta da Equipe Magma",
        "tipo_treinador": "LOGICO",
        "categoria": "Membro de Equipe Vilã",
        "midia": "Jogos Principais (Ruby/Sapphire/Emerald & ORAS)",
        "conteudo": "Hoenn",
        "momento": "Bonde do Mt. Chimney — Emboscada Vulcânica",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 1 (Fase de Grupos)",
        "faixa_nivel": "20-22",
        "ancora_especie": "Numel",
        "pokemons": [
            {"nome": "Poochyena", "tipo1": "Dark", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 65},
            {"nome": "Numel", "tipo1": "Fire", "tipo2": "Ground", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 68},
            {"nome": "Zubat", "tipo1": "Poison", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 64}
        ],
        "outros_momentos_possiveis": ["Museu de Slateport", "Esconderijo Lilycove"],
        "outros_treinadores_no_momento": ["Recruta da Equipe Aqua", "Maxie"]
    },
    {
        "id": "gen3_noland_factory",
        "treinador": "Noland (Battle Factory)",
        "tipo_treinador": "LOGICO",
        "categoria": "NPC Famoso",
        "midia": "Jogos Principais (Ruby/Sapphire/Emerald)",
        "conteudo": "Hoenn Batalha da Fronteira",
        "momento": "Fábrica de Batalha de Hoenn — O Mestre do Conhecimento",
        "tipo_momento": "TORRE_FABRICA",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "50-100",
        "ancora_especie": None,
        "pokemons": [
            {"nome": "Alakazam", "tipo1": "Psychic", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 90},
            {"nome": "Snorlax", "tipo1": "Normal", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 91},
            {"nome": "Gengar", "tipo1": "Ghost", "tipo2": "Poison", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 90},
            {"nome": "Salamence", "tipo1": "Dragon", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 92},
            {"nome": "Milotic", "tipo1": "Water", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 91},
            {"nome": "Machamp", "tipo1": "Fighting", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 89}
        ],
        "outros_momentos_possiveis": ["Fábrica de Batalha (Sinnoh Pt)"],
        "outros_treinadores_no_momento": ["Anabel (Torre)", "Brandon (Pirâmide)"]
    },
    {
        "id": "gen3_swimmer_tony",
        "treinador": "Nadador Tony",
        "tipo_treinador": "LOGICO",
        "categoria": "NPC Genérico de Rota",
        "midia": "Jogos Principais (Ruby/Sapphire/Emerald & ORAS)",
        "conteudo": "Hoenn",
        "momento": "Rota Marítima 106 — A Travessia de Dewford",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 1 (Fase de Grupos)",
        "faixa_nivel": "12-14",
        "ancora_especie": "Tentacool",
        "pokemons": [
            {"nome": "Tentacool", "tipo1": "Water", "tipo2": "Poison", "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 64},
            {"nome": "Wingull", "tipo1": "Water", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 65},
            {"nome": "Magikarp", "tipo1": "Water", "tipo2": None, "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 50}
        ],
        "outros_momentos_possiveis": ["Rota 108", "Rota 124"],
        "outros_treinadores_no_momento": ["Pescador Ned", "Marinheiro Huey"]
    },

    # =========================================================================
    # 4. JOGOS PRINCIPAIS - GERAÇÃO 4 (Diamond / Pearl / Platinum & BDSP)
    # =========================================================================
    {
        "id": "gen4_cynthia_champion",
        "treinador": "Cynthia",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Campeão",
        "midia": "Jogos Principais (Diamond/Pearl/Platinum)",
        "conteudo": "Sinnoh",
        "momento": "Cúpula dos Campeões de Sinnoh — O Pináculo do Terror",
        "tipo_momento": "LIGA_TORNEIO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "62-66",
        "ancora_especie": "Garchomp",
        "pokemons": [
            {"nome": "Spiritomb", "tipo1": "Ghost", "tipo2": "Dark", "funcao": "Defensivo", "posicao_ideal": "Defesa", "overall": 90},
            {"nome": "Roserade", "tipo1": "Grass", "tipo2": "Poison", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 89},
            {"nome": "Togekiss", "tipo1": "Fairy", "tipo2": "Flying", "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 91},
            {"nome": "Lucario", "tipo1": "Fighting", "tipo2": "Steel", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 92},
            {"nome": "Milotic", "tipo1": "Water", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 92},
            {"nome": "Garchomp", "tipo1": "Dragon", "tipo2": "Ground", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 97}
        ],
        "outros_momentos_possiveis": ["Undella Town Villa (BW)", "Battle Tree (SM)", "Torre de Batalha (BDSP)"],
        "outros_treinadores_no_momento": ["Lucian (E4)", "Flint (E4)", "Volkner (Líder 8)"]
    },
    {
        "id": "gen4_barry_fight_area",
        "treinador": "Barry",
        "tipo_treinador": "HIBRIDO",
        "categoria": "Antagonistas / Rivais",
        "midia": "Jogos Principais (Diamond/Pearl/Platinum)",
        "conteudo": "Sinnoh",
        "momento": "Portão da Fight Area — O Desafio das 10 Mil Moedas",
        "tipo_momento": "POS_JOGO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "70-74",
        "ancora_especie": "Empoleon",
        "pokemons": [
            {"nome": "Staraptor", "tipo1": "Normal", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 89},
            {"nome": "Heracross", "tipo1": "Bug", "tipo2": "Fighting", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 89},
            {"nome": "Floatzel", "tipo1": "Water", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 88},
            {"nome": "Roserade", "tipo1": "Grass", "tipo2": "Poison", "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 88},
            {"nome": "Snorlax", "tipo1": "Normal", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 90},
            {"nome": "Empoleon", "tipo1": "Water", "tipo2": "Steel", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 91}
        ],
        "outros_momentos_possiveis": ["Canalave City", "PWT Rivais"],
        "outros_treinadores_no_momento": ["Lucas / Dawn", "Palmer (Pai)"]
    },
    {
        "id": "gen4_cyrus_distortion",
        "treinador": "Cyrus",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Vilão",
        "midia": "Jogos Principais (Diamond/Pearl/Platinum)",
        "conteudo": "Sinnoh",
        "momento": "Mundo da Distorção — O Vazio Sem Emoções",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "45-48",
        "ancora_especie": "Weavile",
        "pokemons": [
            {"nome": "Houndoom", "tipo1": "Dark", "tipo2": "Fire", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 87},
            {"nome": "Honchkrow", "tipo1": "Dark", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 88},
            {"nome": "Crobat", "tipo1": "Poison", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 88},
            {"nome": "Gyarados", "tipo1": "Water", "tipo2": "Flying", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 89},
            {"nome": "Weavile", "tipo1": "Dark", "tipo2": "Ice", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 91}
        ],
        "outros_momentos_possiveis": ["Spear Pillar", "Rainbow Rocket (USUM)"],
        "outros_treinadores_no_momento": ["Cynthia (Aliada)", "Giratina"]
    },
    {
        "id": "gen4_galactic_grunt_lake",
        "treinador": "Recruta da Equipe Galáctica",
        "tipo_treinador": "LOGICO",
        "categoria": "Membro de Equipe Vilã",
        "midia": "Jogos Principais (Diamond/Pearl/Platinum)",
        "conteudo": "Sinnoh",
        "momento": "Margens do Lago Valor — Detonação da Bomba Galáctica",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 1 (Fase de Grupos)",
        "faixa_nivel": "28-32",
        "ancora_especie": "Glameow",
        "pokemons": [
            {"nome": "Glameow", "tipo1": "Normal", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 68},
            {"nome": "Stunky", "tipo1": "Poison", "tipo2": "Dark", "funcao": "Defensivo", "posicao_ideal": "Defesa", "overall": 69},
            {"nome": "Golbat", "tipo1": "Poison", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 72}
        ],
        "outros_momentos_possiveis": ["Eterna Galactic HQ", "Veilstone HQ"],
        "outros_treinadores_no_momento": ["Saturno (Comandante)", "Marte (Comandante)"]
    },
    {
        "id": "gen4_npc_ruin_maniac_karl",
        "treinador": "Maniaco das Ruínas Karl",
        "tipo_treinador": "LOGICO",
        "categoria": "NPC Genérico de Rota",
        "midia": "Jogos Principais (Diamond/Pearl/Platinum)",
        "conteudo": "Sinnoh",
        "momento": "Ruínas de Solaceon — A Busca pelos Unown",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 1 (Fase de Grupos)",
        "faixa_nivel": "21-24",
        "ancora_especie": "Geodude",
        "pokemons": [
            {"nome": "Geodude", "tipo1": "Rock", "tipo2": "Ground", "funcao": "Defensivo", "posicao_ideal": "Defesa", "overall": 66},
            {"nome": "Bronzor", "tipo1": "Steel", "tipo2": "Psychic", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 72},
            {"nome": "Hippopotas", "tipo1": "Ground", "tipo2": None, "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 70}
        ],
        "outros_momentos_possiveis": ["Rota 214", "Maniac Tunnel"],
        "outros_treinadores_no_momento": ["Colecionador de Pokébolas"]
    },
    {
        "id": "gen4_palmer_tower",
        "treinador": "Palmer (Tycoon da Torre)",
        "tipo_treinador": "FANSERVICE",
        "categoria": "NPC Famoso",
        "midia": "Jogos Principais (Diamond/Pearl/Platinum)",
        "conteudo": "Sinnoh Batalha da Fronteira",
        "momento": "Torre de Batalha de Sinnoh — 49 Vitórias Consecutivas",
        "tipo_momento": "TORRE_FABRICA",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "50-100",
        "ancora_especie": "Rhyperior",
        "pokemons": [
            {"nome": "Milotic", "tipo1": "Water", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 92},
            {"nome": "Dragonite", "tipo1": "Dragon", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 93},
            {"nome": "Rhyperior", "tipo1": "Ground", "tipo2": "Rock", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 93},
            {"nome": "Heatran", "tipo1": "Fire", "tipo2": "Steel", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 94},
            {"nome": "Regigigas", "tipo1": "Normal", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 94},
            {"nome": "Cresselia", "tipo1": "Psychic", "tipo2": None, "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 93}
        ],
        "outros_momentos_possiveis": ["Fight Area Sinnoh"],
        "outros_treinadores_no_momento": ["Barry (Filho)", "Dahlia (Roleta de Batalha)"]
    },

    # =========================================================================
    # 5. JOGOS PRINCIPAIS - GERAÇÃO 5 (Black & White & B2W2)
    # =========================================================================
    {
        "id": "gen5_n_castle",
        "treinador": "N (Natural Harmonia Gropius)",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Antagonistas / Rivais",
        "midia": "Jogos Principais (Black/White & B2W2)",
        "conteudo": "Unova",
        "momento": "Trono do Castelo de N — O Ideal dos Pokémon Livres",
        "tipo_momento": "LIGA_TORNEIO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "50-52",
        "ancora_especie": "Zekrom",
        "pokemons": [
            {"nome": "Zekrom", "tipo1": "Dragon", "tipo2": "Electric", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 96},
            {"nome": "Carracosta", "tipo1": "Water", "tipo2": "Rock", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 87},
            {"nome": "Vanilluxe", "tipo1": "Ice", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 87},
            {"nome": "Archeops", "tipo1": "Rock", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 90},
            {"nome": "Zoroark", "tipo1": "Dark", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 90},
            {"nome": "Klinklang", "tipo1": "Steel", "tipo2": None, "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 87}
        ],
        "outros_momentos_possiveis": ["Roda-Gigante de Nimbasa", "Ruínas do Castelo (B2W2)"],
        "outros_treinadores_no_momento": ["Ghetsis (Pai Manipulador)", "Hilbert / Hilda"]
    },
    {
        "id": "gen5_iris_champion",
        "treinador": "Iris",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Campeão",
        "midia": "Jogos Principais (Black/White & B2W2)",
        "conteudo": "Unova B2W2",
        "momento": "Cúpula Estelar de Unova — A Campeã Prodígio dos Dragões",
        "tipo_momento": "LIGA_TORNEIO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "57-59",
        "ancora_especie": "Haxorus",
        "pokemons": [
            {"nome": "Hydreigon", "tipo1": "Dark", "tipo2": "Dragon", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 93},
            {"nome": "Druddigon", "tipo1": "Dragon", "tipo2": None, "funcao": "Defensivo", "posicao_ideal": "Defesa", "overall": 88},
            {"nome": "Aggron", "tipo1": "Steel", "tipo2": "Rock", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 89},
            {"nome": "Archeops", "tipo1": "Rock", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 89},
            {"nome": "Lapras", "tipo1": "Water", "tipo2": "Ice", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 90},
            {"nome": "Haxorus", "tipo1": "Dragon", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 94}
        ],
        "outros_momentos_possiveis": ["Ginásio de Opelucid (BW)", "PWT Campeões"],
        "outros_treinadores_no_momento": ["Drayden (Mentor)", "Alder (Ex-Campeão)"]
    },
    {
        "id": "gen5_ghetsis_b2w2",
        "treinador": "Ghetsis",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Vilão",
        "midia": "Jogos Principais (Black/White & B2W2)",
        "conteudo": "Unova B2W2",
        "momento": "Cratera Gigante (Giant Chasm) — O Congelamento Absoluto",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "50-52",
        "ancora_especie": "Hydreigon",
        "pokemons": [
            {"nome": "Cofagrigus", "tipo1": "Ghost", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 88},
            {"nome": "Seismitoad", "tipo1": "Water", "tipo2": "Ground", "funcao": "Defensivo", "posicao_ideal": "Defesa", "overall": 87},
            {"nome": "Eelektross", "tipo1": "Electric", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 89},
            {"nome": "Drapion", "tipo1": "Poison", "tipo2": "Dark", "funcao": "Defensivo", "posicao_ideal": "Defesa", "overall": 87},
            {"nome": "Toxicroak", "tipo1": "Poison", "tipo2": "Fighting", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 86},
            {"nome": "Hydreigon", "tipo1": "Dark", "tipo2": "Dragon", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 95}
        ],
        "outros_momentos_possiveis": ["Castelo de N (BW)", "Rainbow Rocket (USUM)"],
        "outros_treinadores_no_momento": ["Colress (Cientista Chefe)", "Kyurem Preto/Branco"]
    },
    {
        "id": "gen5_plasma_grunt_frigate",
        "treinador": "Recruta Neo Plasma",
        "tipo_treinador": "LOGICO",
        "categoria": "Membro de Equipe Vilã",
        "midia": "Jogos Principais (Black/White & B2W2)",
        "conteudo": "Unova B2W2",
        "momento": "Fragata de Batalha Plasma — Controle de Congelamento",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 1 (Fase de Grupos)",
        "faixa_nivel": "42-45",
        "ancora_especie": "Liepard",
        "pokemons": [
            {"nome": "Liepard", "tipo1": "Dark", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 78},
            {"nome": "Garbodor", "tipo1": "Poison", "tipo2": None, "funcao": "Defensivo", "posicao_ideal": "Defesa", "overall": 79},
            {"nome": "Watchog", "tipo1": "Normal", "tipo2": None, "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 75}
        ],
        "outros_momentos_possiveis": ["Desert Resort", "Castelia Sewers"],
        "outros_treinadores_no_momento": ["Zinzolin (Sábio Plasma)", "Hugh (Rival)"]
    },
    {
        "id": "gen5_hugh_undella",
        "treinador": "Hugh",
        "tipo_treinador": "HIBRIDO",
        "categoria": "Antagonistas / Rivais",
        "midia": "Jogos Principais (Black/White & B2W2)",
        "conteudo": "Unova B2W2",
        "momento": "Praia de Undella — O Resgate do Purrloin Roubado",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 2 (Oitavas & Quartas)",
        "faixa_nivel": "40-44",
        "ancora_especie": "Emboar",
        "pokemons": [
            {"nome": "Unfezant", "tipo1": "Normal", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 80},
            {"nome": "Simisage", "tipo1": "Grass", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 81},
            {"nome": "Bouffalant", "tipo1": "Normal", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 85},
            {"nome": "Emboar", "tipo1": "Fire", "tipo2": "Fighting", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 86}
        ],
        "outros_momentos_possiveis": ["Victory Road Unova", "Driftveil City"],
        "outros_treinadores_no_momento": ["Nate / Rosa (Protagonista)"]
    },
    {
        "id": "gen5_npc_benga_treehollow",
        "treinador": "Benga (Neto de Alder)",
        "tipo_treinador": "FANSERVICE",
        "categoria": "NPC Famoso",
        "midia": "Jogos Principais (Black/White & B2W2)",
        "conteudo": "Unova B2W2 Pós-Jogo",
        "momento": "Árvore Branca / Torre Preta — Andar 10 Final",
        "tipo_momento": "POS_JOGO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "80-85",
        "ancora_especie": "Volcarona",
        "pokemons": [
            {"nome": "Latios", "tipo1": "Dragon", "tipo2": "Psychic", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 95},
            {"nome": "Garchomp", "tipo1": "Dragon", "tipo2": "Ground", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 95},
            {"nome": "Volcarona", "tipo1": "Bug", "tipo2": "Fire", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 96}
        ],
        "outros_momentos_possiveis": ["Floccesy Town"],
        "outros_treinadores_no_momento": ["Alder (Avô)"]
    },

    # =========================================================================
    # 6. JOGOS PRINCIPAIS - GERAÇÃO 6 (X & Y)
    # =========================================================================
    {
        "id": "gen6_diantha_champion",
        "treinador": "Diantha",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Campeão",
        "midia": "Jogos Principais (X/Y)",
        "conteudo": "Kalos",
        "momento": "Câmara Radiante de Kalos — A Atriz e a Mega Evolução",
        "tipo_momento": "LIGA_TORNEIO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "65-68",
        "ancora_especie": "Mega Gardevoir",
        "pokemons": [
            {"nome": "Hawlucha", "tipo1": "Fighting", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 89},
            {"nome": "Tyrantrum", "tipo1": "Rock", "tipo2": "Dragon", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 89},
            {"nome": "Aurorus", "tipo1": "Rock", "tipo2": "Ice", "funcao": "Defensivo", "posicao_ideal": "Defesa", "overall": 87},
            {"nome": "Gourgeist", "tipo1": "Ghost", "tipo2": "Grass", "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 88},
            {"nome": "Goodra", "tipo1": "Dragon", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 91},
            {"nome": "Mega Gardevoir", "tipo1": "Psychic", "tipo2": "Fairy", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 96}
        ],
        "outros_momentos_possiveis": ["Café Soleil (Lumiose)", "Torneio dos Mestres (Anime)"],
        "outros_treinadores_no_momento": ["Malva (E4)", "Siebold (E4)", "Wikstrom (E4)", "Drasna (E4)"]
    },
    {
        "id": "gen6_lysandre_ultimate_weapon",
        "treinador": "Lysandre",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Vilão",
        "midia": "Jogos Principais (X/Y)",
        "conteudo": "Kalos",
        "momento": "Laboratório Secreto de Geosenge — Disparo da Arma Suprema",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "49-53",
        "ancora_especie": "Mega Gyarados",
        "pokemons": [
            {"nome": "Mienshao", "tipo1": "Fighting", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 87},
            {"nome": "Honchkrow", "tipo1": "Dark", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 87},
            {"nome": "Pyroar", "tipo1": "Fire", "tipo2": "Normal", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 88},
            {"nome": "Mega Gyarados", "tipo1": "Water", "tipo2": "Dark", "funcao": "Mega Defensivo", "posicao_ideal": "Centro", "overall": 94}
        ],
        "outros_momentos_possiveis": ["Lysandre Café", "Rainbow Rocket (USUM)"],
        "outros_treinadores_no_momento": ["Xerosic (Cientista)", "Malva (Flare Admin Secreta)"]
    },
    {
        "id": "gen6_korrina_shalour",
        "treinador": "Korrina",
        "tipo_treinador": "HIBRIDO",
        "categoria": "Líder de Ginásio",
        "midia": "Jogos Principais (X/Y)",
        "conteudo": "Kalos",
        "momento": "Topo da Torre da Maestria — O Ritual da Mega Evolução",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 2 (Oitavas & Quartas)",
        "faixa_nivel": "28-32",
        "ancora_especie": "Mega Lucario",
        "pokemons": [
            {"nome": "Mienfoo", "tipo1": "Fighting", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 75},
            {"nome": "Machoke", "tipo1": "Fighting", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 77},
            {"nome": "Hawlucha", "tipo1": "Fighting", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 82},
            {"nome": "Mega Lucario", "tipo1": "Fighting", "tipo2": "Steel", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 89}
        ],
        "outros_momentos_possiveis": ["Battle Chateau (Kalos)", "Copa Mundial de Coroação (Anime)"],
        "outros_treinadores_no_momento": ["Gurkinn (Avô Guru)"]
    },
    {
        "id": "gen6_flare_grunt_factory",
        "treinador": "Recruta da Equipe Flare",
        "tipo_treinador": "LOGICO",
        "categoria": "Membro de Equipe Vilã",
        "midia": "Jogos Principais (X/Y)",
        "conteudo": "Kalos",
        "momento": "Fábrica de Pokébolas — Extorsão Fashion",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 1 (Fase de Grupos)",
        "faixa_nivel": "36-38",
        "ancora_especie": "Houndour",
        "pokemons": [
            {"nome": "Houndour", "tipo1": "Dark", "tipo2": "Fire", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 74},
            {"nome": "Scraggy", "tipo1": "Dark", "tipo2": "Fighting", "funcao": "Defensivo", "posicao_ideal": "Defesa", "overall": 73},
            {"nome": "Swalot", "tipo1": "Poison", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 76}
        ],
        "outros_momentos_possiveis": ["Glittering Cave", "Lysandre Labs"],
        "outros_treinadores_no_momento": ["Cientista Bryony", "Cientista Celosia"]
    },
    {
        "id": "gen6_npc_az_eternal",
        "treinador": "AZ (O Rei Antigo)",
        "tipo_treinador": "FANSERVICE",
        "categoria": "NPC Famoso",
        "midia": "Jogos Principais (X/Y)",
        "conteudo": "Kalos Pós-Jogo",
        "momento": "Parada Triunfal de Lumiose — O Reencontro de 3.000 Anos",
        "tipo_momento": "EVENTO_FANSERVICE",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "60-63",
        "ancora_especie": "Floette (Flor Eterna)",
        "pokemons": [
            {"nome": "Torkoal", "tipo1": "Fire", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 87},
            {"nome": "Golurk", "tipo1": "Ground", "tipo2": "Ghost", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 88},
            {"nome": "Sigilyph", "tipo1": "Psychic", "tipo2": "Flying", "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 87},
            {"nome": "Floette (Flor Eterna)", "tipo1": "Fairy", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 92}
        ],
        "outros_momentos_possiveis": ["Caminho da Rota 13"],
        "outros_treinadores_no_momento": ["Professor Sycamore", "Calem / Serena"]
    },

    # =========================================================================
    # 7. JOGOS PRINCIPAIS - GERAÇÃO 7 (Sun / Moon & USUM)
    # =========================================================================
    {
        "id": "gen7_kukui_inaugural",
        "treinador": "Professor Kukui",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Campeão",
        "midia": "Jogos Principais (Sun/Moon/USUM)",
        "conteudo": "Alola",
        "momento": "Cúpula do Monte Lanakila — O Desafio de Fundação da Liga",
        "tipo_momento": "LIGA_TORNEIO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "56-58",
        "ancora_especie": "Incineroar",
        "pokemons": [
            {"nome": "Lycanroc (Midday)", "tipo1": "Rock", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 88},
            {"nome": "Braviary", "tipo1": "Normal", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 89},
            {"nome": "Magnezone", "tipo1": "Electric", "tipo2": "Steel", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 90},
            {"nome": "Snorlax", "tipo1": "Normal", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 91},
            {"nome": "Ninetales (Alola)", "tipo1": "Ice", "tipo2": "Fairy", "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 89},
            {"nome": "Incineroar", "tipo1": "Fire", "tipo2": "Dark", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 93}
        ],
        "outros_momentos_possiveis": ["Battle Royal Dome (Masked Royal)", "Laboratório de Melemele"],
        "outros_treinadores_no_momento": ["Hau (Desafiante USUM)", "Gladion"]
    },
    {
        "id": "gen7_guzma_skull",
        "treinador": "Guzma",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Vilão",
        "midia": "Jogos Principais (Sun/Moon/USUM)",
        "conteudo": "Alola",
        "momento": "Mansão Shady de Po Town — O Chefão Que Nunca Recua",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 2 (Oitavas & Quartas)",
        "faixa_nivel": "36-40",
        "ancora_especie": "Golisopod",
        "pokemons": [
            {"nome": "Ariados", "tipo1": "Bug", "tipo2": "Poison", "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 80},
            {"nome": "Masquerain", "tipo1": "Bug", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 84},
            {"nome": "Pinsir", "tipo1": "Bug", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 85},
            {"nome": "Golisopod", "tipo1": "Bug", "tipo2": "Water", "funcao": "Mega Defensivo", "posicao_ideal": "Centro", "overall": 90}
        ],
        "outros_momentos_possiveis": ["Aether Paradise Invasão", "Desafio do Pós-Jogo em Route 2"],
        "outros_treinadores_no_momento": ["Plumeria (Irmã da Equipe)", "Gladion (Ex-Membro)"]
    },
    {
        "id": "gen7_lusamine_mother_beast",
        "treinador": "Lusamine (Fundação Aether)",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Vilão",
        "midia": "Jogos Principais (Sun/Moon/USUM)",
        "conteudo": "Alola",
        "momento": "Ultra Espaço Profundo — A Obsessão Tóxica da Mãe Besta",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "50-53",
        "ancora_especie": "Clefable",
        "pokemons": [
            {"nome": "Clefable", "tipo1": "Fairy", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 90},
            {"nome": "Lilligant", "tipo1": "Grass", "tipo2": None, "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 88},
            {"nome": "Mismagius", "tipo1": "Ghost", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 89},
            {"nome": "Milotic", "tipo1": "Water", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 91},
            {"nome": "Bewear", "tipo1": "Normal", "tipo2": "Fighting", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 92}
        ],
        "outros_momentos_possiveis": ["Mansão Aether Paradise", "Battle Tree (USUM)"],
        "outros_treinadores_no_momento": ["Faba (Chefe de Filial)", "Lillie", "Gladion"]
    },
    {
        "id": "gen7_skull_grunt_potown",
        "treinador": "Recruta da Equipe Skull",
        "tipo_treinador": "LOGICO",
        "categoria": "Membro de Equipe Vilã",
        "midia": "Jogos Principais (Sun/Moon/USUM)",
        "conteudo": "Alola",
        "momento": "Muralha de Po Town — Rimas e Ameaças",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 1 (Fase de Grupos)",
        "faixa_nivel": "32-35",
        "ancora_especie": "Salandit",
        "pokemons": [
            {"nome": "Salandit", "tipo1": "Poison", "tipo2": "Fire", "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 73},
            {"nome": "Golbat", "tipo1": "Poison", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 74},
            {"nome": "Raticate (Alola)", "tipo1": "Dark", "tipo2": "Normal", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 75}
        ],
        "outros_momentos_possiveis": ["Rota 2", "Marina de Hau'oli"],
        "outros_treinadores_no_momento": ["Guzma", "Plumeria"]
    },
    {
        "id": "gen7_gladion_aether",
        "treinador": "Gladion",
        "tipo_treinador": "HIBRIDO",
        "categoria": "Antagonistas / Rivais",
        "midia": "Jogos Principais (Sun/Moon/USUM)",
        "conteudo": "Alola",
        "momento": "Aether Paradise — O Romper das Amarras",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 2 (Oitavas & Quartas)",
        "faixa_nivel": "37-40",
        "ancora_especie": "Silvally",
        "pokemons": [
            {"nome": "Golbat", "tipo1": "Poison", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 79},
            {"nome": "Weavile", "tipo1": "Dark", "tipo2": "Ice", "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 85},
            {"nome": "Lucario", "tipo1": "Fighting", "tipo2": "Steel", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 86},
            {"nome": "Silvally", "tipo1": "Normal", "tipo2": None, "funcao": "Equilibrado", "posicao_ideal": "Centro", "overall": 89}
        ],
        "outros_momentos_possiveis": ["Liga de Alola (Semifinal)", "Rota 13"],
        "outros_treinadores_no_momento": ["Hau (Rival)", "Elio / Selene"]
    },

    # =========================================================================
    # 8. JOGOS PRINCIPAIS - GERAÇÃO 8 (Sword & Shield + DLCs)
    # =========================================================================
    {
        "id": "gen8_leon_champion",
        "treinador": "Leon",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Campeão",
        "midia": "Jogos Principais (Sword/Shield)",
        "conteudo": "Galar",
        "momento": "Estádio de Wyndon — O Campeão Invicto",
        "tipo_momento": "LIGA_TORNEIO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "62-65",
        "ancora_especie": "G-Max Charizard",
        "pokemons": [
            {"nome": "Aegislash", "tipo1": "Steel", "tipo2": "Ghost", "funcao": "Defensivo", "posicao_ideal": "Defesa", "overall": 92},
            {"nome": "Dragapult", "tipo1": "Dragon", "tipo2": "Ghost", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 94},
            {"nome": "Haxorus", "tipo1": "Dragon", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 92},
            {"nome": "Mr. Rime", "tipo1": "Ice", "tipo2": "Psychic", "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 89},
            {"nome": "Rillaboom", "tipo1": "Grass", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 91},
            {"nome": "G-Max Charizard", "tipo1": "Fire", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 97}
        ],
        "outros_momentos_possiveis": ["Torneio Galariano das Estrelas", "Torre de Batalha de Wyndon"],
        "outros_treinadores_no_momento": ["Raihan (Rival de Ouro)", "Hop (Irmão)", "Marnie", "Bede"]
    },
    {
        "id": "gen8_raihan_hammerlocke",
        "treinador": "Raihan",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Líder de Ginásio",
        "midia": "Jogos Principais (Sword/Shield)",
        "conteudo": "Galar",
        "momento": "Cúpula do Dragão de Hammerlocke — Tempestades de Areia",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 2 (Oitavas & Quartas)",
        "faixa_nivel": "46-48",
        "ancora_especie": "G-Max Duraludon",
        "pokemons": [
            {"nome": "Flygon", "tipo1": "Ground", "tipo2": "Dragon", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 87},
            {"nome": "Gigalith", "tipo1": "Rock", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 88},
            {"nome": "Sandaconda", "tipo1": "Ground", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 87},
            {"nome": "G-Max Duraludon", "tipo1": "Steel", "tipo2": "Dragon", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 92}
        ],
        "outros_momentos_possiveis": ["Torneio dos Campeões Wyndon", "Mestres Mundiais (Anime)"],
        "outros_treinadores_no_momento": ["Leon (Rival Eterno)", "Piers"]
    },
    {
        "id": "gen8_rose_darkest_day",
        "treinador": "Chairman Rose",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Vilão",
        "midia": "Jogos Principais (Sword/Shield)",
        "conteudo": "Galar",
        "momento": "Reator de Energia de Hammerlocke — O Dia Mais Escuro",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "55-57",
        "ancora_especie": "Copperajah",
        "pokemons": [
            {"nome": "Escavalier", "tipo1": "Bug", "tipo2": "Steel", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 87},
            {"nome": "Ferrothorn", "tipo1": "Grass", "tipo2": "Steel", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 89},
            {"nome": "Perrserker", "tipo1": "Steel", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 86},
            {"nome": "Klinklang", "tipo1": "Steel", "tipo2": None, "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 87},
            {"nome": "Copperajah", "tipo1": "Steel", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 91}
        ],
        "outros_momentos_possiveis": ["Rose Tower (Cobertura)"],
        "outros_treinadores_no_momento": ["Oleana (Secretária)", "Eternatus"]
    },
    {
        "id": "gen8_yell_grunt_spikemuth",
        "treinador": "Recruta da Equipe Yell",
        "tipo_treinador": "LOGICO",
        "categoria": "Membro de Equipe Vilã",
        "midia": "Jogos Principais (Sword/Shield)",
        "conteudo": "Galar",
        "momento": "Beco Trancado de Spikemuth — A Torcida Desesperada",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 1 (Fase de Grupos)",
        "faixa_nivel": "42-45",
        "ancora_especie": "Linoone (Galar)",
        "pokemons": [
            {"nome": "Linoone (Galar)", "tipo1": "Dark", "tipo2": "Normal", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 79},
            {"nome": "Thievul", "tipo1": "Dark", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 78},
            {"nome": "Liepard", "tipo1": "Dark", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 77}
        ],
        "outros_momentos_possiveis": ["Hotel Budew Drop", "Rota 9"],
        "outros_treinadores_no_momento": ["Piers (Líder Punk)", "Marnie (Ídolo)"]
    },
    {
        "id": "gen8_mustard_dojo",
        "treinador": "Mestre Mustard",
        "tipo_treinador": "FANSERVICE",
        "categoria": "NPC Famoso",
        "midia": "Jogos Principais (Sword/Shield DLC)",
        "conteudo": "Isle of Armor (DLC Galar)",
        "momento": "Dojo da Maestria — Batalha Sem Restrições do Ex-Campeão",
        "tipo_momento": "POS_JOGO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "73-75",
        "ancora_especie": "G-Max Urshifu",
        "pokemons": [
            {"nome": "Mienshao", "tipo1": "Fighting", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 90},
            {"nome": "Luxray", "tipo1": "Electric", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 89},
            {"nome": "Corviknight", "tipo1": "Flying", "tipo2": "Steel", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 92},
            {"nome": "Lycanroc (Dusk)", "tipo1": "Rock", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 91},
            {"nome": "Kommo-o", "tipo1": "Dragon", "tipo2": "Fighting", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 93},
            {"nome": "G-Max Urshifu", "tipo1": "Fighting", "tipo2": "Dark", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 96}
        ],
        "outros_momentos_possiveis": ["Torneio Galariano das Estrelas"],
        "outros_treinadores_no_momento": ["Klara", "Avery", "Honey"]
    },

    # =========================================================================
    # 9. JOGOS PRINCIPAIS - LEGENDS: ARCEUS (Gen 8 Hisui)
    # =========================================================================
    {
        "id": "gen8_volo_temple",
        "treinador": "Volo",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Vilão",
        "midia": "Jogos Principais (Legends: Arceus - Gen 8)",
        "conteudo": "Hisui Antiga",
        "momento": "Templo de Sinnoh em Ruínas — A Invocação do Diabo Renegado",
        "tipo_momento": "POS_JOGO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "68-70",
        "ancora_especie": "Giratina (Origem)",
        "pokemons": [
            {"nome": "Spiritomb", "tipo1": "Ghost", "tipo2": "Dark", "funcao": "Defensivo", "posicao_ideal": "Defesa", "overall": 91},
            {"nome": "Roserade", "tipo1": "Grass", "tipo2": "Poison", "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 90},
            {"nome": "Togekiss", "tipo1": "Fairy", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 91},
            {"nome": "Lucario", "tipo1": "Fighting", "tipo2": "Steel", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 92},
            {"nome": "Garchomp", "tipo1": "Dragon", "tipo2": "Ground", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 95},
            {"nome": "Giratina (Origem)", "tipo1": "Ghost", "tipo2": "Dragon", "funcao": "Mega Defensivo", "posicao_ideal": "Centro", "overall": 98}
        ],
        "outros_momentos_possiveis": ["Acampamento Ginkgo de Cobalt Coastlands"],
        "outros_treinadores_no_momento": ["Rei / Akari", "Cogita"]
    },
    {
        "id": "gen8_kamado_summit",
        "treinador": "Comandante Kamado",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Antagonistas / Rivais",
        "midia": "Jogos Principais (Legends: Arceus - Gen 8)",
        "conteudo": "Hisui Antiga",
        "momento": "Cume do Mt. Coronet — A Armadura Samurai de Kamado",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 2 (Oitavas & Quartas)",
        "faixa_nivel": "61-63",
        "ancora_especie": "Snorlax",
        "pokemons": [
            {"nome": "Braviary (Hisui)", "tipo1": "Psychic", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 88},
            {"nome": "Golem", "tipo1": "Rock", "tipo2": "Ground", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 87},
            {"nome": "Clefable", "tipo1": "Fairy", "tipo2": None, "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 88},
            {"nome": "Snorlax", "tipo1": "Normal", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Centro", "overall": 92}
        ],
        "outros_momentos_possiveis": ["Sede Galaxy em Jubilife"],
        "outros_treinadores_no_momento": ["Beni (Ninja)", "Adaman", "Irida"]
    },

    # =========================================================================
    # 10. JOGOS PRINCIPAIS - GERAÇÃO 9 (Scarlet & Violet + DLCs)
    # =========================================================================
    {
        "id": "gen9_nemona_champion",
        "treinador": "Nemona",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Antagonistas / Rivais",
        "midia": "Jogos Principais (Scarlet/Violet)",
        "conteudo": "Paldea",
        "momento": "Praça Central de Mesagoza — O Duelo Supremo da Rival Campeã",
        "tipo_momento": "LIGA_TORNEIO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "65-67",
        "ancora_especie": "Tera Meowscarada",
        "pokemons": [
            {"nome": "Lycanroc (Midday)", "tipo1": "Rock", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 89},
            {"nome": "Goodra", "tipo1": "Dragon", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 90},
            {"nome": "Dudunsparce", "tipo1": "Normal", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 88},
            {"nome": "Orthworm", "tipo1": "Steel", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 89},
            {"nome": "Pawmot", "tipo1": "Electric", "tipo2": "Fighting", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 91},
            {"nome": "Tera Meowscarada", "tipo1": "Grass", "tipo2": "Dark", "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 95}
        ],
        "outros_momentos_possiveis": ["Poco Path (Início)", "Liga Pokémon Paldea", "Blueberry Academy"],
        "outros_treinadores_no_momento": ["Geeta (Top Champion)", "Clavell (Diretor)"]
    },
    {
        "id": "gen9_geeta_champion",
        "treinador": "Geeta (La Primera)",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Campeão",
        "midia": "Jogos Principais (Scarlet/Violet)",
        "conteudo": "Paldea",
        "momento": "Liga Pokémon de Paldea — A Presidente Implacável",
        "tipo_momento": "LIGA_TORNEIO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "61-63",
        "ancora_especie": "Kingambit",
        "pokemons": [
            {"nome": "Espathra", "tipo1": "Psychic", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 88},
            {"nome": "Gogoat", "tipo1": "Grass", "tipo2": None, "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 86},
            {"nome": "Veluza", "tipo1": "Water", "tipo2": "Psychic", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 87},
            {"nome": "Avalugg", "tipo1": "Ice", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 89},
            {"nome": "Glimmora", "tipo1": "Rock", "tipo2": "Poison", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 92},
            {"nome": "Kingambit", "tipo1": "Dark", "tipo2": "Steel", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 95}
        ],
        "outros_momentos_possiveis": ["Torneio Escolar Academy Ace", "Blueberry Exchange"],
        "outros_treinadores_no_momento": ["Rika (E4)", "Poppy (E4)", "Larry (E4)", "Hassel (E4)"]
    },
    {
        "id": "gen9_larry_medali",
        "treinador": "Larry",
        "tipo_treinador": "HIBRIDO",
        "categoria": "Líder de Ginásio",
        "midia": "Jogos Principais (Scarlet/Violet)",
        "conteudo": "Paldea",
        "momento": "Restaurante Treasure Eatery (Medali) — A Rotina do Assalariado",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 2 (Oitavas & Quartas)",
        "faixa_nivel": "35-36",
        "ancora_especie": "Staraptor Normal Tera",
        "pokemons": [
            {"nome": "Komala", "tipo1": "Normal", "tipo2": None, "funcao": "Defensivo", "posicao_ideal": "Defesa", "overall": 80},
            {"nome": "Dudunsparce", "tipo1": "Normal", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 83},
            {"nome": "Staraptor Normal Tera", "tipo1": "Normal", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 87}
        ],
        "outros_momentos_possiveis": ["Liga Paldea Elite 4 (Pássaros Voador)", "Academy Ace Tournament"],
        "outros_treinadores_no_momento": ["Garçom do Restaurante", "Geeta (Chefe)"]
    },
    {
        "id": "gen9_penny_star",
        "treinador": "Penny (Cassiopeia)",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Vilão",
        "midia": "Jogos Principais (Scarlet/Violet)",
        "conteudo": "Paldea",
        "momento": "Pátio Noturno da Academia — O Segredo da Big Boss",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 2 (Oitavas & Quartas)",
        "faixa_nivel": "60-63",
        "ancora_especie": "Sylveon",
        "pokemons": [
            {"nome": "Umbreon", "tipo1": "Dark", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 89},
            {"nome": "Vaporeon", "tipo1": "Water", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 89},
            {"nome": "Jolteon", "tipo1": "Electric", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 89},
            {"nome": "Flareon", "tipo1": "Fire", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 88},
            {"nome": "Leafeon", "tipo1": "Grass", "tipo2": None, "funcao": "Defensivo", "posicao_ideal": "Defesa", "overall": 88},
            {"nome": "Sylveon", "tipo1": "Fairy", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 92}
        ],
        "outros_momentos_possiveis": ["Área Zero (Expedição)", "Academy Ace Tournament"],
        "outros_treinadores_no_momento": ["Clavell (Clive)", "Arven"]
    },
    {
        "id": "gen9_star_grunt_base",
        "treinador": "Recruta da Equipe Star",
        "tipo_treinador": "LOGICO",
        "categoria": "Membro de Equipe Vilã",
        "midia": "Jogos Principais (Scarlet/Violet)",
        "conteudo": "Paldea",
        "momento": "Portão da Base de Fogo (Equipe Star Schedar)",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 1 (Fase de Grupos)",
        "faixa_nivel": "25-27",
        "ancora_especie": "Houndour",
        "pokemons": [
            {"nome": "Houndour", "tipo1": "Dark", "tipo2": "Fire", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 70},
            {"nome": "Torkoal", "tipo1": "Fire", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 72},
            {"nome": "Numel", "tipo1": "Fire", "tipo2": "Ground", "funcao": "Defensivo", "posicao_ideal": "Defesa", "overall": 68}
        ],
        "outros_momentos_possiveis": ["Base Segin (Dark)", "Base Ruchbah (Fada)"],
        "outros_treinadores_no_momento": ["Mela (Líder Base Fogo)", "Clive (Clavell Disfarçado)"]
    },
    {
        "id": "gen9_ai_professor_zero",
        "treinador": "Professor Sada/Turo (IA)",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Vilão",
        "midia": "Jogos Principais (Scarlet/Violet)",
        "conteudo": "Paldea",
        "momento": "Laboratório Zero — O Protocolo de Defesa da Máquina do Tempo",
        "tipo_momento": "POS_JOGO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "66-68",
        "ancora_especie": "Roaring Moon / Iron Valiant",
        "pokemons": [
            {"nome": "Slither Wing", "tipo1": "Bug", "tipo2": "Fighting", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 92},
            {"nome": "Scream Tail", "tipo1": "Fairy", "tipo2": "Psychic", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 93},
            {"nome": "Brute Bonnet", "tipo1": "Grass", "tipo2": "Dark", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 91},
            {"nome": "Flutter Mane", "tipo1": "Ghost", "tipo2": "Fairy", "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 95},
            {"nome": "Sandy Shocks", "tipo1": "Electric", "tipo2": "Ground", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 92},
            {"nome": "Roaring Moon", "tipo1": "Dragon", "tipo2": "Dark", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 96}
        ],
        "outros_momentos_possiveis": ["Great Crater of Paldea"],
        "outros_treinadores_no_momento": ["Arven (Filho)", "Koraidon / Miraidon"]
    },
    {
        "id": "gen9_kieran_champion_bb",
        "treinador": "Kieran (Campeão BB)",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Antagonistas / Rivais",
        "midia": "Jogos Principais (Scarlet/Violet DLC)",
        "conteudo": "Blueberry Academy (Indigo Disk DLC)",
        "momento": "Batalha do Campeonato da BB League — A Obsessão Tóxica",
        "tipo_momento": "LIGA_TORNEIO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "80-84",
        "ancora_especie": "Hydrapple",
        "pokemons": [
            {"nome": "Politoed", "tipo1": "Water", "tipo2": None, "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 90},
            {"nome": "Dragonite", "tipo1": "Dragon", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 94},
            {"nome": "Grimmsnarl", "tipo1": "Dark", "tipo2": "Fairy", "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 91},
            {"nome": "Incineroar", "tipo1": "Fire", "tipo2": "Dark", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 93},
            {"nome": "Porygon-Z", "tipo1": "Normal", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 92},
            {"nome": "Hydrapple", "tipo1": "Grass", "tipo2": "Dragon", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 95}
        ],
        "outros_momentos_possiveis": ["Kitakami (Teal Mask)", "Subterrâneo da Área Zero (Terapagos)"],
        "outros_treinadores_no_momento": ["Carmine (Irmã)", "Drayton (Ex-Campeão)"]
    },

    # =========================================================================
    # 11. ANIME PRINCIPAL - SAGAS ASH KETCHUM (Kanto a Jornadas)
    # =========================================================================
    {
        "id": "anime_ash_kanto_indigo",
        "treinador": "Ash Ketchum (Kanto)",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Protagonista",
        "midia": "Anime Principal (Kanto / Ilhas Laranja)",
        "conteudo": "Saga Clássica do Anime",
        "momento": "Estádio Índigo — O Começo de um Mestre",
        "tipo_momento": "LIGA_TORNEIO",
        "tier_7a0": "Tier 2 (Oitavas & Quartas)",
        "faixa_nivel": "30-45",
        "ancora_especie": "Pikachu",
        "pokemons": [
            {"nome": "Pikachu", "tipo1": "Electric", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 85},
            {"nome": "Bulbasaur", "tipo1": "Grass", "tipo2": "Poison", "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 79},
            {"nome": "Squirtle", "tipo1": "Water", "tipo2": None, "funcao": "Defensivo", "posicao_ideal": "Defesa", "overall": 78},
            {"nome": "Charizard", "tipo1": "Fire", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 88},
            {"nome": "Kingler", "tipo1": "Water", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 80},
            {"nome": "Muk", "tipo1": "Poison", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 82}
        ],
        "outros_momentos_possiveis": ["Ilhas Laranja", "Liga Johto", "Liga Kalos", "Copa Mundial de Coroação"],
        "outros_treinadores_no_momento": ["Ritchie (Amigo Rival)", "Gary Oak"]
    },
    {
        "id": "anime_gary_oak_rival",
        "treinador": "Gary Oak",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Antagonistas / Rivais",
        "midia": "Anime Principal (Kanto / Ilhas Laranja)",
        "conteudo": "Saga Clássica do Anime",
        "momento": "Conferência de Prata de Johto — A Batalha Decisiva de Pallet",
        "tipo_momento": "LIGA_TORNEIO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "55-60",
        "ancora_especie": "Blastoise",
        "pokemons": [
            {"nome": "Nidoqueen", "tipo1": "Poison", "tipo2": "Ground", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 87},
            {"nome": "Magmar", "tipo1": "Fire", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 87},
            {"nome": "Scizor", "tipo1": "Bug", "tipo2": "Steel", "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 89},
            {"nome": "Golem", "tipo1": "Rock", "tipo2": "Ground", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 86},
            {"nome": "Arcanine", "tipo1": "Fire", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 89},
            {"nome": "Blastoise", "tipo1": "Water", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Centro", "overall": 92}
        ],
        "outros_momentos_possiveis": ["Laboratório de Pallet", "Projeto Mew (Jornadas)"],
        "outros_treinadores_no_momento": ["Ash Ketchum", "Harrison"]
    },
    {
        "id": "anime_drake_orange",
        "treinador": "Drake (Ilhas Laranja)",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Campeão",
        "midia": "Anime Principal (Kanto / Ilhas Laranja)",
        "conteudo": "Saga Ilhas Laranja do Anime",
        "momento": "Estádio de Pummelo — O Dragão Invencível de 10 Golpes",
        "tipo_momento": "LIGA_TORNEIO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "60-65",
        "ancora_especie": "Dragonite",
        "pokemons": [
            {"nome": "Ditto", "tipo1": "Normal", "tipo2": None, "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 82},
            {"nome": "Onix", "tipo1": "Rock", "tipo2": "Ground", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 83},
            {"nome": "Gengar", "tipo1": "Ghost", "tipo2": "Poison", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 88},
            {"nome": "Venusaur", "tipo1": "Grass", "tipo2": "Poison", "funcao": "Defensivo", "posicao_ideal": "Defesa", "overall": 87},
            {"nome": "Electabuzz", "tipo1": "Electric", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 87},
            {"nome": "Dragonite", "tipo1": "Dragon", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 94}
        ],
        "outros_momentos_possiveis": ["Ilha Pummelo"],
        "outros_treinadores_no_momento": ["Ash Ketchum (Desafiante)"]
    },
    {
        "id": "anime_rocket_trio",
        "treinador": "Jessie & James (Equipe Rocket)",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Vilão",
        "midia": "Anime Principal (Kanto / Ilhas Laranja)",
        "conteudo": "Sagas do Anime Clássico",
        "momento": "A Trapaça do Balão Meowth — Decolando de Novo",
        "tipo_momento": "EVENTO_FANSERVICE",
        "tier_7a0": "Tier 1 (Fase de Grupos)",
        "faixa_nivel": "20-40",
        "ancora_especie": "Wobbuffet",
        "pokemons": [
            {"nome": "Meowth", "tipo1": "Normal", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 68},
            {"nome": "Arbok", "tipo1": "Poison", "tipo2": None, "funcao": "Defensivo", "posicao_ideal": "Defesa", "overall": 73},
            {"nome": "Weezing", "tipo1": "Poison", "tipo2": None, "funcao": "Defensivo", "posicao_ideal": "Defesa", "overall": 74},
            {"nome": "Wobbuffet", "tipo1": "Psychic", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Suporte", "overall": 85}
        ],
        "outros_momentos_possiveis": ["Qualquer Rota do Anime"],
        "outros_treinadores_no_momento": ["Ash Ketchum", "Butch & Cassidy"]
    },
    {
        "id": "anime_paul_sinnoh",
        "treinador": "Paul",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Antagonistas / Rivais",
        "midia": "Anime Principal (Diamante & Pérola)",
        "conteudo": "Sinnoh Anime",
        "momento": "Torneio Lily of the Valley — O Choque de Filosofias",
        "tipo_momento": "LIGA_TORNEIO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "60-65",
        "ancora_especie": "Electivire",
        "pokemons": [
            {"nome": "Aggron", "tipo1": "Steel", "tipo2": "Rock", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 90},
            {"nome": "Gastrodon", "tipo1": "Water", "tipo2": "Ground", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 89},
            {"nome": "Drapion", "tipo1": "Poison", "tipo2": "Dark", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 92},
            {"nome": "Ninjask", "tipo1": "Bug", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 89},
            {"nome": "Froslass", "tipo1": "Ice", "tipo2": "Ghost", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 89},
            {"nome": "Electivire", "tipo1": "Electric", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 94}
        ],
        "outros_momentos_possiveis": ["Batalha de Lago Acuity (6v6 Arrasador)", "Jornadas (Treino do Ash)"],
        "outros_treinadores_no_momento": ["Ash Ketchum", "Barry"]
    },
    {
        "id": "anime_tobias_mythic",
        "treinador": "Tobias (O Treinador Mítico)",
        "tipo_treinador": "FANSERVICE",
        "categoria": "NPC Famoso",
        "midia": "Anime Principal (Diamante & Pérola)",
        "conteudo": "Sinnoh Anime",
        "momento": "Semifinal de Sinnoh — A Muralha dos Lendários",
        "tipo_momento": "LIGA_TORNEIO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "70-75",
        "ancora_especie": "Darkrai",
        "pokemons": [
            {"nome": "Darkrai", "tipo1": "Dark", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 98},
            {"nome": "Latios", "tipo1": "Dragon", "tipo2": "Psychic", "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 97},
            {"nome": "Entei (Projetado)", "tipo1": "Fire", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 94},
            {"nome": "Lucario (Projetado)", "tipo1": "Fighting", "tipo2": "Steel", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 92},
            {"nome": "Suicune (Projetado)", "tipo1": "Water", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 94},
            {"nome": "Zapdos (Projetado)", "tipo1": "Electric", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 94}
        ],
        "outros_momentos_possiveis": ["Final da Liga Sinnoh"],
        "outros_treinadores_no_momento": ["Ash Ketchum", "Cynthia"]
    },
    {
        "id": "anime_alain_kalos",
        "treinador": "Alain",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Campeão",
        "midia": "Anime Principal (XY & XYZ)",
        "conteudo": "Kalos Anime",
        "momento": "Final da Liga Kalos — O Voo do Mega Charizard X",
        "tipo_momento": "LIGA_TORNEIO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "68-72",
        "ancora_especie": "Mega Charizard X",
        "pokemons": [
            {"nome": "Tyranitar", "tipo1": "Rock", "tipo2": "Dark", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 92},
            {"nome": "Weavile", "tipo1": "Dark", "tipo2": "Ice", "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 90},
            {"nome": "Bisharp", "tipo1": "Dark", "tipo2": "Steel", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 92},
            {"nome": "Unfezant", "tipo1": "Normal", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 89},
            {"nome": "Metagross", "tipo1": "Steel", "tipo2": "Psychic", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 93},
            {"nome": "Mega Charizard X", "tipo1": "Fire", "tipo2": "Dragon", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 97}
        ],
        "outros_momentos_possiveis": ["Torneio dos Oito Mestres (Jornadas)", "Especial Mega Evolução"],
        "outros_treinadores_no_momento": ["Ash Ketchum (Ash-Greninja)", "Sawyer (Mega Sceptile)"]
    },
    {
        "id": "anime_ash_alola_champion",
        "treinador": "Ash Ketchum (Campeão de Alola)",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Campeão",
        "midia": "Anime Principal (Sun & Moon)",
        "conteudo": "Alola Anime",
        "momento": "Estádio Manalo — A Primeira Conquista de Campeão",
        "tipo_momento": "LIGA_TORNEIO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "60-65",
        "ancora_especie": "Lycanroc (Dusk)",
        "pokemons": [
            {"nome": "Pikachu", "tipo1": "Electric", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 94},
            {"nome": "Rowlet", "tipo1": "Grass", "tipo2": "Flying", "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 86},
            {"nome": "Incineroar", "tipo1": "Fire", "tipo2": "Dark", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 93},
            {"nome": "Melmetal", "tipo1": "Steel", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 94},
            {"nome": "Naganadel", "tipo1": "Poison", "tipo2": "Dragon", "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 92},
            {"nome": "Lycanroc (Dusk)", "tipo1": "Rock", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 93}
        ],
        "outros_momentos_possiveis": ["Batalha de Exibição vs Kukui", "Ultra Guardiões"],
        "outros_treinadores_no_momento": ["Gladion (Finalista)", "Guzma", "Kiawe"]
    },
    {
        "id": "anime_ash_journeys_monarch",
        "treinador": "Ash Ketchum (Monarca Mundial)",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Campeão",
        "midia": "Anime Principal (Jornadas / Era Galar)",
        "conteudo": "Copa Mundial de Coroação (Masters Eight)",
        "momento": "Final dos Oito Mestres — O Topo Absoluto do Mundo",
        "tipo_momento": "LIGA_TORNEIO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "85-90",
        "ancora_especie": "Pikachu Z-Move / G-Max",
        "pokemons": [
            {"nome": "Dragonite", "tipo1": "Dragon", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 93},
            {"nome": "Gengar (G-Max)", "tipo1": "Ghost", "tipo2": "Poison", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 94},
            {"nome": "Sirfetch'd", "tipo1": "Fighting", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 92},
            {"nome": "Dracovish", "tipo1": "Water", "tipo2": "Dragon", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 93},
            {"nome": "Lucario (Mega)", "tipo1": "Fighting", "tipo2": "Steel", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 96},
            {"nome": "Pikachu Z-Move / G-Max", "tipo1": "Electric", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 99}
        ],
        "outros_momentos_possiveis": ["Semifinal vs Cynthia", "Quartas vs Steven Stone"],
        "outros_treinadores_no_momento": ["Leon (Monarca Defensor)", "Cynthia", "Steven Stone"]
    },
    {
        "id": "anime_friede_horizons",
        "treinador": "Professor Friede",
        "tipo_treinador": "FANSERVICE",
        "categoria": "NPC Famoso",
        "midia": "Anime Principal (Horizontes Pokémon)",
        "conteudo": "Era Horizontes (Liko & Roy)",
        "momento": "Convés do Bravo Olivino — O Capitão dos Trovões Voadores",
        "tipo_momento": "EVENTO_FANSERVICE",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "70-75",
        "ancora_especie": "Capitão Pikachu",
        "pokemons": [
            {"nome": "Capitão Pikachu", "tipo1": "Electric", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 96},
            {"nome": "Charizard", "tipo1": "Fire", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 93}
        ],
        "outros_momentos_possiveis": ["Confronto com Amethio"],
        "outros_treinadores_no_momento": ["Amethio (Explorers)", "Liko", "Roy"]
    },
    {
        "id": "anime_amethio_explorers",
        "treinador": "Amethio (Os Explorers)",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Antagonistas / Rivais",
        "midia": "Anime Principal (Horizontes Pokémon)",
        "conteudo": "Era Horizontes (Liko & Roy)",
        "momento": "Emboscada aos Trovões Voadores — As Lâminas Fantasmas",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 2 (Oitavas & Quartas)",
        "faixa_nivel": "55-60",
        "ancora_especie": "Ceruledge",
        "pokemons": [
            {"nome": "Corviknight", "tipo1": "Flying", "tipo2": "Steel", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 87},
            {"nome": "Ceruledge", "tipo1": "Fire", "tipo2": "Ghost", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 91}
        ],
        "outros_momentos_possiveis": ["Batalha de Terapagos"],
        "outros_treinadores_no_momento": ["Friede (Rival)", "Spinon (Admin)"]
    },

    # =========================================================================
    # 12. FILMES DE POKÉMON (Anime Filmes)
    # =========================================================================
    {
        "id": "movie_mewtwo_newisland",
        "treinador": "Mewtwo (Filme 1)",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Vilão",
        "midia": "Anime Principal (Filmes)",
        "conteudo": "Mewtwo Contra-Ataca (Filme 1)",
        "momento": "Fortaleza de New Island — O Julgamento da Humanidade",
        "tipo_momento": "EVENTO_FANSERVICE",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "80-85",
        "ancora_especie": "Mewtwo",
        "pokemons": [
            {"nome": "Clone Charizard", "tipo1": "Fire", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 92},
            {"nome": "Clone Blastoise", "tipo1": "Water", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 91},
            {"nome": "Clone Venusaur", "tipo1": "Grass", "tipo2": "Poison", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 91},
            {"nome": "Clone Pikachu", "tipo1": "Electric", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 88},
            {"nome": "Mewtwo", "tipo1": "Psychic", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 99}
        ],
        "outros_momentos_possiveis": ["Retorno de Mewtwo (Mt. Quena)"],
        "outros_treinadores_no_momento": ["Corey (Desafiante)", "Fergus (Desafiante)", "Ash Ketchum"]
    },
    {
        "id": "movie_corey_challenger",
        "treinador": "Corey (Treinador de New Island)",
        "tipo_treinador": "HIBRIDO",
        "categoria": "NPC Famoso",
        "midia": "Anime Principal (Filmes)",
        "conteudo": "Mewtwo Contra-Ataca (Filme 1)",
        "momento": "Salão de Batalha de New Island — A Travessia da Tempestade",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 2 (Oitavas & Quartas)",
        "faixa_nivel": "48-52",
        "ancora_especie": "Pidgeot",
        "pokemons": [
            {"nome": "Pidgeot", "tipo1": "Normal", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 82},
            {"nome": "Venusaur", "tipo1": "Grass", "tipo2": "Poison", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 85},
            {"nome": "Scyther", "tipo1": "Bug", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 83},
            {"nome": "Hitmonlee", "tipo1": "Fighting", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 81}
        ],
        "outros_momentos_possiveis": ["Cais do Porto de Kanto"],
        "outros_treinadores_no_momento": ["Neesha", "Fergus", "Mewtwo"]
    },
    {
        "id": "movie_iron_masked_marauder",
        "treinador": "Máscara de Ferro (Filme 4)",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Vilão",
        "midia": "Anime Principal (Filmes)",
        "conteudo": "Celebi: A Voz da Floresta (Filme 4)",
        "momento": "Floresta de Johto — A Corrupção das Dark Balls",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "60-65",
        "ancora_especie": "Dark Tyranitar",
        "pokemons": [
            {"nome": "Dark Scizor", "tipo1": "Bug", "tipo2": "Steel", "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 88},
            {"nome": "Dark Sneasel", "tipo1": "Dark", "tipo2": "Ice", "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 86},
            {"nome": "Dark Tyranitar", "tipo1": "Rock", "tipo2": "Dark", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 93}
        ],
        "outros_momentos_possiveis": ["Base da Equipe Rocket de Elite"],
        "outros_treinadores_no_momento": ["Sammy (Jovem Carvalho)", "Ash Ketchum"]
    },
    {
        "id": "movie_sir_aaron_lucario",
        "treinador": "Sir Aaron (Guardião da Aura)",
        "tipo_treinador": "FANSERVICE",
        "categoria": "NPC Famoso",
        "midia": "Anime Principal (Filmes)",
        "conteudo": "Lucario e o Mistério de Mew (Filme 8)",
        "momento": "Árvore do Começo — O Legado Heroico da Aura",
        "tipo_momento": "EVENTO_FANSERVICE",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "70-75",
        "ancora_especie": "Lucario Antigo",
        "pokemons": [
            {"nome": "Pidgeot", "tipo1": "Normal", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 88},
            {"nome": "Lucario Antigo", "tipo1": "Fighting", "tipo2": "Steel", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 95}
        ],
        "outros_momentos_possiveis": ["Palácio Cameron"],
        "outros_treinadores_no_momento": ["Rainha Ilene", "Ash Ketchum"]
    },

    # =========================================================================
    # 13. SÉRIES ESPECIAIS (Origins, Generations, Evolutions, Twilight Wings)
    # =========================================================================
    {
        "id": "special_red_origins",
        "treinador": "Red (Origins)",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Protagonista",
        "midia": "Séries Especiais (Pokémon Origins)",
        "conteudo": "Minissérie Pokémon Origins",
        "momento": "Caverna de Cerulean — A Captura de Mewtwo",
        "tipo_momento": "POS_JOGO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "75-80",
        "ancora_especie": "Mega Charizard X (Origins)",
        "pokemons": [
            {"nome": "Jolteon", "tipo1": "Electric", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 89},
            {"nome": "Scyther", "tipo1": "Bug", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Centro", "overall": 88},
            {"nome": "Lapras", "tipo1": "Water", "tipo2": "Ice", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 91},
            {"nome": "Snorlax", "tipo1": "Normal", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 92},
            {"nome": "Dodrio", "tipo1": "Normal", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 87},
            {"nome": "Mega Charizard X (Origins)", "tipo1": "Fire", "tipo2": "Dragon", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 97}
        ],
        "outros_momentos_possiveis": ["Liga Índigo (Final vs Blue)"],
        "outros_treinadores_no_momento": ["Blue (Origins Rival)", "Professor Oak"]
    },
    {
        "id": "special_zinnia_evolutions",
        "treinador": "Zinnia (Evolutions)",
        "tipo_treinador": "FANSERVICE",
        "categoria": "NPC Famoso",
        "midia": "Séries Especiais (Pokémon Evolutions)",
        "conteudo": "Minissérie Pokémon Evolutions",
        "momento": "Pilar do Céu — O Ritual da Sucessão Draconídea",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "60-62",
        "ancora_especie": "Mega Salamence",
        "pokemons": [
            {"nome": "Goodra", "tipo1": "Dragon", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 89},
            {"nome": "Tyrantrum", "tipo1": "Rock", "tipo2": "Dragon", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 89},
            {"nome": "Altaria", "tipo1": "Dragon", "tipo2": "Flying", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 88},
            {"nome": "Noivern", "tipo1": "Flying", "tipo2": "Dragon", "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 89},
            {"nome": "Mega Salamence", "tipo1": "Dragon", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 96}
        ],
        "outros_momentos_possiveis": ["Caverna Granite Cave"],
        "outros_treinadores_no_momento": ["Brendan / May", "Steven Stone"]
    },

    # =========================================================================
    # 14. JOGOS SPIN-OFF (Colosseum, XD Gale of Darkness, Masters EX)
    # =========================================================================
    {
        "id": "spinoff_wes_colosseum",
        "treinador": "Wes (Snagem Renegade)",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Protagonista",
        "midia": "Spin-Off (Pokémon Colosseum - Orre)",
        "conteudo": "Região de Orre",
        "momento": "Realgam Tower — A Purificação dos Shadow Pokémon",
        "tipo_momento": "POS_JOGO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "60-65",
        "ancora_especie": "Espeon",
        "pokemons": [
            {"nome": "Espeon", "tipo1": "Psychic", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 91},
            {"nome": "Umbreon", "tipo1": "Dark", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 91},
            {"nome": "Tyranitar (Purificado)", "tipo1": "Rock", "tipo2": "Dark", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 93},
            {"nome": "Suicune (Purificado)", "tipo1": "Water", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 92},
            {"nome": "Raikou (Purificado)", "tipo1": "Electric", "tipo2": None, "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 92},
            {"nome": "Entei (Purificado)", "tipo1": "Fire", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 92}
        ],
        "outros_momentos_possiveis": ["Outskirt Stand", "Pyrite Colosseum"],
        "outros_treinadores_no_momento": ["Evice (Prefeito Vilão)", "Miror B."]
    },
    {
        "id": "spinoff_miror_b_colosseum",
        "treinador": "Miror B.",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Vilão",
        "midia": "Spin-Off (Pokémon Colosseum - Orre)",
        "conteudo": "Região de Orre",
        "momento": "Pyrite Colosseum — A Dança do Samba dos Ludicolo",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 2 (Oitavas & Quartas)",
        "faixa_nivel": "28-35",
        "ancora_especie": "Shadow Sudowoodo",
        "pokemons": [
            {"nome": "Ludicolo Alpha", "tipo1": "Water", "tipo2": "Grass", "funcao": "Suporte", "posicao_ideal": "Suporte", "overall": 80},
            {"nome": "Ludicolo Beta", "tipo1": "Water", "tipo2": "Grass", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 80},
            {"nome": "Ludicolo Gamma", "tipo1": "Water", "tipo2": "Grass", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 80},
            {"nome": "Shadow Sudowoodo", "tipo1": "Rock", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Centro", "overall": 84}
        ],
        "outros_momentos_possiveis": ["Miror Radar Encounters (XD)", "Revanche Realgam Tower"],
        "outros_treinadores_no_momento": ["Wes (Protagonista)", "Folly & Trudly"]
    },
    {
        "id": "spinoff_evice_colosseum",
        "treinador": "Evice (Prefeito Escondido)",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Vilão",
        "midia": "Spin-Off (Pokémon Colosseum - Orre)",
        "conteudo": "Região de Orre",
        "momento": "Domo da Realgam Tower — O Chefe Supremo da Cipher",
        "tipo_momento": "POS_JOGO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "60-62",
        "ancora_especie": "Slaking",
        "pokemons": [
            {"nome": "Slowbro", "tipo1": "Water", "tipo2": "Psychic", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 88},
            {"nome": "Scizor", "tipo1": "Bug", "tipo2": "Steel", "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 89},
            {"nome": "Machamp", "tipo1": "Fighting", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 89},
            {"nome": "Salamence", "tipo1": "Dragon", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 92},
            {"nome": "Shadow Tyranitar", "tipo1": "Rock", "tipo2": "Dark", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 94},
            {"nome": "Slaking", "tipo1": "Normal", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 93}
        ],
        "outros_momentos_possiveis": ["Phenac City"],
        "outros_treinadores_no_momento": ["Nascour (Vice-Líder)", "Wes"]
    },
    {
        "id": "spinoff_greevil_xd",
        "treinador": "Grand Master Greevil",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Vilão",
        "midia": "Spin-Off (Pokémon XD: Gale of Darkness - Orre)",
        "conteudo": "Região de Orre",
        "momento": "Citadark Isle — O Lorde do Shadow Lugia XD001",
        "tipo_momento": "POS_JOGO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "50-55",
        "ancora_especie": "Shadow Lugia (XD001)",
        "pokemons": [
            {"nome": "Shadow Articuno", "tipo1": "Ice", "tipo2": "Flying", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 91},
            {"nome": "Shadow Zapdos", "tipo1": "Electric", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 92},
            {"nome": "Shadow Moltres", "tipo1": "Fire", "tipo2": "Flying", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 91},
            {"nome": "Shadow Tauros", "tipo1": "Normal", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 89},
            {"nome": "Shadow Rhydon", "tipo1": "Ground", "tipo2": "Rock", "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 88},
            {"nome": "Shadow Lugia (XD001)", "tipo1": "Psychic", "tipo2": "Flying", "funcao": "Mega Defensivo", "posicao_ideal": "Centro", "overall": 98}
        ],
        "outros_momentos_possiveis": ["Cipher Lab"],
        "outros_treinadores_no_momento": ["Michael (Protagonista)", "Ardos & Eldes (Filhos)"]
    },
    {
        "id": "spinoff_lear_masters",
        "treinador": "Príncipe Lear",
        "tipo_treinador": "FANSERVICE",
        "categoria": "Antagonistas / Rivais",
        "midia": "Spin-Off (Pokémon Masters EX - Pasio)",
        "conteudo": "Ilha de Pasio",
        "momento": "Coliseu da PML — O Orgulho do Príncipe Herdeiro",
        "tipo_momento": "LIGA_TORNEIO",
        "tier_7a0": "Tier 3 (Semifinal & Final)",
        "faixa_nivel": "75-80",
        "ancora_especie": "Hoopa Confined",
        "pokemons": [
            {"nome": "Staraptor", "tipo1": "Normal", "tipo2": "Flying", "funcao": "Veloz", "posicao_ideal": "Ataque", "overall": 88},
            {"nome": "Krookodile", "tipo1": "Ground", "tipo2": "Dark", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 89},
            {"nome": "Hoopa Confined", "tipo1": "Psychic", "tipo2": "Ghost", "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 95}
        ],
        "outros_momentos_possiveis": ["Vila de Pasio", "Evento Equipe Break"],
        "outros_treinadores_no_momento": ["Rachel (Guarda-Costas)", "Sawyer (Conselheiro)"]
    },
    {
        "id": "spinoff_break_grunt_pasio",
        "treinador": "Membro Mascarado da Equipe Break",
        "tipo_treinador": "LOGICO",
        "categoria": "Membro de Equipe Vilã",
        "midia": "Spin-Off (Pokémon Masters EX - Pasio)",
        "conteudo": "Ilha de Pasio",
        "momento": "Ruas de Pasio — Roubo de Sync Stones",
        "tipo_momento": "REGIAO_AREA",
        "tier_7a0": "Tier 1 (Fase de Grupos)",
        "faixa_nivel": "30-40",
        "ancora_especie": "Houndoom",
        "pokemons": [
            {"nome": "Houndoom", "tipo1": "Dark", "tipo2": "Fire", "funcao": "Super Ofensivo", "posicao_ideal": "Ataque", "overall": 77},
            {"nome": "Granbull", "tipo1": "Fairy", "tipo2": None, "funcao": "Mega Defensivo", "posicao_ideal": "Defesa", "overall": 76},
            {"nome": "Machamp", "tipo1": "Fighting", "tipo2": None, "funcao": "Super Ofensivo", "posicao_ideal": "Centro", "overall": 78}
        ],
        "outros_momentos_possiveis": ["Floresta de Pasio", "Porto de Pasio"],
        "outros_treinadores_no_momento": ["Lear", "Red", "Blue"]
    }
]

def main():
    CATALOG_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Salvar JSON Completo Atualizado
    with open(CATALOG_DIR / 'Catalogo_Completo_Todas_Midias.json', 'w', encoding='utf-8') as f:
        json.dump(trainers, f, indent=2, ensure_ascii=False)
    print(f"[OK] Catalogo_Completo_Todas_Midias.json gerado com {len(trainers)} treinadores-momentos.")

    # 2. Salvar CSV da Planilha Mestra
    fieldnames = [
        "id", "treinador", "tipo_treinador", "categoria", "midia", "conteudo",
        "momento", "tipo_momento", "tier_7a0", "faixa_nivel", "ancora_especie",
        "qtd_pokemons", "time_resumo", "outros_momentos_possiveis", "outros_treinadores_no_momento"
    ]
    with open(CATALOG_DIR / 'Planilha_Mestra_Treinadores_Todas_Midias.csv', 'w', encoding='utf-8-sig', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames, delimiter=';')
        writer.writeheader()
        for t in trainers:
            pokemons_str = ", ".join([f"{p['nome']} ({p['funcao']}, {p['overall']})" for p in t['pokemons']])
            writer.writerow({
                "id": t['id'],
                "treinador": t['treinador'],
                "tipo_treinador": t['tipo_treinador'],
                "categoria": t['categoria'],
                "midia": t['midia'],
                "conteudo": t['conteudo'],
                "momento": t['momento'],
                "tipo_momento": t['tipo_momento'],
                "tier_7a0": t['tier_7a0'],
                "faixa_nivel": t['faixa_nivel'],
                "ancora_especie": t['ancora_especie'] or "Nenhuma (RNG Aberto)",
                "qtd_pokemons": len(t['pokemons']),
                "time_resumo": pokemons_str,
                "outros_momentos_possiveis": " | ".join(t['outros_momentos_possiveis']),
                "outros_treinadores_no_momento": " | ".join(t['outros_treinadores_no_momento'])
            })
    print(f"[OK] Planilha_Mestra_Treinadores_Todas_Midias.csv gerada com sucesso.")

    # 3. Gerar Documento Markdown Rico
    with open(CATALOG_DIR / 'Planilha_Mestra_Treinadores_Todas_Midias.md', 'w', encoding='utf-8') as f:
        f.write("# Planilha Mestra de Treinadores e Momentos — Pokémon 7a0\n\n")
        f.write("> **Documento Oficial de Curadoria de Dados e RNG.**\n")
        f.write("> Este catálogo é uma curadoria em expansão com representantes de Jogos Principais Gen 1-9, Anime, Filmes, Séries Especiais e Spin-Offs. A cobertura das chaves não implica completude canônica.\n\n")

        f.write("## 1. Fluxo Hierárquico de Mídias e Chaves Cobertas\n\n")
        f.write("O catálogo segue rigorosamente a estrutura:\n")
        f.write("`Mídia Principal` → `Conteúdo / Geração` → `Chaves de Treinador`:\n")
        f.write("1. **Protagonistas** (Red, Ethan, Brendan, Lucas, Hilbert, Calem, Elio, Victor, Rei, Florian, Ash, Wes, etc.)\n")
        f.write("2. **Antagonistas / Rivais** (Blue, Silver, Wally, Barry, N, Hugh, Gladion, Nemona, Kieran, Gary, Paul, Alain, etc.)\n")
        f.write("3. **Líderes de Ginásio / Mestres** (Brock, Misty, Whitney, Raihan, Larry, Korrina, etc.)\n")
        f.write("4. **Campeões & Elite 4** (Lance, Steven, Cynthia, Iris, Diantha, Kukui, Leon, Geeta, Drake de Laranja, etc.)\n")
        f.write("5. **Vilões (Líderes de Equipe Vilã)** (Giovanni, Archer, Maxie, Archie, Cyrus, Ghetsis, Lysandre, Guzma, Lusamine, Rose, Penny/Cassiopeia, Volo, Evice, Greevil, Mewtwo)\n")
        f.write("6. **Membros de Equipe Vilã (Grunts)** (Recrutas Rocket, Magma, Galáctica, Neo Plasma, Flare, Skull, Yell, Star, Break)\n")
        f.write("7. **NPCs Genéricos de Rota / Batalha** (Jovem Joey, Montanhês Anthony, Nadador Tony, Treinador Ás Naomi, Maníaco das Ruínas Karl)\n")
        f.write("8. **NPCs Famosos & Cérebro da Fronteira** (Prof. Carvalho, Red Mt. Silver, Noland Battle Factory, Palmer Torre, Benga, AZ, Tobias Mítico, Sir Aaron, Friede)\n\n")

        f.write("## 2. Regras de Design e Reroll no Jogo\n\n")
        f.write("- **Tamanho do Time**: Mínimo de 3 e Máximo de 6 Pokémon. Todos os treinadores de **Tier 3 (Fodões / Campeões)** possuem obrigatoriamente **6 Pokémon**.\n")
        f.write("- **Âncora de Espécie (`ancora_especie`)**: Espécie fixa que sempre ocupa 1 slot no time do treinador naquele momento.\n")
        f.write("- **Progressão no 7a0**:\n")
        f.write("  - **Rodadas 1 a 3 (Fase de Grupos)**: Apenas Tier 1 (NPCs de Rota, Grunts Vilões, Primeiros Líderes).\n")
        f.write("  - **Rodadas 4 e 5 (Oitavas e Quartas)**: Tier 2 (Rivais Fortes, Líderes Avançados, Admins Vilões).\n")
        f.write("  - **Rodadas 6 e 7 (Semifinal e Final)**: Tier 3 Estrito (Campeões, Chefões de Equipe Vilã e Treinadores Míticos).\n")
        f.write("- **Reroll Condicional**:\n")
        f.write("  - O botão `Outro Treinador` só fica habilitado se houver outro treinador cadastrado no mesmo Momento.\n")
        f.write("  - O botão `Outro Momento` só fica habilitado se aquele Treinador possuir outro Momento canônico cadastrado no banco.\n\n")

        f.write("## 3. Tabela Completa de Treinadores e Momentos\n\n")
        f.write("| ID | Treinador | Categoria | Mídia / Conteúdo | Momento | Tier 7a0 | Âncora | Qtd | Roster (Pokémon, Função, OVR) | Reroll Momentos | Reroll Treinadores |\n")
        f.write("|---|---|---|---|---|---|---|:---:|---|---|---|\n")

        for t in trainers:
            ancora = t['ancora_especie'] if t['ancora_especie'] else "*Nenhuma*"
            roster_str = "<br>".join([f"• **{p['nome']}** ({p['tipo1']}{'/' + p['tipo2'] if p['tipo2'] else ''} | {p['funcao']} | OVR {p['overall']})" for p in t['pokemons']])
            momentos_str = "<br>".join([f"• {m}" for m in t['outros_momentos_possiveis']])
            treinadores_str = "<br>".join([f"• {tr}" for tr in t['outros_treinadores_no_momento']])
            f.write(f"| `{t['id']}` | **{t['treinador']}**<br>({t['tipo_treinador']}) | {t['categoria']} | {t['midia']}<br>*{t['conteudo']}* | **{t['momento']}**<br>`{t['tipo_momento']}` | **{t['tier_7a0']}** | {ancora} | {len(t['pokemons'])} | {roster_str} | {momentos_str} | {treinadores_str} |\n")

    print(f"[OK] Planilha_Mestra_Treinadores_Todas_Midias.md gerada com sucesso.")

if __name__ == '__main__':
    main()
