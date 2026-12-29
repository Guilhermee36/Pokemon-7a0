-- Gerado por tools/database/generate_curation_migration.mjs. Não editar manualmente.
-- Lote 2 da curadoria: 10 momentos de dez treinadores do anime, 39 Pokémon.
-- Pode ser executada mais de uma vez. Não apaga nenhum registro.
-- Não altera registros fora do lote.

begin;

insert into public.trainer_candidates
  (game_id, media, content, moment, name, title, generation, is_trainer_apex, status, notes)
values
  ('ritchie_anime_indigo_ash', 'Anime', 'The Beginning', 'Kanto e Liga Índigo', 'Ritchie', 'Quinta rodada contra Ash', 1, false, 'approved', 'Cada um usa três Pokémon e Ritchie vence. O último duelo termina com a eliminação do Charizard de Ash, que se recusa a lutar. Fonte: https://bulbapedia.bulbagarden.net/wiki/EP079'),
  ('bugsy_anime_azalea_ash', 'Anime', 'Gold and Silver', 'Johto e Conferência Prata', 'Bugsy', 'Insígnia da Colmeia contra Ash', 2, false, 'approved', 'Batalha de ginásio 3 contra 3, vencida por Ash. Fonte: https://bulbapedia.bulbagarden.net/wiki/EP144'),
  ('whitney_anime_goldenrod_ash', 'Anime', 'Gold and Silver', 'Johto e Conferência Prata', 'Whitney', 'Primeiro desafio de Ash pela Insígnia Simples', 2, false, 'approved', 'Batalha 3 contra 3 vencida por Whitney. A revanche do episódio EP159 fica fora do recorte. Fonte: https://bulbapedia.bulbagarden.net/wiki/EP158'),
  ('norman_anime_petalburg_ash', 'Anime', 'Ruby and Sapphire', 'Hoenn e Grande Festival', 'Norman', 'Insígnia do Equilíbrio contra Ash', 3, false, 'approved', 'Batalha de ginásio 3 contra 3, vencida por Ash. Fonte: https://bulbapedia.bulbagarden.net/wiki/AG070'),
  ('gardenia_anime_eterna_ash', 'Anime', 'Diamond and Pearl', 'Sinnoh, Grande Festival e Liga', 'Gardenia', 'Insígnia da Floresta contra Ash', 4, false, 'approved', 'Batalha de ginásio 3 contra 3, vencida por Ash. Fonte: https://bulbapedia.bulbagarden.net/wiki/DP037'),
  ('elesa_anime_nimbasa_ash', 'Anime', 'Black & White', 'Unova e Liga Vertress', 'Elesa', 'Insígnia do Raio contra Ash', 5, false, 'approved', 'Batalha de ginásio 3 contra 3, vencida por Ash. Fonte: https://bulbapedia.bulbagarden.net/wiki/BW050'),
  ('ramos_anime_coumarine_ash', 'Anime', 'XY', 'Kalos e Liga Lumiose', 'Ramos', 'Insígnia da Planta contra Ash', 6, false, 'approved', 'Batalha de ginásio 3 contra 3, vencida por Ash. Fonte: https://bulbapedia.bulbagarden.net/wiki/XY058'),
  ('drake_anime_orange_ash', 'Anime', 'The Beginning', 'Ilhas Laranja', 'Drake', 'Final da Liga Laranja contra Ash', 1, false, 'approved', 'Outro lado da batalha completa do lote 1. Começa em EP111 e termina em EP112, com vitória de Ash. Fonte: https://bulbapedia.bulbagarden.net/wiki/EP111'),
  ('paul_anime_sinnoh_ash', 'Anime', 'Diamond and Pearl', 'Sinnoh, Grande Festival e Liga', 'Paul', 'Quartas de final contra Ash', 4, false, 'approved', 'Outro lado da batalha completa do lote 1. Vai de DP186 a DP188, com vitória de Ash. Fonte: https://bulbapedia.bulbagarden.net/wiki/DP186'),
  ('alain_anime_kalos_ash', 'Anime', 'XY', 'Kalos e Liga Lumiose', 'Alain', 'Final contra Ash', 6, false, 'approved', 'Outro lado da batalha completa do lote 1. Termina em XY131, com título de Alain. Fonte: https://bulbapedia.bulbagarden.net/wiki/XY130')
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
  ('ritchie_anime_indigo_ash', 1, 12, 'Butterfree', 'Butterfree', null, 'canonical', 76, 74, 74, 76, array['bug', 'flying']::text[], array['Suporte', 'Veloz']::text[], 'Suporte', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/12.gif', 'ritchie', false, 'Apelido Happy. Vence Squirtle, declarado sem condições de lutar enquanto dormia por Sleep Powder; conta como nocaute. Perde para Pikachu.', null::jsonb),
  ('ritchie_anime_indigo_ash', 2, 4, 'Charmander', 'Charmander', null, 'canonical', 79, 80, 74, 79, array['fire']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/4.gif', 'ritchie', false, 'Apelido Zippo. Vence Pikachu. Ritchie o retira contra Charizard, sem nocaute, e ele não volta.', null::jsonb),
  ('ritchie_anime_indigo_ash', 3, 25, 'Pikachu', 'Pikachu', null, 'canonical', 82, 83, 72, 90, array['electric']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/25.gif', 'ritchie', true, 'Apelido Sparky. Vence o duelo decisivo contra Charizard, eliminado por desobediência. Conta só o ponto do duelo decisivo, porque não houve nocaute.', null::jsonb),
  ('bugsy_anime_azalea_ash', 1, 167, 'Spinarak', 'Spinarak', null, 'canonical', 65, 66, 68, 58, array['bug', 'poison']::text[], array['Suporte', 'Defensivo']::text[], 'Suporte', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/167.gif', 'bugsy', false, 'Prende Cyndaquil com String Shot e perde para Chikorita.', null::jsonb),
  ('bugsy_anime_azalea_ash', 2, 11, 'Metapod', 'Metapod', null, 'canonical', 64, 56, 84, 46, array['bug']::text[], array['Defensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/11.gif', 'bugsy', false, 'Vence Chikorita e perde para Pikachu.', null::jsonb),
  ('bugsy_anime_azalea_ash', 3, 123, 'Scyther', 'Scyther', null, 'canonical', 85, 86, 78, 90, array['bug', 'flying']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/123.gif', 'bugsy', true, 'Ás do ginásio. Vence Pikachu e perde para Cyndaquil.', null::jsonb),
  ('whitney_anime_goldenrod_ash', 1, 30, 'Nidorina', 'Nidorina', null, 'canonical', 72, 72, 74, 70, array['poison']::text[], array['Defensivo', 'Ofensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/30.gif', 'whitney', false, 'Perde para Cyndaquil.', null::jsonb),
  ('whitney_anime_goldenrod_ash', 2, 35, 'Clefairy', 'Clefairy', null, 'canonical', 69, 68, 74, 62, array['fairy']::text[], array['Suporte']::text[], 'Suporte', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/35.gif', 'whitney', false, 'Retirada por Whitney contra Cyndaquil, sem nocaute. Tipo fada conforme a classificação atual da espécie.', null::jsonb),
  ('whitney_anime_goldenrod_ash', 3, 241, 'Miltank', 'Miltank', null, 'canonical', 91, 84, 90, 88, array['normal']::text[], array['Defensivo', 'Veloz']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/241.gif', 'whitney', true, 'Vence Cyndaquil, Totodile e o duelo decisivo contra Pikachu.', null::jsonb),
  ('norman_anime_petalburg_ash', 1, 287, 'Slakoth', 'Slakoth', null, 'canonical', 69, 74, 76, 52, array['normal']::text[], array['Defensivo', 'Suporte']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/287.gif', 'norman', false, 'Afasta Pikachu sem nocautear e perde para Torkoal.', null::jsonb),
  ('norman_anime_petalburg_ash', 2, 288, 'Vigoroth', 'Vigoroth', null, 'canonical', 85, 84, 79, 87, array['normal']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/288.gif', 'norman', false, 'Vence Torkoal e tem nocaute duplo com Pikachu.', null::jsonb),
  ('norman_anime_petalburg_ash', 3, 289, 'Slaking', 'Slaking', null, 'canonical', 85, 92, 87, 70, array['normal']::text[], array['Ofensivo', 'Defensivo']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/289.gif', 'norman', true, 'Ás pela importância no time, não por nocautes. Perde o duelo decisivo para Grovyle.', null::jsonb),
  ('gardenia_anime_eterna_ash', 1, 420, 'Cherubi', 'Cherubi', null, 'canonical', 69, 70, 70, 66, array['grass']::text[], array['Suporte', 'Ofensivo']::text[], 'Suporte', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/420.gif', 'gardenia', false, 'Perde para Staravia.', null::jsonb),
  ('gardenia_anime_eterna_ash', 2, 387, 'Turtwig', 'Turtwig', null, 'canonical', 77, 78, 82, 66, array['grass']::text[], array['Defensivo', 'Ofensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/387.gif', 'gardenia', false, 'Vence Staravia e perde para o Turtwig de Ash.', null::jsonb),
  ('gardenia_anime_eterna_ash', 3, 407, 'Roserade', 'Roserade', null, 'canonical', 86, 90, 79, 86, array['grass', 'poison']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/407.gif', 'gardenia', true, 'Vence Turtwig e perde o duelo decisivo para Aipom.', null::jsonb),
  ('elesa_anime_nimbasa_ash', 1, 523, 'Zebstrika', 'Zebstrika', null, 'canonical', 82, 84, 74, 90, array['electric']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/523.gif', 'elesa', false, 'Perde para Palpitoad.', null::jsonb),
  ('elesa_anime_nimbasa_ash', 2, 587, 'Emolga', 'Emolga', null, 'canonical', 82, 78, 75, 90, array['electric', 'flying']::text[], array['Veloz', 'Suporte']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/587.gif', 'elesa', true, 'Ás por desempenho. Vence Palpitoad e Snivy e perde para Pikachu.', null::jsonb),
  ('elesa_anime_nimbasa_ash', 3, 602, 'Tynamo', 'Tynamo', null, 'canonical', 77, 78, 72, 82, array['electric']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/602.gif', 'elesa', false, 'Perde o duelo decisivo para Pikachu.', null::jsonb),
  ('ramos_anime_coumarine_ash', 1, 189, 'Jumpluff', 'Jumpluff', null, 'canonical', 80, 74, 79, 90, array['grass', 'flying']::text[], array['Veloz', 'Suporte']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/189.gif', 'ramos', false, 'Perde para Fletchinder.', null::jsonb),
  ('ramos_anime_coumarine_ash', 2, 70, 'Weepinbell', 'Weepinbell', null, 'canonical', 80, 82, 76, 76, array['grass', 'poison']::text[], array['Ofensivo', 'Suporte']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/70.gif', 'ramos', false, 'Vence Fletchinder e Hawlucha e perde para Frogadier.', null::jsonb),
  ('ramos_anime_coumarine_ash', 3, 673, 'Gogoat', 'Gogoat', null, 'canonical', 84, 87, 88, 74, array['grass']::text[], array['Defensivo', 'Ofensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/673.gif', 'ramos', true, 'Ás pela importância no time, não por nocautes. Perde o duelo decisivo para Frogadier.', null::jsonb),
  ('drake_anime_orange_ash', 1, 132, 'Ditto', 'Ditto', null, 'canonical', 79, 80, 78, 80, array['normal']::text[], array['Suporte', 'Veloz']::text[], 'Suporte', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/132.gif', 'drake', false, 'Perde para Pikachu.', null::jsonb),
  ('drake_anime_orange_ash', 2, 95, 'Onix', 'Onix', null, 'canonical', 82, 80, 92, 72, array['rock', 'ground']::text[], array['Defensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/95.gif', 'drake', false, 'Perde para Squirtle.', null::jsonb),
  ('drake_anime_orange_ash', 3, 94, 'Gengar', 'Gengar', null, 'canonical', 87, 88, 80, 90, array['ghost', 'poison']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/94.gif', 'drake', false, 'Nocaute duplo com Lapras.', null::jsonb),
  ('drake_anime_orange_ash', 4, 3, 'Venusaur', 'Venusaur', null, 'canonical', 85, 87, 87, 78, array['grass', 'poison']::text[], array['Defensivo', 'Suporte']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/3.gif', 'drake', false, 'Perde para Tauros.', null::jsonb),
  ('drake_anime_orange_ash', 5, 125, 'Electabuzz', 'Electabuzz', null, 'canonical', 86, 87, 78, 90, array['electric']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/125.gif', 'drake', false, 'Vence Bulbasaur e perde para Charizard.', null::jsonb),
  ('drake_anime_orange_ash', 6, 149, 'Dragonite', 'Dragonite', null, 'canonical', 96, 96, 92, 88, array['dragon', 'flying']::text[], array['Ofensivo', 'Defensivo']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/149.gif', 'drake', true, 'Vence Charizard, Squirtle e Tauros e perde o duelo decisivo para Pikachu.', null::jsonb),
  ('paul_anime_sinnoh_ash', 1, 306, 'Aggron', 'Aggron', null, 'canonical', 85, 90, 95, 64, array['steel', 'rock']::text[], array['Defensivo', 'Ofensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/306.gif', 'paul', false, 'Perde para Infernape.', null::jsonb),
  ('paul_anime_sinnoh_ash', 2, 423, 'Gastrodon', 'Gastrodon', null, 'canonical', 81, 84, 87, 66, array['water', 'ground']::text[], array['Defensivo', 'Suporte']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/423.gif', 'paul', false, 'Perde para Buizel.', null::jsonb),
  ('paul_anime_sinnoh_ash', 3, 452, 'Drapion', 'Drapion', null, 'canonical', 92, 89, 92, 84, array['poison', 'dark']::text[], array['Defensivo', 'Ofensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/452.gif', 'paul', false, 'Vence Buizel, Staraptor e Torterra e perde para Gliscor.', null::jsonb),
  ('paul_anime_sinnoh_ash', 4, 291, 'Ninjask', 'Ninjask', null, 'canonical', 84, 84, 74, 98, array['bug', 'flying']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/291.gif', 'paul', false, 'Perde para Infernape.', null::jsonb),
  ('paul_anime_sinnoh_ash', 5, 478, 'Froslass', 'Froslass', null, 'canonical', 85, 85, 80, 91, array['ice', 'ghost']::text[], array['Veloz', 'Suporte']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/478.gif', 'paul', false, 'Perde para Pikachu.', null::jsonb),
  ('paul_anime_sinnoh_ash', 6, 466, 'Electivire', 'Electivire', null, 'canonical', 94, 96, 87, 92, array['electric']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/466.gif', 'paul', true, 'Vence Gliscor e Pikachu e perde o duelo decisivo para Infernape.', null::jsonb),
  ('alain_anime_kalos_ash', 1, 248, 'Tyranitar', 'Tyranitar', null, 'canonical', 91, 96, 95, 76, array['rock', 'dark']::text[], array['Defensivo', 'Ofensivo']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/248.gif', 'alain', false, 'Perde para Pikachu.', null::jsonb),
  ('alain_anime_kalos_ash', 2, 461, 'Weavile', 'Weavile', null, 'canonical', 90, 93, 80, 97, array['dark', 'ice']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/461.gif', 'alain', false, 'Vence Noivern e perde para Hawlucha.', null::jsonb),
  ('alain_anime_kalos_ash', 3, 625, 'Bisharp', 'Bisharp', null, 'canonical', 92, 94, 90, 83, array['dark', 'steel']::text[], array['Ofensivo', 'Defensivo']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/625.gif', 'alain', false, 'Vence Hawlucha em XY130 e Goodra em XY131 e perde para Greninja.', null::jsonb),
  ('alain_anime_kalos_ash', 4, 521, 'Unfezant', 'Unfezant', null, 'canonical', 88, 88, 81, 92, array['normal', 'flying']::text[], array['Veloz', 'Ofensivo']::text[], 'Veloz', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/521.gif', 'alain', false, 'Nocaute duplo com Talonflame.', null::jsonb),
  ('alain_anime_kalos_ash', 5, 376, 'Metagross', 'Metagross', null, 'canonical', 92, 95, 96, 80, array['steel', 'psychic']::text[], array['Defensivo', 'Suporte']::text[], 'Defensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/376.gif', 'alain', false, 'Perde para Pikachu.', null::jsonb),
  ('alain_anime_kalos_ash', 6, 6, 'Charizard', 'Charizard (Mega X)', 'Mega X', 'canonical', 97, 98, 90, 93, array['fire', 'dragon']::text[], array['Ofensivo', 'Veloz']::text[], 'Ofensivo', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/10034.gif', 'alain', true, 'Vence Pikachu e o duelo decisivo contra Ash-Greninja. Entra como Charizard e megaevolui durante a batalha.', null::jsonb)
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
    ('ritchie_anime_indigo_ash', 3),
    ('bugsy_anime_azalea_ash', 3),
    ('whitney_anime_goldenrod_ash', 3),
    ('norman_anime_petalburg_ash', 3),
    ('gardenia_anime_eterna_ash', 3),
    ('elesa_anime_nimbasa_ash', 3),
    ('ramos_anime_coumarine_ash', 3),
    ('drake_anime_orange_ash', 6),
    ('paul_anime_sinnoh_ash', 6),
    ('alain_anime_kalos_ash', 6)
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
