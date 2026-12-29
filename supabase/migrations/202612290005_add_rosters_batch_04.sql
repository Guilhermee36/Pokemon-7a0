-- Gerado por tools/database/generate_curation_migration.mjs. Não editar manualmente.
-- Lote 4 da curadoria: 10 momentos dos jogos, 45 Pokémon.
-- Pode ser executada mais de uma vez. Não apaga nenhum registro.
-- Não altera registros fora do lote.

begin;

insert into public.trainer_candidates
  (game_id, media, content, moment, name, title, generation, is_trainer_apex, status, notes)
values
  ('erika_game_rb_celadon', 'Jogos principais', 'Red/Blue/Yellow e FireRed/LeafGreen', 'Kanto — jornada e Liga', 'Erika', 'Insígnia Arco-Íris em Red e Blue', 1, false, 'approved', 'Time de Red e Blue, nível 24 a 29. Time conferido também nos dados do jogo (projeto pret). Sem registro de nocautes em batalha de jogo, então o bônus é 0. Fonte: https://bulbapedia.bulbagarden.net/wiki/Celadon_Gym'),
  ('surge_game_rb_vermilion', 'Jogos principais', 'Red/Blue/Yellow e FireRed/LeafGreen', 'Kanto — jornada e Liga', 'Lt. Surge', 'Insígnia do Trovão em Red e Blue', 1, false, 'approved', 'Time de Red e Blue, nível 18 a 24. Time conferido também nos dados do jogo (projeto pret). Sem registro de nocautes em batalha de jogo, então o bônus é 0. Fonte: https://bulbapedia.bulbagarden.net/wiki/Lt._Surge'),
  ('roxanne_game_emerald_rustboro', 'Jogos principais', 'Ruby/Sapphire/Emerald', 'Hoenn — jornada e Liga', 'Roxanne', 'Insígnia da Pedra em Emerald', 3, false, 'approved', 'Primeira batalha em Emerald, nível 12 a 15. Time conferido também nos dados do jogo (projeto pret). Sem registro de nocautes em batalha de jogo, então o bônus é 0. Fonte: https://bulbapedia.bulbagarden.net/wiki/Roxanne'),
  ('sabrina_game_rb_saffron', 'Jogos principais', 'Red/Blue/Yellow e FireRed/LeafGreen', 'Kanto — jornada e Liga', 'Sabrina', 'Insígnia do Pântano em Red e Blue', 1, false, 'approved', 'Time de Red e Blue, nível 37 a 43. Time conferido também nos dados do jogo (projeto pret). Sem registro de nocautes em batalha de jogo, então o bônus é 0. Fonte: https://bulbapedia.bulbagarden.net/wiki/Saffron_Gym'),
  ('wally_game_emerald_victory', 'Jogos principais', 'Ruby/Sapphire/Emerald', 'Hoenn — jornada e Liga', 'Wally', 'Primeira batalha na Victory Road em Emerald', 3, false, 'approved', 'Time de nível 41 a 45. Time conferido também nos dados do jogo (projeto pret). Sem registro de nocautes em batalha de jogo, então o bônus é 0. Fonte: https://www.serebii.net/pokearth/hoenn/3rd/victoryroad.shtml'),
  ('cyrus_game_platinum_distortion', 'Jogos principais', 'Diamond/Pearl/Platinum', 'Sinnoh — jornada e Liga', 'Cyrus', 'Batalha no Mundo da Distorção em Platinum', 4, false, 'approved', 'Time de cinco Pokémon, nível 45 a 48. Time conferido também na Serebii. Sem registro de nocautes em batalha de jogo, então o bônus é 0. Fonte: https://bulbapedia.bulbagarden.net/wiki/Cyrus'),
  ('raihan_game_swsh_hammerlocke', 'Jogos principais', 'Sword/Shield', 'Galar — desafio dos ginásios e Liga', 'Raihan', 'Batalha em dupla no Estádio de Hammerlocke', 8, false, 'approved', 'Time de quatro Pokémon, nível 46 a 48. No jogo é uma batalha em dupla. Time conferido também na Serebii. Sem registro de nocautes em batalha de jogo, então o bônus é 0. Fonte: https://bulbapedia.bulbagarden.net/wiki/Raihan'),
  ('geeta_game_sv_champion', 'Jogos principais', 'Scarlet/Violet', 'Paldea — três rotas e Area Zero', 'Geeta', 'Batalha final da avaliação de campeão', 9, false, 'approved', 'Time de nível 61 a 62. Time conferido também na Serebii. Sem registro de nocautes em batalha de jogo, então o bônus é 0. Fonte: https://bulbapedia.bulbagarden.net/wiki/Geeta'),
  ('n_game_black_castle', 'Jogos principais', 'Black/White', 'Unova — jornada e Liga', 'N', 'Batalha final no Castelo de N em Black', 5, false, 'approved', 'Versão Black, em que N usa Zekrom; em White ele usa Reshiram. Os outros cinco são iguais. Nível 50 a 52. Time conferido também na Serebii. Sem registro de nocautes em batalha de jogo, então o bônus é 0. Fonte: https://bulbapedia.bulbagarden.net/wiki/N'),
  ('alder_game_bw_champion', 'Jogos principais', 'Black/White', 'Unova — jornada e Liga', 'Alder', 'Batalha do campeão em Black e White', 5, false, 'approved', 'Time de nível 75 a 77. Time conferido também na Serebii. Sem registro de nocautes em batalha de jogo, então o bônus é 0. Fonte: https://bulbapedia.bulbagarden.net/wiki/Alder')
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
  ('erika_game_rb_celadon', 1, 71, 'Victreebel', 'Victreebel', null, 'canonical', 80, 84, 76, 78, array['grass', 'poison']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/71.gif', 'erika', false, 'Mesmo nível do Vileplume.', null::jsonb),
  ('erika_game_rb_celadon', 2, 114, 'Tangela', 'Tangela', null, 'canonical', 74, 70, 82, 68, array['grass']::text[], array['Defensivo', 'Suporte']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/114.gif', 'erika', false, null, null::jsonb),
  ('erika_game_rb_celadon', 3, 45, 'Vileplume', 'Vileplume', null, 'canonical', 78, 82, 82, 66, array['grass', 'poison']::text[], array['Suporte', 'Defensivo']::text[], 'Suporte', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/45.gif', 'erika', true, 'Ás por ser o último Pokémon da líder.', null::jsonb),
  ('surge_game_rb_vermilion', 1, 100, 'Voltorb', 'Voltorb', null, 'canonical', 72, 66, 66, 90, array['electric']::text[], array['Veloz', 'Suporte']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/100.gif', 'surge', false, null, null::jsonb),
  ('surge_game_rb_vermilion', 2, 25, 'Pikachu', 'Pikachu', null, 'canonical', 72, 72, 62, 86, array['electric']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/25.gif', 'surge', false, null, null::jsonb),
  ('surge_game_rb_vermilion', 3, 26, 'Raichu', 'Raichu', null, 'canonical', 83, 86, 74, 92, array['electric']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/26.gif', 'surge', true, 'Pokémon de maior nível do time.', null::jsonb),
  ('roxanne_game_emerald_rustboro', 1, 74, 'Geodude', 'Geodude', null, 'canonical', 64, 68, 76, 42, array['rock', 'ground']::text[], array['Defensivo', 'Ofensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/74.gif', 'roxanne', false, 'Primeiro dos dois Geodudes.', null::jsonb),
  ('roxanne_game_emerald_rustboro', 2, 74, 'Geodude', 'Geodude', null, 'canonical', 64, 68, 76, 42, array['rock', 'ground']::text[], array['Defensivo', 'Ofensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/74.gif', 'roxanne', false, 'Segundo dos dois Geodudes.', null::jsonb),
  ('roxanne_game_emerald_rustboro', 3, 299, 'Nosepass', 'Nosepass', null, 'canonical', 70, 68, 90, 46, array['rock']::text[], array['Defensivo', 'Suporte']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/299.gif', 'roxanne', true, 'Pokémon de maior nível do time.', null::jsonb),
  ('sabrina_game_rb_saffron', 1, 64, 'Kadabra', 'Kadabra', null, 'canonical', 80, 84, 70, 88, array['psychic']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/64.gif', 'sabrina', false, null, null::jsonb),
  ('sabrina_game_rb_saffron', 2, 122, 'Mr. Mime', 'Mr. Mime', null, 'canonical', 83, 80, 86, 82, array['psychic', 'fairy']::text[], array['Suporte', 'Defensivo']::text[], 'Suporte', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/122.gif', 'sabrina', false, 'Tipos conforme a classificação atual.', null::jsonb),
  ('sabrina_game_rb_saffron', 3, 49, 'Venomoth', 'Venomoth', null, 'canonical', 80, 80, 78, 84, array['bug', 'poison']::text[], array['Suporte', 'Veloz']::text[], 'Suporte', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/49.gif', 'sabrina', false, null, null::jsonb),
  ('sabrina_game_rb_saffron', 4, 65, 'Alakazam', 'Alakazam', null, 'canonical', 89, 94, 78, 96, array['psychic']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/65.gif', 'sabrina', true, 'Pokémon de maior nível do time.', null::jsonb),
  ('wally_game_emerald_victory', 1, 334, 'Altaria', 'Altaria', null, 'canonical', 84, 82, 87, 82, array['dragon', 'flying']::text[], array['Defensivo', 'Suporte']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/334.gif', 'wally', false, null, null::jsonb),
  ('wally_game_emerald_victory', 2, 301, 'Delcatty', 'Delcatty', null, 'canonical', 79, 78, 78, 82, array['normal']::text[], array['Suporte', 'Veloz']::text[], 'Suporte', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/301.gif', 'wally', false, null, null::jsonb),
  ('wally_game_emerald_victory', 3, 315, 'Roselia', 'Roselia', null, 'canonical', 80, 84, 78, 78, array['grass', 'poison']::text[], array['Suporte', 'Ofensivo']::text[], 'Suporte', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/315.gif', 'wally', false, null, null::jsonb),
  ('wally_game_emerald_victory', 4, 82, 'Magneton', 'Magneton', null, 'canonical', 84, 88, 85, 76, array['electric', 'steel']::text[], array['Ofensivo', 'Defensivo']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/82.gif', 'wally', false, null, null::jsonb),
  ('wally_game_emerald_victory', 5, 282, 'Gardevoir', 'Gardevoir', null, 'canonical', 89, 92, 88, 86, array['psychic', 'fairy']::text[], array['Ofensivo', 'Suporte']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/282.gif', 'wally', true, 'Pokémon de maior nível do time. Tipos conforme a classificação atual.', null::jsonb),
  ('cyrus_game_platinum_distortion', 1, 229, 'Houndoom', 'Houndoom', null, 'canonical', 87, 91, 80, 90, array['dark', 'fire']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/229.gif', 'cyrus', false, null, null::jsonb),
  ('cyrus_game_platinum_distortion', 2, 430, 'Honchkrow', 'Honchkrow', null, 'canonical', 85, 92, 80, 80, array['dark', 'flying']::text[], array['Ofensivo', 'Suporte']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/430.gif', 'cyrus', false, null, null::jsonb),
  ('cyrus_game_platinum_distortion', 3, 169, 'Crobat', 'Crobat', null, 'canonical', 89, 88, 84, 98, array['poison', 'flying']::text[], array['Veloz', 'Suporte']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/169.gif', 'cyrus', false, null, null::jsonb),
  ('cyrus_game_platinum_distortion', 4, 130, 'Gyarados', 'Gyarados', null, 'canonical', 88, 92, 87, 84, array['water', 'flying']::text[], array['Ofensivo', 'Defensivo']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/130.gif', 'cyrus', false, null, null::jsonb),
  ('cyrus_game_platinum_distortion', 5, 461, 'Weavile', 'Weavile', null, 'canonical', 90, 94, 80, 97, array['dark', 'ice']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/461.gif', 'cyrus', true, 'Pokémon de maior nível do time.', null::jsonb),
  ('raihan_game_swsh_hammerlocke', 1, 526, 'Gigalith', 'Gigalith', null, 'canonical', 84, 91, 92, 62, array['rock']::text[], array['Defensivo', 'Ofensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/526.gif', 'raihan', false, null, null::jsonb),
  ('raihan_game_swsh_hammerlocke', 2, 330, 'Flygon', 'Flygon', null, 'canonical', 88, 90, 84, 90, array['ground', 'dragon']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/330.gif', 'raihan', false, null, null::jsonb),
  ('raihan_game_swsh_hammerlocke', 3, 844, 'Sandaconda', 'Sandaconda', null, 'canonical', 87, 89, 92, 78, array['ground']::text[], array['Defensivo', 'Suporte']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/844.gif', 'raihan', false, null, null::jsonb),
  ('raihan_game_swsh_hammerlocke', 4, 884, 'Duraludon', 'Duraludon (Gigantamax)', 'Gigantamax', 'canonical', 92, 96, 92, 86, array['steel', 'dragon']::text[], array['Ofensivo', 'Defensivo']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/10225.gif', 'raihan', true, 'Pokémon de maior nível do time. Usa a forma Gigantamax na primeira oportunidade.', null::jsonb),
  ('geeta_game_sv_champion', 1, 956, 'Espathra', 'Espathra', null, 'canonical', 89, 92, 80, 95, array['psychic']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/956.gif', 'geeta', false, null, null::jsonb),
  ('geeta_game_sv_champion', 2, 673, 'Gogoat', 'Gogoat', null, 'canonical', 88, 90, 92, 80, array['grass']::text[], array['Defensivo', 'Suporte']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/673.gif', 'geeta', false, null, null::jsonb),
  ('geeta_game_sv_champion', 3, 976, 'Veluza', 'Veluza', null, 'canonical', 87, 92, 84, 82, array['water', 'psychic']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/976.gif', 'geeta', false, null, null::jsonb),
  ('geeta_game_sv_champion', 4, 713, 'Avalugg', 'Avalugg', null, 'canonical', 86, 92, 97, 60, array['ice']::text[], array['Defensivo', 'Ofensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/713.gif', 'geeta', false, null, null::jsonb),
  ('geeta_game_sv_champion', 5, 983, 'Kingambit', 'Kingambit', null, 'canonical', 91, 97, 95, 74, array['dark', 'steel']::text[], array['Ofensivo', 'Defensivo']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/983.gif', 'geeta', false, null, null::jsonb),
  ('geeta_game_sv_champion', 6, 970, 'Glimmora', 'Glimmora', null, 'canonical', 93, 96, 92, 90, array['rock', 'poison']::text[], array['Ofensivo', 'Suporte']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/970.gif', 'geeta', true, 'Pokémon de maior nível do time.', null::jsonb),
  ('n_game_black_castle', 1, 644, 'Zekrom', 'Zekrom', null, 'canonical', 96, 99, 95, 92, array['dragon', 'electric']::text[], array['Ofensivo', 'Defensivo']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/644.gif', 'n', true, 'Pokémon de maior nível do time.', null::jsonb),
  ('n_game_black_castle', 2, 565, 'Carracosta', 'Carracosta', null, 'canonical', 88, 93, 95, 70, array['water', 'rock']::text[], array['Defensivo', 'Ofensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/565.gif', 'n', false, null, null::jsonb),
  ('n_game_black_castle', 3, 584, 'Vanilluxe', 'Vanilluxe', null, 'canonical', 90, 93, 90, 86, array['ice']::text[], array['Suporte', 'Ofensivo']::text[], 'Suporte', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/584.gif', 'n', false, null, null::jsonb),
  ('n_game_black_castle', 4, 567, 'Archeops', 'Archeops', null, 'canonical', 90, 96, 80, 95, array['rock', 'flying']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/567.gif', 'n', false, null, null::jsonb),
  ('n_game_black_castle', 5, 571, 'Zoroark', 'Zoroark', null, 'canonical', 91, 97, 80, 96, array['dark']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/571.gif', 'n', false, null, null::jsonb),
  ('n_game_black_castle', 6, 601, 'Klinklang', 'Klinklang', null, 'canonical', 91, 88, 94, 90, array['steel']::text[], array['Defensivo', 'Suporte']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/601.gif', 'n', false, null, null::jsonb),
  ('alder_game_bw_champion', 1, 617, 'Accelgor', 'Accelgor', null, 'canonical', 89, 90, 80, 99, array['bug']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/617.gif', 'alder', false, null, null::jsonb),
  ('alder_game_bw_champion', 2, 626, 'Bouffalant', 'Bouffalant', null, 'canonical', 91, 95, 94, 80, array['normal']::text[], array['Defensivo', 'Ofensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/626.gif', 'alder', false, null, null::jsonb),
  ('alder_game_bw_champion', 3, 621, 'Druddigon', 'Druddigon', null, 'canonical', 88, 94, 91, 76, array['dragon']::text[], array['Ofensivo', 'Defensivo']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/621.gif', 'alder', false, null, null::jsonb),
  ('alder_game_bw_champion', 4, 584, 'Vanilluxe', 'Vanilluxe', null, 'canonical', 91, 94, 90, 87, array['ice']::text[], array['Suporte', 'Ofensivo']::text[], 'Suporte', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/584.gif', 'alder', false, null, null::jsonb),
  ('alder_game_bw_champion', 5, 589, 'Escavalier', 'Escavalier', null, 'canonical', 89, 97, 96, 66, array['bug', 'steel']::text[], array['Defensivo', 'Ofensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/589.gif', 'alder', false, null, null::jsonb),
  ('alder_game_bw_champion', 6, 637, 'Volcarona', 'Volcarona', null, 'canonical', 96, 99, 93, 97, array['bug', 'fire']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/637.gif', 'alder', true, 'Pokémon de maior nível do time.', null::jsonb)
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
    ('erika_game_rb_celadon', 3),
    ('surge_game_rb_vermilion', 3),
    ('roxanne_game_emerald_rustboro', 3),
    ('sabrina_game_rb_saffron', 4),
    ('wally_game_emerald_victory', 5),
    ('cyrus_game_platinum_distortion', 5),
    ('raihan_game_swsh_hammerlocke', 4),
    ('geeta_game_sv_champion', 6),
    ('n_game_black_castle', 6),
    ('alder_game_bw_champion', 6)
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
