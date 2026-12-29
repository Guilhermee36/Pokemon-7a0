-- Gerado por tools/database/generate_curation_migration.mjs. Não editar manualmente.
-- Lote 1 da curadoria: 10 momentos de Ash Ketchum, 55 Pokémon.
-- Pode ser executada mais de uma vez. Não apaga nenhum registro.
-- Fora do lote, só muda status e notas das versões substituídas: ash-kanto, ash-journeys.

begin;

insert into public.trainer_candidates
  (game_id, media, content, moment, name, title, generation, is_trainer_apex, status, notes)
values
  ('ash_anime_kanto_indigo', 'Anime', 'The Beginning', 'Kanto e Liga Índigo', 'Ash Ketchum', 'Campanha da Conferência Índigo', 1, false, 'approved', 'Capacidade de batalha no fim de Kanto. A desobediência de Charizard fica nas notas e não reduz seu potencial bruto. Fonte: https://bulbapedia.bulbagarden.net/wiki/Indigo_Plateau_Conference'),
  ('ash_anime_orange_drake', 'Anime', 'The Beginning', 'Ilhas Laranja', 'Ash Ketchum', 'Final contra Drake em Pummelo', 1, false, 'approved', 'Time exato da batalha de seis Pokémon contra Drake. A batalha termina em EP112. Fonte: https://bulbapedia.bulbagarden.net/wiki/EP111'),
  ('ash_anime_johto_gary', 'Anime', 'Gold and Silver', 'Johto e Conferência Prata', 'Ash Ketchum', 'Oitavas contra Gary Oak', 2, false, 'approved', 'Time exato usado no confronto completo contra Gary. Fonte: https://bulbapedia.bulbagarden.net/wiki/Silver_Conference'),
  ('ash_anime_hoenn_tyson', 'Anime', 'Ruby and Sapphire', 'Hoenn e Grande Festival', 'Ash Ketchum', 'Quartas de final contra Tyson', 3, false, 'approved', 'Time regional completo usado na eliminação contra Tyson. Fonte: https://bulbapedia.bulbagarden.net/wiki/Ever_Grande_Conference'),
  ('ash_anime_frontier_brandon', 'Anime', 'Ruby and Sapphire', 'Battle Frontier de Kanto', 'Ash Ketchum', 'Terceiro confronto contra Brandon', 3, false, 'approved', 'Batalha canônica 4 contra 4. Não completar artificialmente para seis. Fonte: https://bulbapedia.bulbagarden.net/wiki/AG190'),
  ('ash_anime_sinnoh_paul', 'Anime', 'Diamond and Pearl', 'Sinnoh, Grande Festival e Liga', 'Ash Ketchum', 'Quartas de final contra Paul', 4, false, 'approved', 'Time exato do confronto completo que encerra a rivalidade com Paul. A batalha continua em DP187 e termina em DP188. Fonte: https://bulbapedia.bulbagarden.net/wiki/DP186'),
  ('ash_anime_unova_cameron', 'Anime', 'Black & White', 'Unova e Liga Vertress', 'Ash Ketchum', 'Quartas de final contra Cameron', 5, false, 'approved', 'Time exato de seis Pokémon; Cameron entrou com apenas cinco. A batalha termina em BW108. Fonte: https://bulbapedia.bulbagarden.net/wiki/BW107'),
  ('ash_anime_kalos_alain', 'Anime', 'XY', 'Kalos e Liga Lumiose', 'Ash Ketchum', 'Final contra Alain', 6, false, 'approved', 'Ash-Greninja é tratado como forma do Greninja, não como espécie separada. A batalha termina em XY131. Fonte: https://bulbapedia.bulbagarden.net/wiki/XY130'),
  ('ash_anime_alola_gladion', 'Anime', 'Sun & Moon', 'Liga Manalo', 'Ash Ketchum', 'Final contra Gladion', 7, false, 'approved', 'Final canônica 3 contra 3. Lycanroc Forma Crepúsculo decide o título. Fonte: https://bulbapedia.bulbagarden.net/wiki/Manalo_Conference'),
  ('ash_anime_journeys_leon', 'Anime', 'Journeys', 'World Coronation Series', 'Ash Ketchum', 'Final mundial contra Leon', 8, true, 'approved', 'Time completo do título mundial. Formas especiais ficam no campo Forma. Fonte: https://bulbapedia.bulbagarden.net/wiki/Masters_Eight_Tournament')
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
  ('ash_anime_kanto_indigo', 1, 25, 'Pikachu', 'Pikachu', null, 'canonical', 84, 82, 70, 91, array['electric']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/25.gif', 'ash', false, null, null::jsonb),
  ('ash_anime_kanto_indigo', 2, 1, 'Bulbasaur', 'Bulbasaur', null, 'canonical', 80, 76, 80, 72, array['grass', 'poison']::text[], array['Suporte', 'Defensivo']::text[], 'Suporte', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/1.gif', 'ash', false, null, '{"id":"leech_seed","name":"Semente Sanguessuga","description":"+3% de Probabilidade para toda a equipe em todos os duelos e amortece fadiga no modo contínuo.","effectType":"team_rating","value":3}'::jsonb),
  ('ash_anime_kanto_indigo', 3, 7, 'Squirtle', 'Squirtle', null, 'canonical', 79, 74, 82, 72, array['water']::text[], array['Defensivo', 'Suporte']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/7.gif', 'ash', false, null, '{"id":"rain_dish","name":"Escudo Aquático","description":"Anula até 5% das penalidades de desvantagem de tipos que a sua equipe sofrer.","effectType":"type_shield","value":5}'::jsonb),
  ('ash_anime_kanto_indigo', 4, 6, 'Charizard', 'Charizard', null, 'canonical', 89, 92, 84, 86, array['fire', 'flying']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/6.gif', 'ash', true, 'Potencial alto, mas baixa confiabilidade em Kanto por desobediência.', null::jsonb),
  ('ash_anime_kanto_indigo', 5, 99, 'Kingler', 'Kingler', null, 'canonical', 82, 86, 78, 70, array['water']::text[], array['Ofensivo', 'Defensivo']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/99.gif', 'ash', false, null, null::jsonb),
  ('ash_anime_kanto_indigo', 6, 89, 'Muk', 'Muk', null, 'canonical', 78, 76, 88, 52, array['poison']::text[], array['Defensivo', 'Suporte']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/89.gif', 'ash', false, null, null::jsonb),
  ('ash_anime_orange_drake', 1, 25, 'Pikachu', 'Pikachu', null, 'canonical', 86, 86, 73, 93, array['electric']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/25.gif', 'ash', true, 'Vence Ditto e o duelo decisivo contra Dragonite.', null::jsonb),
  ('ash_anime_orange_drake', 2, 1, 'Bulbasaur', 'Bulbasaur', null, 'canonical', 77, 77, 81, 72, array['grass', 'poison']::text[], array['Suporte', 'Defensivo']::text[], 'Suporte', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/1.gif', 'ash', false, 'Perde para Electabuzz.', '{"id":"leech_seed","name":"Semente Sanguessuga","description":"+3% de Probabilidade para toda a equipe em todos os duelos e amortece fadiga no modo contínuo.","effectType":"team_rating","value":3}'::jsonb),
  ('ash_anime_orange_drake', 3, 7, 'Squirtle', 'Squirtle', null, 'canonical', 80, 77, 84, 74, array['water']::text[], array['Defensivo', 'Suporte']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/7.gif', 'ash', false, 'Vence Onix.', '{"id":"rain_dish","name":"Escudo Aquático","description":"Anula até 5% das penalidades de desvantagem de tipos que a sua equipe sofrer.","effectType":"type_shield","value":5}'::jsonb),
  ('ash_anime_orange_drake', 4, 6, 'Charizard', 'Charizard', null, 'canonical', 91, 94, 85, 89, array['fire', 'flying']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/6.gif', 'ash', false, 'Vence Electabuzz. Já obedece a Ash.', null::jsonb),
  ('ash_anime_orange_drake', 5, 128, 'Tauros', 'Tauros', null, 'canonical', 83, 86, 80, 79, array['normal']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/128.gif', 'ash', false, 'Vence Venusaur.', null::jsonb),
  ('ash_anime_orange_drake', 6, 131, 'Lapras', 'Lapras', null, 'canonical', 80, 80, 87, 68, array['water', 'ice']::text[], array['Suporte', 'Defensivo']::text[], 'Suporte', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/131.gif', 'ash', false, 'Nocaute duplo com Gengar.', '{"id":"mist_barrier","name":"Névoa Protetora","description":"Aumenta a probabilidade de vitória de aliados mais lentos em +4%.","effectType":"speed_boost","value":4}'::jsonb),
  ('ash_anime_johto_gary', 1, 128, 'Tauros', 'Tauros', null, 'canonical', 84, 88, 81, 80, array['normal']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/128.gif', 'ash', false, 'Perde para Nidoqueen.', null::jsonb),
  ('ash_anime_johto_gary', 2, 214, 'Heracross', 'Heracross', null, 'canonical', 86, 89, 83, 82, array['bug', 'fighting']::text[], array['Ofensivo', 'Defensivo']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/214.gif', 'ash', false, 'Vence Magmar.', null::jsonb),
  ('ash_anime_johto_gary', 3, 153, 'Bayleef', 'Bayleef', null, 'canonical', 79, 79, 85, 72, array['grass']::text[], array['Suporte', 'Defensivo']::text[], 'Suporte', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/153.gif', 'ash', false, 'Perde para Blastoise.', null::jsonb),
  ('ash_anime_johto_gary', 4, 143, 'Snorlax', 'Snorlax', null, 'canonical', 87, 92, 98, 54, array['normal']::text[], array['Defensivo', 'Ofensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/143.gif', 'ash', false, 'Vence Arcanine e Nidoqueen.', null::jsonb),
  ('ash_anime_johto_gary', 5, 89, 'Muk', 'Muk', null, 'canonical', 77, 80, 91, 52, array['poison']::text[], array['Defensivo', 'Suporte']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/89.gif', 'ash', false, 'Perde para Scizor.', null::jsonb),
  ('ash_anime_johto_gary', 6, 6, 'Charizard', 'Charizard', null, 'canonical', 96, 96, 88, 91, array['fire', 'flying']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/6.gif', 'ash', true, 'Ás do confronto. Vence Scizor, Golem e o duelo decisivo contra Blastoise.', null::jsonb),
  ('ash_anime_hoenn_tyson', 1, 25, 'Pikachu', 'Pikachu', null, 'canonical', 87, 90, 76, 94, array['electric']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/25.gif', 'ash', true, 'Vence Metagross e perde o duelo final para Meowth.', null::jsonb),
  ('ash_anime_hoenn_tyson', 2, 253, 'Grovyle', 'Grovyle', null, 'canonical', 83, 87, 74, 91, array['grass']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/253.gif', 'ash', false, 'Perde para Metagross.', null::jsonb),
  ('ash_anime_hoenn_tyson', 3, 277, 'Swellow', 'Swellow', null, 'canonical', 88, 88, 76, 95, array['normal', 'flying']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/277.gif', 'ash', false, 'Vence Hariyama e Donphan.', null::jsonb),
  ('ash_anime_hoenn_tyson', 4, 341, 'Corphish', 'Corphish', null, 'canonical', 81, 84, 81, 76, array['water']::text[], array['Ofensivo', 'Defensivo']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/341.gif', 'ash', false, 'Perde para Hariyama.', null::jsonb),
  ('ash_anime_hoenn_tyson', 5, 324, 'Torkoal', 'Torkoal', null, 'canonical', 79, 83, 88, 55, array['fire']::text[], array['Defensivo', 'Suporte']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/324.gif', 'ash', false, 'Vence Shiftry.', null::jsonb),
  ('ash_anime_hoenn_tyson', 6, 362, 'Glalie', 'Glalie', null, 'canonical', 85, 88, 84, 78, array['ice']::text[], array['Ofensivo', 'Defensivo']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/362.gif', 'ash', false, 'Nocaute duplo com Sceptile.', null::jsonb),
  ('ash_anime_frontier_brandon', 1, 25, 'Pikachu', 'Pikachu', null, 'canonical', 92, 94, 80, 96, array['electric']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/25.gif', 'ash', true, 'Vence o duelo decisivo contra Regice e garante o Símbolo da Bravura.', null::jsonb),
  ('ash_anime_frontier_brandon', 2, 1, 'Bulbasaur', 'Bulbasaur', null, 'canonical', 84, 82, 86, 75, array['grass', 'poison']::text[], array['Suporte', 'Defensivo']::text[], 'Suporte', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/1.gif', 'ash', false, 'Vence Dusclops e tem nocaute duplo com Solrock.', '{"id":"leech_seed","name":"Semente Sanguessuga","description":"+3% de Probabilidade para toda a equipe em todos os duelos e amortece fadiga no modo contínuo.","effectType":"team_rating","value":3}'::jsonb),
  ('ash_anime_frontier_brandon', 3, 7, 'Squirtle', 'Squirtle', null, 'canonical', 83, 81, 88, 76, array['water']::text[], array['Defensivo', 'Suporte']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/7.gif', 'ash', false, 'Vence Ninjask.', '{"id":"rain_dish","name":"Escudo Aquático","description":"Anula até 5% das penalidades de desvantagem de tipos que a sua equipe sofrer.","effectType":"type_shield","value":5}'::jsonb),
  ('ash_anime_frontier_brandon', 4, 6, 'Charizard', 'Charizard', null, 'canonical', 93, 97, 90, 92, array['fire', 'flying']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/6.gif', 'ash', false, 'Perde para Dusclops. O rating alto reflete capacidade de batalha, não o resultado deste confronto.', null::jsonb),
  ('ash_anime_sinnoh_paul', 1, 25, 'Pikachu', 'Pikachu', null, 'canonical', 89, 92, 79, 96, array['electric']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/25.gif', 'ash', false, 'Vence Froslass.', null::jsonb),
  ('ash_anime_sinnoh_paul', 2, 392, 'Infernape', 'Infernape', null, 'canonical', 96, 97, 85, 94, array['fire', 'fighting']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/392.gif', 'ash', true, 'Ás narrativo. Vence Aggron, Ninjask e o duelo decisivo contra Electivire.', null::jsonb),
  ('ash_anime_sinnoh_paul', 3, 389, 'Torterra', 'Torterra', null, 'canonical', 82, 87, 92, 60, array['grass', 'ground']::text[], array['Defensivo', 'Ofensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/389.gif', 'ash', false, 'Perde para Drapion.', null::jsonb),
  ('ash_anime_sinnoh_paul', 4, 398, 'Staraptor', 'Staraptor', null, 'canonical', 86, 89, 77, 93, array['normal', 'flying']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/398.gif', 'ash', false, 'Perde para Drapion.', null::jsonb),
  ('ash_anime_sinnoh_paul', 5, 418, 'Buizel', 'Buizel', null, 'canonical', 85, 87, 79, 88, array['water']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/418.gif', 'ash', false, 'Vence Gastrodon.', null::jsonb),
  ('ash_anime_sinnoh_paul', 6, 472, 'Gliscor', 'Gliscor', null, 'canonical', 89, 90, 88, 86, array['ground', 'flying']::text[], array['Defensivo', 'Veloz']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/472.gif', 'ash', false, 'Vence Drapion.', null::jsonb),
  ('ash_anime_unova_cameron', 1, 25, 'Pikachu', 'Pikachu', null, 'canonical', 90, 92, 79, 96, array['electric']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/25.gif', 'ash', true, 'Vence Samurott e Swanna e perde o duelo final para Lucario.', null::jsonb),
  ('ash_anime_unova_cameron', 2, 521, 'Unfezant', 'Unfezant', null, 'canonical', 81, 83, 72, 92, array['normal', 'flying']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/521.gif', 'ash', false, 'Perde para Riolu.', null::jsonb),
  ('ash_anime_unova_cameron', 3, 501, 'Oshawott', 'Oshawott', null, 'canonical', 78, 78, 76, 80, array['water']::text[], array['Ofensivo', 'Suporte']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/501.gif', 'ash', false, 'Perde para Hydreigon.', null::jsonb),
  ('ash_anime_unova_cameron', 4, 499, 'Pignite', 'Pignite', null, 'canonical', 84, 88, 82, 73, array['fire', 'fighting']::text[], array['Ofensivo', 'Defensivo']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/499.gif', 'ash', false, 'Vence Hydreigon e Ferrothorn.', null::jsonb),
  ('ash_anime_unova_cameron', 5, 495, 'Snivy', 'Snivy', null, 'canonical', 80, 80, 77, 86, array['grass']::text[], array['Veloz', 'Suporte']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/495.gif', 'ash', false, 'Perde para Lucario.', null::jsonb),
  ('ash_anime_unova_cameron', 6, 525, 'Boldore', 'Boldore', null, 'canonical', 78, 85, 91, 50, array['rock']::text[], array['Defensivo', 'Ofensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/525.gif', 'ash', false, 'Perde para Hydreigon.', null::jsonb),
  ('ash_anime_kalos_alain', 1, 25, 'Pikachu', 'Pikachu', null, 'canonical', 94, 95, 83, 98, array['electric']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/25.gif', 'ash', false, 'Vence Tyranitar e Metagross.', null::jsonb),
  ('ash_anime_kalos_alain', 2, 658, 'Greninja', 'Greninja (Ash-Greninja)', 'Ash-Greninja', 'canonical', 95, 99, 86, 99, array['water', 'dark']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/10117.gif', 'ash', true, 'Vence Bisharp. Forma de sincronia usada no duelo final, perdido para Mega Charizard X.', null::jsonb),
  ('ash_anime_kalos_alain', 3, 663, 'Talonflame', 'Talonflame', null, 'canonical', 88, 90, 78, 96, array['fire', 'flying']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/663.gif', 'ash', false, 'Nocaute duplo com Unfezant.', null::jsonb),
  ('ash_anime_kalos_alain', 4, 701, 'Hawlucha', 'Hawlucha', null, 'canonical', 89, 92, 82, 91, array['fighting', 'flying']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/701.gif', 'ash', false, 'Vence Weavile.', null::jsonb),
  ('ash_anime_kalos_alain', 5, 706, 'Goodra', 'Goodra', null, 'canonical', 86, 88, 99, 66, array['dragon']::text[], array['Defensivo', 'Suporte']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/706.gif', 'ash', false, 'Perde para Bisharp.', null::jsonb),
  ('ash_anime_kalos_alain', 6, 715, 'Noivern', 'Noivern', null, 'canonical', 87, 90, 78, 94, array['flying', 'dragon']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/715.gif', 'ash', false, 'Perde para Weavile.', null::jsonb),
  ('ash_anime_alola_gladion', 1, 25, 'Pikachu', 'Pikachu', null, 'canonical', 95, 96, 86, 98, array['electric']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/25.gif', 'ash', false, 'Vence Silvally e tem nocaute duplo com Zoroark.', null::jsonb),
  ('ash_anime_alola_gladion', 2, 809, 'Melmetal', 'Melmetal', null, 'canonical', 91, 97, 99, 70, array['steel']::text[], array['Defensivo', 'Ofensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/809.gif', 'ash', false, 'Perde para Silvally.', null::jsonb),
  ('ash_anime_alola_gladion', 3, 745, 'Lycanroc', 'Lycanroc (Dusk)', 'Dusk', 'canonical', 96, 98, 89, 96, array['rock']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/10152.gif', 'ash', true, 'Vence o duelo decisivo contra o Lycanroc de Gladion e conquista o título.', null::jsonb),
  ('ash_anime_journeys_leon', 1, 25, 'Pikachu', 'Pikachu (Z-Move / G-Max)', 'Z-Move / G-Max', 'canonical', 99, 99, 91, 99, array['electric']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/25.gif', 'ash', true, 'Vence Cinderace e o duelo decisivo contra Charizard, conquistando o título mundial.', null::jsonb),
  ('ash_anime_journeys_leon', 2, 149, 'Dragonite', 'Dragonite', null, 'canonical', 93, 95, 92, 87, array['dragon', 'flying']::text[], array['Ofensivo', 'Defensivo']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/149.gif', 'ash', false, 'Vence Dragapult.', null::jsonb),
  ('ash_anime_journeys_leon', 3, 94, 'Gengar', 'Gengar (Gigantamax)', 'Gigantamax', 'canonical', 92, 96, 82, 97, array['ghost', 'poison']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/10202.gif', 'ash', false, 'Vence Inteleon.', null::jsonb),
  ('ash_anime_journeys_leon', 4, 448, 'Lucario', 'Lucario (Mega)', 'Mega', 'canonical', 96, 99, 88, 98, array['fighting', 'steel']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/10059.gif', 'ash', false, 'Vence Mr. Rime.', null::jsonb),
  ('ash_anime_journeys_leon', 5, 865, 'Sirfetch''d', 'Sirfetch''d', null, 'canonical', 89, 94, 93, 76, array['fighting']::text[], array['Ofensivo', 'Defensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/865.gif', 'ash', false, 'Perde para Rillaboom.', null::jsonb),
  ('ash_anime_journeys_leon', 6, 882, 'Dracovish', 'Dracovish', null, 'canonical', 91, 96, 91, 79, array['water', 'dragon']::text[], array['Ofensivo', 'Defensivo']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/882.gif', 'ash', false, 'Vence Rillaboom.', null::jsonb)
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

-- Versões antigas trocadas por este lote. Saem do jogo, mas o registro e o elenco continuam no banco.
update public.trainer_candidates as candidate
set status = 'rejected', notes = retired.notes
from (values
  ('ash-kanto', 'Aposentado: substituído por ash_anime_kanto_indigo e ash_anime_orange_drake.'),
  ('ash-journeys', 'Aposentado: substituído por ash_anime_journeys_leon.')
) as retired (game_id, notes)
where candidate.game_id = retired.game_id;

-- Conferência: desfaz tudo se algum elenco não ficar com o tamanho esperado.
do $$
declare
  mismatches text;
begin
  select string_agg(expected.game_id, ', ')
  into mismatches
  from (values
    ('ash_anime_kanto_indigo', 6),
    ('ash_anime_orange_drake', 6),
    ('ash_anime_johto_gary', 6),
    ('ash_anime_hoenn_tyson', 6),
    ('ash_anime_frontier_brandon', 4),
    ('ash_anime_sinnoh_paul', 6),
    ('ash_anime_unova_cameron', 6),
    ('ash_anime_kalos_alain', 6),
    ('ash_anime_alola_gladion', 3),
    ('ash_anime_journeys_leon', 6)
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
