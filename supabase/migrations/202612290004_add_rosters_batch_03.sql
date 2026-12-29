-- Gerado por tools/database/generate_curation_migration.mjs. Não editar manualmente.
-- Lote 3 da curadoria: 10 momentos, 4 do anime e 6 dos jogos, 55 Pokémon.
-- Pode ser executada mais de uma vez. Não apaga nenhum registro.
-- Não altera registros fora do lote.

begin;

insert into public.trainer_candidates
  (game_id, media, content, moment, name, title, generation, is_trainer_apex, status, notes)
values
  ('gary_anime_silver_ash', 'Anime', 'Gold and Silver', 'Johto e Conferência Prata', 'Gary Oak', 'Oitavas contra Ash', 2, false, 'approved', 'Outro lado da batalha completa do lote 1. Termina em EP270, com vitória de Ash. Fonte: https://bulbapedia.bulbagarden.net/wiki/EP269'),
  ('tyson_anime_hoenn_ash', 'Anime', 'Ruby and Sapphire', 'Hoenn e Grande Festival', 'Tyson', 'Quartas de final contra Ash', 3, false, 'approved', 'Outro lado da batalha completa do lote 1. Começa em AG130 e termina em AG131, com vitória de Tyson, que depois conquista o título. Fonte: https://bulbapedia.bulbagarden.net/wiki/AG131'),
  ('brandon_anime_frontier_ash', 'Anime', 'Ruby and Sapphire', 'Battle Frontier de Kanto', 'Brandon', 'Terceiro confronto contra Ash', 3, false, 'approved', 'Outro lado da batalha 4 contra 4 do lote 1. Começa em AG189, com vitória de Ash. Fonte: https://bulbapedia.bulbagarden.net/wiki/AG190'),
  ('cameron_anime_unova_ash', 'Anime', 'Black & White', 'Unova e Liga Vertress', 'Cameron', 'Quartas de final contra Ash', 5, false, 'approved', 'Outro lado da batalha do lote 1. Cameron entra com cinco Pokémon por engano e vence. Termina em BW108. Fonte: https://bulbapedia.bulbagarden.net/wiki/BW107'),
  ('guzma_game_sm_aether', 'Jogos principais', 'Sun/Moon', 'Alola — desafios das ilhas e Liga', 'Guzma', 'Batalha em Aether Paradise', 7, false, 'approved', 'Time de quatro Pokémon, nível 40 a 41. Sem registro de nocautes em batalha de jogo, então o bônus é 0. Time conferido também na Serebii. Fonte: https://bulbapedia.bulbagarden.net/wiki/Guzma'),
  ('wallace_game_emerald_champion', 'Jogos principais', 'Ruby/Sapphire/Emerald', 'Hoenn — jornada e Liga', 'Wallace', 'Batalha do campeão em Emerald', 3, false, 'approved', 'Time de Pokémon Emerald, nível 55 a 58. Sem registro de nocautes em batalha de jogo, então o bônus é 0. Time conferido também na Serebii. Fonte: https://bulbapedia.bulbagarden.net/wiki/Walkthrough:Pok%C3%A9mon_Emerald/Part_19'),
  ('iris_game_b2w2_champion', 'Jogos principais', 'Black 2/White 2', 'Unova — jornada, Liga e PWT', 'Iris', 'Primeira batalha da campeã, modo normal', 5, false, 'approved', 'Time do modo normal, nível 57 a 59. Sem registro de nocautes em batalha de jogo, então o bônus é 0. Time conferido também na Serebii. Fonte: https://bulbapedia.bulbagarden.net/wiki/Iris'),
  ('diantha_game_xy_champion', 'Jogos principais', 'X/Y', 'Kalos — jornada, Liga e pós-jogo', 'Diantha', 'Primeira batalha da campeã', 6, false, 'approved', 'Time de nível 64 a 68. Sem registro de nocautes em batalha de jogo, então o bônus é 0. Time conferido também na Serebii. Fonte: https://bulbapedia.bulbagarden.net/wiki/Diantha'),
  ('volo_game_pla_temple', 'Jogos principais', 'Legends: Arceus', 'Hisui — expedição e pós-jogo', 'Volo', 'Batalha no Templo de Sinnoh', 8, false, 'approved', 'Time de seis Pokémon, nível 68. A luta seguinte contra Giratina fica fora do recorte, para manter seis slots. Sem registro de nocautes em batalha de jogo, então o bônus é 0. Time conferido também na Serebii. Fonte: https://bulbapedia.bulbagarden.net/wiki/Volo'),
  ('kieran_game_sv_champion', 'Jogos principais', 'The Hidden Treasure of Area Zero', 'Kitakami e Blueberry Academy', 'Kieran', 'Batalha do campeão da Liga Blueberry', 9, false, 'approved', 'Time de nível 80 a 82, segundo a Serebii. A Bulbapedia mostra os mesmos seis em outra batalha, de nível 85 a 87. Sem registro de nocautes em batalha de jogo, então o bônus é 0. Fonte: https://www.serebii.net/scarletviolet/blueberryelitefour.shtml')
on conflict (media, content, moment, name) do update set
  game_id = excluded.game_id,
  title = excluded.title,
  generation = excluded.generation,
  is_trainer_apex = excluded.is_trainer_apex,
  status = excluded.status,
  notes = excluded.notes;

insert into public.trainer_pokemon
  (trainer_candidate_id, slot, pokedex_id, species, display_name, form, source_kind, rating, offense, defense, speed, types, roles, primary_role, sprite_url, trainer_key, is_apex, notes, passive)
select
  candidate.id, roster.slot, roster.pokedex_id, roster.species, roster.display_name, roster.form, roster.source_kind, roster.rating, roster.offense, roster.defense, roster.speed, roster.types, roster.roles, roster.primary_role, roster.sprite_url, roster.trainer_key, roster.is_apex, roster.notes, roster.passive
from (values
  ('gary_anime_silver_ash', 1, 31, 'Nidoqueen', 'Nidoqueen', null, 'canonical', 85, 86, 86, 78, array['poison', 'ground']::text[], array['Defensivo', 'Ofensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/31.gif', 'gary', false, 'Vence Tauros e perde para Snorlax em EP270.', null::jsonb),
  ('gary_anime_silver_ash', 2, 126, 'Magmar', 'Magmar', null, 'canonical', 84, 88, 76, 88, array['fire']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/126.gif', 'gary', false, 'Perde para Heracross.', null::jsonb),
  ('gary_anime_silver_ash', 3, 9, 'Blastoise', 'Blastoise', null, 'canonical', 89, 88, 92, 80, array['water']::text[], array['Defensivo', 'Ofensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/9.gif', 'gary', true, 'Primeiro Pokémon de Gary. Vence Heracross e Bayleef e perde o duelo decisivo para Charizard.', null::jsonb),
  ('gary_anime_silver_ash', 4, 59, 'Arcanine', 'Arcanine', null, 'canonical', 88, 90, 83, 90, array['fire']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/59.gif', 'gary', false, 'Perde para Snorlax.', null::jsonb),
  ('gary_anime_silver_ash', 5, 212, 'Scizor', 'Scizor', null, 'canonical', 89, 91, 87, 80, array['bug', 'steel']::text[], array['Ofensivo', 'Defensivo']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/212.gif', 'gary', false, 'Vence Snorlax e Muk e perde para Charizard.', null::jsonb),
  ('gary_anime_silver_ash', 6, 76, 'Golem', 'Golem', null, 'canonical', 82, 88, 92, 58, array['rock', 'ground']::text[], array['Defensivo', 'Ofensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/76.gif', 'gary', false, 'Perde para Charizard.', null::jsonb),
  ('tyson_anime_hoenn_ash', 1, 254, 'Sceptile', 'Sceptile', null, 'canonical', 89, 90, 81, 95, array['grass']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/254.gif', 'tyson', false, 'Nocaute duplo com Glalie.', null::jsonb),
  ('tyson_anime_hoenn_ash', 2, 275, 'Shiftry', 'Shiftry', null, 'canonical', 82, 86, 76, 84, array['grass', 'dark']::text[], array['Ofensivo', 'Suporte']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/275.gif', 'tyson', false, 'Perde para Torkoal.', null::jsonb),
  ('tyson_anime_hoenn_ash', 3, 297, 'Hariyama', 'Hariyama', null, 'canonical', 84, 88, 86, 66, array['fighting']::text[], array['Ofensivo', 'Defensivo']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/297.gif', 'tyson', false, 'Vence Torkoal e Corphish e perde para Swellow.', null::jsonb),
  ('tyson_anime_hoenn_ash', 4, 232, 'Donphan', 'Donphan', null, 'canonical', 83, 87, 90, 66, array['ground']::text[], array['Defensivo', 'Ofensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/232.gif', 'tyson', false, 'Perde para Swellow.', null::jsonb),
  ('tyson_anime_hoenn_ash', 5, 376, 'Metagross', 'Metagross', null, 'canonical', 91, 93, 94, 76, array['steel', 'psychic']::text[], array['Defensivo', 'Ofensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/376.gif', 'tyson', false, 'Vence Swellow e Grovyle e perde para Pikachu.', null::jsonb),
  ('tyson_anime_hoenn_ash', 6, 52, 'Meowth', 'Meowth', null, 'canonical', 85, 84, 76, 93, array['normal']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/52.gif', 'tyson', true, 'Vence o duelo decisivo contra Pikachu.', null::jsonb),
  ('brandon_anime_frontier_ash', 1, 356, 'Dusclops', 'Dusclops', null, 'canonical', 84, 85, 96, 62, array['ghost']::text[], array['Defensivo', 'Suporte']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/356.gif', 'brandon', false, 'Vence Charizard em AG189 e perde para Bulbasaur.', null::jsonb),
  ('brandon_anime_frontier_ash', 2, 291, 'Ninjask', 'Ninjask', null, 'canonical', 84, 84, 74, 98, array['bug', 'flying']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/291.gif', 'brandon', false, 'Perde para Squirtle.', null::jsonb),
  ('brandon_anime_frontier_ash', 3, 338, 'Solrock', 'Solrock', null, 'canonical', 85, 86, 84, 78, array['rock', 'psychic']::text[], array['Suporte', 'Ofensivo']::text[], 'Suporte', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/338.gif', 'brandon', false, 'Vence Squirtle e tem nocaute duplo com Bulbasaur.', null::jsonb),
  ('brandon_anime_frontier_ash', 4, 378, 'Regice', 'Regice', null, 'canonical', 90, 94, 98, 72, array['ice']::text[], array['Defensivo', 'Ofensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/378.gif', 'brandon', true, 'Ás pela importância no time, não por nocautes. Perde o duelo decisivo para Pikachu.', null::jsonb),
  ('cameron_anime_unova_ash', 1, 635, 'Hydreigon', 'Hydreigon', null, 'canonical', 92, 94, 86, 91, array['dark', 'dragon']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/635.gif', 'cameron', false, 'Vence Boldore e Oshawott e perde para Pignite.', null::jsonb),
  ('cameron_anime_unova_ash', 2, 598, 'Ferrothorn', 'Ferrothorn', null, 'canonical', 79, 82, 95, 50, array['grass', 'steel']::text[], array['Defensivo', 'Suporte']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/598.gif', 'cameron', false, 'Perde para Pignite.', null::jsonb),
  ('cameron_anime_unova_ash', 3, 503, 'Samurott', 'Samurott', null, 'canonical', 86, 90, 83, 80, array['water']::text[], array['Ofensivo', 'Defensivo']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/503.gif', 'cameron', false, 'Vence Pignite e perde para Pikachu.', null::jsonb),
  ('cameron_anime_unova_ash', 4, 581, 'Swanna', 'Swanna', null, 'canonical', 83, 84, 77, 90, array['water', 'flying']::text[], array['Veloz', 'Suporte']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/581.gif', 'cameron', false, 'Perde para Pikachu.', null::jsonb),
  ('cameron_anime_unova_ash', 5, 448, 'Lucario', 'Lucario', null, 'canonical', 90, 91, 79, 88, array['fighting', 'steel']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/448.gif', 'cameron', true, 'Entra como Riolu e evolui durante o duelo com Snivy. Vence Unfezant, Snivy e o duelo decisivo contra Pikachu.', null::jsonb),
  ('guzma_game_sm_aether', 1, 768, 'Golisopod', 'Golisopod', null, 'canonical', 86, 93, 95, 62, array['bug', 'water']::text[], array['Defensivo', 'Ofensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/768.gif', 'guzma', true, 'Pokémon de maior nível do time.', null::jsonb),
  ('guzma_game_sm_aether', 2, 168, 'Ariados', 'Ariados', null, 'canonical', 77, 82, 80, 66, array['bug', 'poison']::text[], array['Suporte', 'Ofensivo']::text[], 'Suporte', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/168.gif', 'guzma', false, null, null::jsonb),
  ('guzma_game_sm_aether', 3, 284, 'Masquerain', 'Masquerain', null, 'canonical', 82, 85, 78, 84, array['bug', 'flying']::text[], array['Suporte', 'Veloz']::text[], 'Suporte', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/284.gif', 'guzma', false, null, null::jsonb),
  ('guzma_game_sm_aether', 4, 127, 'Pinsir', 'Pinsir', null, 'canonical', 87, 91, 84, 84, array['bug']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/127.gif', 'guzma', false, null, null::jsonb),
  ('wallace_game_emerald_champion', 1, 321, 'Wailord', 'Wailord', null, 'canonical', 86, 93, 84, 76, array['water']::text[], array['Ofensivo', 'Defensivo']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/321.gif', 'wallace', false, null, null::jsonb),
  ('wallace_game_emerald_champion', 2, 73, 'Tentacruel', 'Tentacruel', null, 'canonical', 89, 86, 90, 92, array['water', 'poison']::text[], array['Veloz', 'Defensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/73.gif', 'wallace', false, null, null::jsonb),
  ('wallace_game_emerald_champion', 3, 272, 'Ludicolo', 'Ludicolo', null, 'canonical', 87, 88, 88, 84, array['water', 'grass']::text[], array['Suporte', 'Defensivo']::text[], 'Suporte', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/272.gif', 'wallace', false, null, null::jsonb),
  ('wallace_game_emerald_champion', 4, 340, 'Whiscash', 'Whiscash', null, 'canonical', 84, 86, 86, 78, array['water', 'ground']::text[], array['Defensivo', 'Ofensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/340.gif', 'wallace', false, null, null::jsonb),
  ('wallace_game_emerald_champion', 5, 130, 'Gyarados', 'Gyarados', null, 'canonical', 92, 95, 89, 90, array['water', 'flying']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/130.gif', 'wallace', false, null, null::jsonb),
  ('wallace_game_emerald_champion', 6, 350, 'Milotic', 'Milotic', null, 'canonical', 93, 93, 96, 90, array['water']::text[], array['Defensivo', 'Suporte']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/350.gif', 'wallace', true, 'Pokémon de maior nível do time.', null::jsonb),
  ('iris_game_b2w2_champion', 1, 635, 'Hydreigon', 'Hydreigon', null, 'canonical', 94, 97, 90, 94, array['dark', 'dragon']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/635.gif', 'iris', false, null, null::jsonb),
  ('iris_game_b2w2_champion', 2, 621, 'Druddigon', 'Druddigon', null, 'canonical', 88, 93, 90, 76, array['dragon']::text[], array['Ofensivo', 'Defensivo']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/621.gif', 'iris', false, null, null::jsonb),
  ('iris_game_b2w2_champion', 3, 567, 'Archeops', 'Archeops', null, 'canonical', 90, 97, 80, 94, array['rock', 'flying']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/567.gif', 'iris', false, null, null::jsonb),
  ('iris_game_b2w2_champion', 4, 306, 'Aggron', 'Aggron', null, 'canonical', 89, 92, 97, 72, array['steel', 'rock']::text[], array['Defensivo', 'Ofensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/306.gif', 'iris', false, null, null::jsonb),
  ('iris_game_b2w2_champion', 5, 131, 'Lapras', 'Lapras', null, 'canonical', 89, 90, 92, 82, array['water', 'ice']::text[], array['Suporte', 'Defensivo']::text[], 'Suporte', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/131.gif', 'iris', false, null, null::jsonb),
  ('iris_game_b2w2_champion', 6, 612, 'Haxorus', 'Haxorus', null, 'canonical', 95, 99, 90, 95, array['dragon']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/612.gif', 'iris', true, 'Pokémon de maior nível do time.', null::jsonb),
  ('diantha_game_xy_champion', 1, 701, 'Hawlucha', 'Hawlucha', null, 'canonical', 90, 92, 83, 96, array['fighting', 'flying']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/701.gif', 'diantha', false, null, null::jsonb),
  ('diantha_game_xy_champion', 2, 697, 'Tyrantrum', 'Tyrantrum', null, 'canonical', 91, 96, 92, 82, array['rock', 'dragon']::text[], array['Ofensivo', 'Defensivo']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/697.gif', 'diantha', false, null, null::jsonb),
  ('diantha_game_xy_champion', 3, 699, 'Aurorus', 'Aurorus', null, 'canonical', 88, 90, 90, 82, array['rock', 'ice']::text[], array['Suporte', 'Defensivo']::text[], 'Suporte', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/699.gif', 'diantha', false, null, null::jsonb),
  ('diantha_game_xy_champion', 4, 711, 'Gourgeist', 'Gourgeist', null, 'canonical', 90, 88, 94, 88, array['ghost', 'grass']::text[], array['Defensivo', 'Suporte']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/711.gif', 'diantha', false, 'Tamanho médio.', null::jsonb),
  ('diantha_game_xy_champion', 5, 706, 'Goodra', 'Goodra', null, 'canonical', 92, 94, 96, 84, array['dragon']::text[], array['Defensivo', 'Ofensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/706.gif', 'diantha', false, null, null::jsonb),
  ('diantha_game_xy_champion', 6, 282, 'Gardevoir', 'Gardevoir (Mega)', 'Mega', 'canonical', 96, 99, 93, 95, array['psychic', 'fairy']::text[], array['Ofensivo', 'Suporte']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/10051.gif', 'diantha', true, 'Pokémon de maior nível do time. Megaevolui na primeira oportunidade.', null::jsonb),
  ('volo_game_pla_temple', 1, 442, 'Spiritomb', 'Spiritomb', null, 'canonical', 88, 92, 95, 72, array['ghost', 'dark']::text[], array['Defensivo', 'Suporte']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/442.gif', 'volo', false, null, null::jsonb),
  ('volo_game_pla_temple', 2, 407, 'Roserade', 'Roserade', null, 'canonical', 91, 95, 87, 91, array['grass', 'poison']::text[], array['Ofensivo', 'Suporte']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/407.gif', 'volo', false, null, null::jsonb),
  ('volo_game_pla_temple', 3, 468, 'Togekiss', 'Togekiss', null, 'canonical', 93, 94, 95, 88, array['fairy', 'flying']::text[], array['Suporte', 'Defensivo']::text[], 'Suporte', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/468.gif', 'volo', false, null, null::jsonb),
  ('volo_game_pla_temple', 4, 59, 'Arcanine', 'Arcanine (Hisui)', 'Hisui', 'canonical', 92, 95, 88, 92, array['fire', 'rock']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/10230.gif', 'volo', false, 'Forma de Hisui.', null::jsonb),
  ('volo_game_pla_temple', 5, 448, 'Lucario', 'Lucario', null, 'canonical', 91, 96, 84, 92, array['fighting', 'steel']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/448.gif', 'volo', false, null, null::jsonb),
  ('volo_game_pla_temple', 6, 445, 'Garchomp', 'Garchomp', null, 'canonical', 95, 98, 92, 96, array['dragon', 'ground']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/445.gif', 'volo', true, 'Ás do time: Volo guarda o Full Restore de preferência para ele.', null::jsonb),
  ('kieran_game_sv_champion', 1, 186, 'Politoed', 'Politoed', null, 'canonical', 88, 90, 90, 82, array['water']::text[], array['Suporte', 'Defensivo']::text[], 'Suporte', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/186.gif', 'kieran', false, null, null::jsonb),
  ('kieran_game_sv_champion', 2, 149, 'Dragonite', 'Dragonite', null, 'canonical', 94, 97, 93, 90, array['dragon', 'flying']::text[], array['Ofensivo', 'Defensivo']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/149.gif', 'kieran', false, null, null::jsonb),
  ('kieran_game_sv_champion', 3, 861, 'Grimmsnarl', 'Grimmsnarl', null, 'canonical', 89, 93, 87, 84, array['dark', 'fairy']::text[], array['Suporte', 'Ofensivo']::text[], 'Suporte', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/861.gif', 'kieran', false, null, null::jsonb),
  ('kieran_game_sv_champion', 4, 474, 'Porygon-Z', 'Porygon-Z', null, 'canonical', 91, 97, 84, 93, array['normal']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/474.gif', 'kieran', false, null, null::jsonb),
  ('kieran_game_sv_champion', 5, 727, 'Incineroar', 'Incineroar', null, 'canonical', 91, 95, 92, 82, array['fire', 'dark']::text[], array['Ofensivo', 'Defensivo']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/727.gif', 'kieran', false, null, null::jsonb),
  ('kieran_game_sv_champion', 6, 1019, 'Hydrapple', 'Hydrapple', null, 'canonical', 92, 97, 96, 78, array['grass', 'dragon']::text[], array['Defensivo', 'Ofensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/1019.gif', 'kieran', true, 'Pokémon de maior nível do time. Terastaliza para Lutador no jogo; aqui mantém os tipos originais.', null::jsonb)
) as roster (game_id, slot, pokedex_id, species, display_name, form, source_kind, rating, offense, defense, speed, types, roles, primary_role, sprite_url, trainer_key, is_apex, notes, passive)
join public.trainer_candidates as candidate on candidate.game_id = roster.game_id
on conflict (trainer_candidate_id, slot) do update set
  pokedex_id = excluded.pokedex_id,
  species = excluded.species,
  display_name = excluded.display_name,
  form = excluded.form,
  source_kind = excluded.source_kind,
  rating = excluded.rating,
  offense = excluded.offense,
  defense = excluded.defense,
  speed = excluded.speed,
  types = excluded.types,
  roles = excluded.roles,
  primary_role = excluded.primary_role,
  sprite_url = excluded.sprite_url,
  trainer_key = excluded.trainer_key,
  is_apex = excluded.is_apex,
  notes = excluded.notes,
  passive = excluded.passive;

-- Conferência: desfaz tudo se algum elenco não ficar com o tamanho esperado.
do $$
declare
  mismatches text;
begin
  select string_agg(expected.game_id, ', ')
  into mismatches
  from (values
    ('gary_anime_silver_ash', 6),
    ('tyson_anime_hoenn_ash', 6),
    ('brandon_anime_frontier_ash', 4),
    ('cameron_anime_unova_ash', 5),
    ('guzma_game_sm_aether', 4),
    ('wallace_game_emerald_champion', 6),
    ('iris_game_b2w2_champion', 6),
    ('diantha_game_xy_champion', 6),
    ('volo_game_pla_temple', 6),
    ('kieran_game_sv_champion', 6)
  ) as expected (game_id, roster_size)
  where expected.roster_size <> (
    select count(*)
    from public.trainer_pokemon as pokemon
    join public.trainer_candidates as candidate on candidate.id = pokemon.trainer_candidate_id
    where candidate.game_id = expected.game_id
  );

  if mismatches is not null then
    raise exception 'Elencos com tamanho inesperado: %', mismatches;
  end if;
end;
$$;

commit;
