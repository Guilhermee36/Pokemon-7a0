-- Corrige o nome de um Pokémon do lote 7: "Jellicent Male" passa a "Jellicent".
-- Só muda o nome da espécie e o nome exibido no time da Shauntal.
-- Pode ser executada mais de uma vez. Em um banco novo, o nome já nasce certo.

begin;

update public.trainer_pokemon as pokemon
set species = 'Jellicent', display_name = 'Jellicent'
from public.trainer_candidates as candidate
where candidate.id = pokemon.trainer_candidate_id
  and candidate.game_id = 'shauntal_game_bw_rematch'
  and pokemon.species = 'Jellicent Male';

commit;
