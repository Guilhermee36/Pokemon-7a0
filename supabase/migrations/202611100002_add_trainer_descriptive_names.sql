alter table public.trainer_candidates
  add column if not exists descriptive_name text;

create table if not exists public.trainer_name_profiles (
  name text primary key,
  descriptor text not null
);

alter table public.trainer_name_profiles enable row level security;
revoke all on public.trainer_name_profiles from anon, authenticated;

insert into public.trainer_name_profiles (name, descriptor)
values
    -- Líderes de ginásio e equivalentes
    ('Brock', 'Líder do Ginásio de Pewter, especialista em tipo Pedra'),
    ('Misty', 'Líder do Ginásio de Cerulean, especialista em tipo Água'),
    ('Lt. Surge', 'Líder do Ginásio de Vermilion, especialista em tipo Elétrico'),
    ('Erika', 'Líder do Ginásio de Celadon, especialista em tipo Planta'),
    ('Koga', 'Líder de Fuchsia e membro da Elite 4, especialista em tipo Venenoso'),
    ('Sabrina', 'Líder do Ginásio de Saffron, especialista em tipo Psíquico'),
    ('Blaine', 'Líder do Ginásio de Cinnabar, especialista em tipo Fogo'),
    ('Janine', 'Líder do Ginásio de Fuchsia, especialista em tipo Venenoso'),
    ('Falkner', 'Líder do Ginásio de Violet, especialista em tipo Voador'),
    ('Bugsy', 'Líder do Ginásio de Azalea, especialista em tipo Inseto'),
    ('Whitney', 'Líder do Ginásio de Goldenrod, especialista em tipo Normal'),
    ('Morty', 'Líder do Ginásio de Ecruteak, especialista em tipo Fantasma'),
    ('Chuck', 'Líder do Ginásio de Cianwood, especialista em tipo Lutador'),
    ('Jasmine', 'Líder do Ginásio de Olivine, especialista em tipo Aço'),
    ('Pryce', 'Líder do Ginásio de Mahogany, especialista em tipo Gelo'),
    ('Clair', 'Líder do Ginásio de Blackthorn, especialista em tipo Dragão'),
    ('Roxanne', 'Líder do Ginásio de Rustboro, especialista em tipo Pedra'),
    ('Brawly', 'Líder do Ginásio de Dewford, especialista em tipo Lutador'),
    ('Wattson', 'Líder do Ginásio de Mauville, especialista em tipo Elétrico'),
    ('Flannery', 'Líder do Ginásio de Lavaridge, especialista em tipo Fogo'),
    ('Norman', 'Líder do Ginásio de Petalburg, especialista em tipo Normal'),
    ('Winona', 'Líder do Ginásio de Fortree, especialista em tipo Voador'),
    ('Tate', 'Líder do Ginásio de Mossdeep ao lado de Liza, especialista em tipo Psíquico'),
    ('Liza', 'Líder do Ginásio de Mossdeep ao lado de Tate, especialista em tipo Psíquico'),
    ('Wallace', 'Líder de Sootopolis e Campeão de Hoenn, especialista em tipo Água'),
    ('Juan', 'Líder do Ginásio de Sootopolis, especialista em tipo Água'),
    ('Roark', 'Líder do Ginásio de Oreburgh, especialista em tipo Pedra'),
    ('Gardenia', 'Líder do Ginásio de Eterna, especialista em tipo Planta'),
    ('Maylene', 'Líder do Ginásio de Veilstone, especialista em tipo Lutador'),
    ('Crasher Wake', 'Líder do Ginásio de Pastoria, especialista em tipo Água'),
    ('Fantina', 'Líder do Ginásio de Hearthome, especialista em tipo Fantasma'),
    ('Byron', 'Líder do Ginásio de Canalave, especialista em tipo Aço'),
    ('Candice', 'Líder do Ginásio de Snowpoint, especialista em tipo Gelo'),
    ('Volkner', 'Líder do Ginásio de Sunyshore, especialista em tipo Elétrico'),
    ('Cilan', 'Líder do Ginásio de Striaton e conhecedor do tipo Planta'),
    ('Chili', 'Líder do Ginásio de Striaton e conhecedor do tipo Fogo'),
    ('Cress', 'Líder do Ginásio de Striaton e conhecedor do tipo Água'),
    ('Lenora', 'Líder do Ginásio de Nacrene, especialista em tipo Normal'),
    ('Burgh', 'Líder do Ginásio de Castelia, especialista em tipo Inseto'),
    ('Elesa', 'Líder do Ginásio de Nimbasa, especialista em tipo Elétrico'),
    ('Clay', 'Líder do Ginásio de Driftveil, especialista em tipo Terrestre'),
    ('Skyla', 'Líder do Ginásio de Mistralton, especialista em tipo Voador'),
    ('Brycen', 'Líder do Ginásio de Icirrus, especialista em tipo Gelo'),
    ('Drayden', 'Líder do Ginásio de Opelucid, especialista em tipo Dragão'),
    ('Cheren', 'Rival de Unova e Líder do Ginásio de Aspertia, especialista em tipo Normal'),
    ('Roxie', 'Líder do Ginásio de Virbank, especialista em tipo Venenoso'),
    ('Marlon', 'Líder do Ginásio de Humilau, especialista em tipo Água'),
    ('Viola', 'Líder do Ginásio de Santalune, especialista em tipo Inseto'),
    ('Grant', 'Líder do Ginásio de Cyllage, especialista em tipo Pedra'),
    ('Korrina', 'Líder do Ginásio de Shalour, especialista em tipo Lutador e Mega Evolução'),
    ('Ramos', 'Líder do Ginásio de Coumarine, especialista em tipo Planta'),
    ('Clemont', 'Líder do Ginásio de Lumiose, especialista em tipo Elétrico'),
    ('Valerie', 'Líder do Ginásio de Laverre, especialista em tipo Fada'),
    ('Olympia', 'Líder do Ginásio de Anistar, especialista em tipo Psíquico'),
    ('Wulfric', 'Líder do Ginásio de Snowbelle, especialista em tipo Gelo'),
    ('Milo', 'Líder do Ginásio de Turffield, especialista em tipo Planta'),
    ('Nessa', 'Líder do Ginásio de Hulbury, especialista em tipo Água'),
    ('Kabu', 'Líder do Ginásio de Motostoke, especialista em tipo Fogo'),
    ('Bea', 'Líder do Ginásio de Stow-on-Side, especialista em tipo Lutador'),
    ('Allister', 'Líder do Ginásio de Stow-on-Side, especialista em tipo Fantasma'),
    ('Opal', 'Líder do Ginásio de Ballonlea, especialista em tipo Fada'),
    ('Gordie', 'Líder do Ginásio de Circhester, especialista em tipo Pedra'),
    ('Melony', 'Líder do Ginásio de Circhester, especialista em tipo Gelo'),
    ('Piers', 'Líder do Ginásio de Spikemuth, especialista em tipo Sombrio'),
    ('Raihan', 'Líder do Ginásio de Hammerlocke, especialista em tipo Dragão e clima'),
    ('Katy', 'Líder do Ginásio de Cortondo, especialista em tipo Inseto'),
    ('Brassius', 'Líder do Ginásio de Artazon, especialista em tipo Planta'),
    ('Iono', 'Líder do Ginásio de Levincia, especialista em tipo Elétrico'),
    ('Kofu', 'Líder do Ginásio de Cascarrafa, especialista em tipo Água'),
    ('Larry', 'Líder de Medali do tipo Normal e membro da Elite 4 do tipo Voador'),
    ('Ryme', 'Líder do Ginásio de Montenevera, especialista em tipo Fantasma'),
    ('Tulip', 'Líder do Ginásio de Alfornada, especialista em tipo Psíquico'),
    ('Grusha', 'Líder do Ginásio de Glaseado, especialista em tipo Gelo'),
    ('Crispin', 'membro da Elite 4 da Blueberry Academy, especialista em tipo Fogo'),
    ('Amarys', 'membro da Elite 4 da Blueberry Academy, especialista em tipo Aço'),
    ('Lacey', 'membro da Elite 4 da Blueberry Academy, especialista em tipo Fada'),
    ('Drayton', 'membro da Elite 4 da Blueberry Academy, especialista em tipo Dragão'),
    ('Ilima', 'Capitão de Prova de Melemele, especialista em tipo Normal'),
    ('Lana', 'Capitã de Prova de Akala, especialista em tipo Água'),
    ('Kiawe', 'Capitão de Prova de Akala, especialista em tipo Fogo'),
    ('Mallow', 'Capitã de Prova de Akala, especialista em tipo Planta'),
    ('Sophocles', 'Capitão de Prova de Ula''ula, especialista em tipo Elétrico'),
    ('Acerola', 'Capitã de Prova e membro da Elite 4 de Alola, especialista em tipo Fantasma'),
    ('Mina', 'Capitã de Prova de Poni, especialista em tipo Fada'),
    ('Hala', 'Kahuna de Melemele e membro da Elite 4 de Alola, especialista em tipo Lutador'),
    ('Olivia', 'Kahuna de Akala e membro da Elite 4 de Alola, especialista em tipo Pedra'),
    ('Nanu', 'Kahuna de Ula''ula, especialista em tipo Sombrio'),
    ('Hapu', 'Kahuna de Poni, especialista em tipo Terrestre'),

    -- Elite 4 e Campeões
    ('Lorelei', 'membro da Elite 4 de Kanto, especialista em tipo Gelo'),
    ('Bruno', 'membro da Elite 4 de Kanto e Johto, especialista em tipo Lutador'),
    ('Agatha', 'membro da Elite 4 de Kanto, especialista em tipo Fantasma'),
    ('Lance', 'membro da Elite 4 de Kanto e Campeão de Johto, especialista em tipo Dragão'),
    ('Will', 'membro da Elite 4 de Johto, especialista em tipo Psíquico'),
    ('Karen', 'membro da Elite 4 de Johto, especialista em tipo Sombrio'),
    ('Sidney', 'membro da Elite 4 de Hoenn, especialista em tipo Sombrio'),
    ('Phoebe', 'membro da Elite 4 de Hoenn, especialista em tipo Fantasma'),
    ('Glacia', 'membro da Elite 4 de Hoenn, especialista em tipo Gelo'),
    ('Drake', 'membro da Elite 4 de Hoenn ou Campeão da Liga Laranja, conforme a obra'),
    ('Steven Stone', 'Campeão de Hoenn e especialista em Pokémon do tipo Aço'),
    ('Aaron', 'membro da Elite 4 de Sinnoh, especialista em tipo Inseto'),
    ('Bertha', 'membro da Elite 4 de Sinnoh, especialista em tipo Terrestre'),
    ('Flint', 'membro da Elite 4 de Sinnoh, especialista em tipo Fogo'),
    ('Lucian', 'membro da Elite 4 de Sinnoh, especialista em tipo Psíquico'),
    ('Cynthia', 'Campeã de Sinnoh e uma das treinadoras mais fortes da franquia'),
    ('Shauntal', 'membro da Elite 4 de Unova, especialista em tipo Fantasma'),
    ('Grimsley', 'membro da Elite 4 de Unova, especialista em tipo Sombrio'),
    ('Marshal', 'membro da Elite 4 de Unova, especialista em tipo Lutador'),
    ('Caitlin', 'membro da Elite 4 de Unova, especialista em tipo Psíquico'),
    ('Alder', 'Campeão veterano da Liga de Unova'),
    ('Malva', 'membro da Elite 4 de Kalos, especialista em tipo Fogo'),
    ('Siebold', 'membro da Elite 4 de Kalos, especialista em tipo Água'),
    ('Wikstrom', 'membro da Elite 4 de Kalos, especialista em tipo Aço'),
    ('Drasna', 'membro da Elite 4 de Kalos, especialista em tipo Dragão'),
    ('Diantha', 'Campeã de Kalos e estrela do cinema'),
    ('Molayne', 'membro da Elite 4 de Alola, especialista em tipo Aço'),
    ('Kahili', 'membro da Elite 4 de Alola, especialista em tipo Voador'),
    ('Leon', 'Campeão invicto de Galar e antigo Monarca mundial'),
    ('Rika', 'membro da Elite 4 de Paldea, especialista em tipo Terrestre'),
    ('Poppy', 'membro da Elite 4 de Paldea, especialista em tipo Aço'),
    ('Hassel', 'membro da Elite 4 de Paldea, especialista em tipo Dragão'),
    ('Geeta', 'Presidente da Liga e Campeã Suprema de Paldea'),

    -- Protagonistas, rivais e antagonistas recorrentes
    ('Red', 'protagonista lendário de Kanto e campeão do Planalto Índigo'),
    ('Blue', 'rival de Red, antigo Campeão de Kanto e Líder de Viridian'),
    ('Leaf', 'protagonista feminina de Kanto em FireRed e LeafGreen'),
    ('Ethan', 'protagonista masculino da jornada por Johto'),
    ('Kris', 'protagonista feminina de Johto em Pokémon Crystal'),
    ('Lyra', 'protagonista feminina de Johto em HeartGold e SoulSilver'),
    ('Silver', 'rival da jornada de Johto e filho de Giovanni'),
    ('Brendan', 'protagonista masculino da jornada por Hoenn'),
    ('May', 'protagonista ou Coordenadora Pokémon de Hoenn, conforme a obra'),
    ('Wally', 'rival de Hoenn que supera sua fragilidade para se tornar um grande treinador'),
    ('Lucas', 'protagonista masculino da jornada por Sinnoh'),
    ('Dawn', 'protagonista ou Coordenadora Pokémon de Sinnoh, conforme a obra'),
    ('Barry', 'rival enérgico da jornada por Sinnoh'),
    ('Hilbert', 'protagonista masculino de Black e White em Unova'),
    ('Hilda', 'protagonista feminina de Black e White em Unova'),
    ('Bianca', 'rival e amiga da jornada por Unova'),
    ('N', 'rei da Equipe Plasma e rival ideológico do protagonista de Unova'),
    ('Nate', 'protagonista masculino de Black 2 e White 2'),
    ('Rosa', 'protagonista feminina de Black 2 e White 2'),
    ('Hugh', 'rival do protagonista em Black 2 e White 2'),
    ('Calem', 'protagonista ou rival masculino da jornada por Kalos'),
    ('Serena', 'protagonista ou artista Pokémon de Kalos, conforme a obra'),
    ('Shauna', 'amiga e rival do grupo de protagonistas de Kalos'),
    ('Tierno', 'amigo e rival de Kalos apaixonado por dança'),
    ('Trevor', 'amigo e rival de Kalos dedicado à Pokédex'),
    ('Elio', 'protagonista masculino do desafio das ilhas de Alola'),
    ('Selene', 'protagonista feminina do desafio das ilhas de Alola'),
    ('Hau', 'rival amistoso e desafiante da Liga de Alola'),
    ('Gladion', 'rival de Alola, ex-membro da Equipe Skull e finalista da Liga Manalo'),
    ('Victor', 'protagonista masculino do desafio dos ginásios de Galar'),
    ('Gloria', 'protagonista feminina do desafio dos ginásios de Galar'),
    ('Hop', 'rival de Galar e irmão mais novo de Leon'),
    ('Bede', 'rival de Galar e sucessor de Opal no Ginásio de Ballonlea'),
    ('Marnie', 'rival de Galar e futura Líder do Ginásio de Spikemuth'),
    ('Rei', 'integrante masculino do Esquadrão de Pesquisa da Hisui antiga'),
    ('Akari', 'integrante feminina do Esquadrão de Pesquisa da Hisui antiga'),
    ('Volo', 'mercador de Hisui e antagonista obcecado por Arceus'),
    ('Florian', 'protagonista masculino da jornada pela Academia de Paldea'),
    ('Juliana', 'protagonista feminina da jornada pela Academia de Paldea'),
    ('Nemona', 'rival de Paldea e treinadora de categoria Campeã'),
    ('Arven', 'companheiro da Rota Lendária e explorador da Area Zero'),
    ('Penny', 'fundadora da Equipe Star e especialista em Eeveelutions'),
    ('Carmine', 'rival e aliada da história de Kitakami e Blueberry'),
    ('Kieran', 'rival de Kitakami que se torna Campeão da Blueberry Academy'),
    ('Liko', 'protagonista de Pokémon Horizons e portadora de Terapagos'),
    ('Roy', 'protagonista de Pokémon Horizons e integrante dos Trovões Voadores'),
    ('Dot', 'integrante dos Trovões Voadores e criadora Nidotina'),
    ('Friede', 'capitão dos Trovões Voadores e parceiro do Capitão Pikachu'),
    ('Amethio', 'rival de Liko e antigo agente dos Explorers'),
    ('Goh', 'coprotagonista de Jornadas e candidato do Projeto Mew'),
    ('Gary Oak', 'rival clássico de Ash e pesquisador participante do Projeto Mew'),
    ('Paul', 'principal rival de Ash em Sinnoh e treinador de estilo rigoroso'),
    ('Alain', 'vencedor da Liga de Kalos e treinador do Mega Charizard X'),
    ('Sawyer', 'rival de Ash em Kalos e treinador do Mega Sceptile'),
    ('Giovanni', 'Líder do Ginásio de Viridian e chefe da Equipe Rocket'),
    ('Archie', 'líder da Equipe Aqua em Hoenn'),
    ('Maxie', 'líder da Equipe Magma em Hoenn'),
    ('Cyrus', 'líder da Equipe Galáctica e idealizador do novo universo'),
    ('Ghetsis', 'líder manipulador da Equipe Plasma'),
    ('Lysandre', 'líder da Equipe Flare e criador da arma suprema'),
    ('Lusamine', 'presidente da Fundação Aether e antagonista de Alola'),
    ('Guzma', 'chefe da Equipe Skull e especialista em tipo Inseto'),
    ('Rose', 'presidente da Liga de Galar e responsável pela Noite Negra'),
    ('Oleana', 'secretária de Rose e vice-presidente da Macro Cosmos'),
    ('Professor Sada', 'professora de Paldea associada ao passado e à Area Zero'),
    ('Professor Turo', 'professor de Paldea associado ao futuro e à Area Zero'),
    ('Gibeon', 'fundador dos Explorers e antagonista central de Pokémon Horizons'),
    ('Spinel', 'estrategista dos Explorers e antagonista de Pokémon Horizons'),
    ('Jessie', 'agente da Equipe Rocket e perseguidora recorrente de Ash'),
    ('James', 'agente da Equipe Rocket e parceiro recorrente de Jessie'),
    ('Colress', 'cientista da Equipe Plasma dedicado ao potencial dos Pokémon'),
    ('Plumeria', 'administradora da Equipe Skull e protetora de seus recrutas'),
    ('Faba', 'funcionário da Fundação Aether e antagonista de Alola'),
    ('Wes', 'protagonista de Pokémon Colosseum e ex-integrante da Team Snagem'),
    ('Rui', 'parceira de Wes capaz de enxergar a aura dos Shadow Pokémon'),
    ('Michael', 'protagonista de Pokémon XD e purificador de Shadow Pokémon'),
    ('Lear', 'príncipe de Pasio e fundador da Pokémon Masters League'),
    ('Nobunaga', 'conquistador de Ransei e principal antagonista de Pokémon Conquest'),
    ('Professor Willow', 'professor de Pokémon GO e orientador das pesquisas de campo'),
    ('Spark', 'líder da Equipe Instinct em Pokémon GO'),
    ('Blanche', 'líder da Equipe Mystic em Pokémon GO'),
    ('Candela', 'líder da Equipe Valor em Pokémon GO'),
    ('Tim Goodman', 'protagonista de Detective Pikachu e investigador de Ryme City')
on conflict (name) do update
set descriptor = excluded.descriptor;

create or replace function public.build_trainer_descriptive_name(
  candidate_name text,
  candidate_media text,
  candidate_content text,
  candidate_moment text,
  candidate_title text
)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select candidate_name || ' — ' ||
    case
      when candidate_name = 'Ash Ketchum'
        and (candidate_content ilike '%Sun & Moon%' or candidate_moment ilike '%Alola%' or candidate_moment ilike '%Manalo%')
      then 'protagonista do anime em Alola e primeiro vencedor da Liga Manalo'
      when candidate_name = 'Ash Ketchum'
        and (candidate_content ilike '%Journeys%' or candidate_moment ilike '%Coroação%')
      then 'protagonista de Jornadas e vencedor da Copa Mundial de Coroação'
      when candidate_name = 'Ash Ketchum' and candidate_content = 'XY'
      then 'protagonista do anime em Kalos e finalista da Liga Lumiose'
      when candidate_name = 'Ash Ketchum' and candidate_content = 'Diamond and Pearl'
      then 'protagonista do anime em Sinnoh e semifinalista da Liga de Sinnoh'
      when candidate_name = 'Ash Ketchum' and candidate_content = 'Black & White'
      then 'protagonista do anime em Unova e participante da Liga Vertress'
      when candidate_name = 'Ash Ketchum' and candidate_content = 'Ruby and Sapphire'
      then 'protagonista do anime em Hoenn e vencedor da Batalha da Fronteira'
      when candidate_name = 'Ash Ketchum' and candidate_content = 'Gold and Silver'
      then 'protagonista do anime em Johto e participante da Conferência Prata'
      when candidate_name = 'Ash Ketchum' and candidate_content = 'The Beginning'
      then 'protagonista do anime clássico em Kanto e nas Ilhas Laranja'
      when candidate_title is not null and btrim(candidate_title) <> ''
        then candidate_title || ' • ' || candidate_moment
      when exists (
        select 1 from public.trainer_name_profiles as profile where profile.name = candidate_name
      ) then (
        select profile.descriptor
        from public.trainer_name_profiles as profile
        where profile.name = candidate_name
      )
      when candidate_name ilike 'Professor %'
        then 'Professor Pokémon em ' || candidate_content || ' • ' || candidate_moment
      when candidate_media = 'Anime'
        then 'personagem do anime ' || candidate_content || ' • ' || candidate_moment
      when candidate_media in ('Filmes', 'Especiais', 'Spin-offs')
        then 'personagem de ' || candidate_content || ' • ' || candidate_moment
      when candidate_media = 'Jogos principais'
        then 'treinador de ' || candidate_content || ' • ' || candidate_moment
      else 'personagem de ' || candidate_content || ' • ' || candidate_moment
    end;
$$;

create or replace function public.set_trainer_descriptive_name()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.descriptive_name = public.build_trainer_descriptive_name(
    new.name,
    new.media,
    new.content,
    new.moment,
    new.title
  );
  return new;
end;
$$;

drop trigger if exists trainer_candidates_set_descriptive_name
  on public.trainer_candidates;

create trigger trainer_candidates_set_descriptive_name
before insert or update of name, media, content, moment, title
on public.trainer_candidates
for each row execute function public.set_trainer_descriptive_name();

update public.trainer_candidates
set descriptive_name = public.build_trainer_descriptive_name(
  name,
  media,
  content,
  moment,
  title
);

alter table public.trainer_candidates
  alter column descriptive_name set not null;

create index if not exists trainer_candidates_descriptive_name_idx
  on public.trainer_candidates (descriptive_name);

comment on column public.trainer_candidates.descriptive_name is
  'Nome contextual pronto para exibição; combina personagem, função, obra e momento.';

-- Conferência: deve retornar zero.
select count(*) as descriptions_missing
from public.trainer_candidates
where descriptive_name is null or btrim(descriptive_name) = '';

