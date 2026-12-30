-- Troca o texto das habilidades de suporte, que falava em "%" e em efeitos que o jogo não tem.
-- O bônus exato, em pontos, já aparece na tela logo abaixo do texto.
-- Só muda a descrição: nome, valor, tipo de efeito e o resto do elenco ficam iguais.
-- Pode ser executada mais de uma vez. Em um banco novo, os textos já nascem corrigidos.

begin;

update public.trainer_pokemon as pokemon
set passive = jsonb_set(pokemon.passive, '{description}', to_jsonb(texts.description))
from (values
  ('leech_seed', 'Planta sementes que drenam a energia do rival e fortalecem os aliados.'),
  ('rain_dish', 'Aproveita a água da chuva para recuperar o fôlego e proteger os aliados.'),
  ('mist_barrier', 'Cobre os aliados com uma névoa que atrapalha a mira do rival.'),
  ('chlorophyll', 'Absorve a luz do sol e divide essa energia com os aliados.'),
  ('iron_defense', 'Endurece o casco e serve de escudo para os aliados.'),
  ('water_veil', 'Envolve os aliados em um véu de água que os protege.'),
  ('marvel_scale', 'As escamas brilham e dão resistência aos aliados.'),
  ('pressure', 'A presença assustadora deixa os rivais tensos e abre espaço para os aliados.'),
  ('natural_cure', 'Cuida dos aliados e ajuda todos a recuperar o fôlego.'),
  ('serene_grace', 'Traz boa sorte aos aliados com a sua calma.'),
  ('spikes', 'Espalha espinhos pelo campo e atrapalha a entrada dos rivais.'),
  ('reflect', 'Ergue uma barreira de luz que protege os aliados dos golpes.'),
  ('ingrain', 'Finca raízes no chão e passa a energia da terra para os aliados.'),
  ('tangled_feet', 'A dança desajeitada confunde os rivais e ajuda os aliados.'),
  ('toxic_spikes', 'Espalha espinhos venenosos que enfraquecem os rivais.'),
  ('hypnosis', 'Deixa os rivais sonolentos e dá tempo para os aliados agirem.'),
  ('dragon_roar', 'O rugido enche os aliados de coragem.'),
  ('rock_armor', 'A pele de pedra absorve golpes no lugar dos aliados.'),
  ('will_o_wisp', 'Chamas azuladas queimam os rivais e tiram a força deles.'),
  ('headache_confusion', 'A dor de cabeça vira poder psíquico e deixa os rivais confusos.'),
  ('lightning_rod', 'Atrai a eletricidade do campo e passa a carga para os aliados.'),
  ('smokescreen', 'Solta uma fumaça que esconde os aliados do rival.'),
  ('string_shot', 'Prende os rivais com fios de seda e ajuda os aliados.')
) as texts (id, description)
where pokemon.passive ->> 'id' = texts.id
  and pokemon.passive ->> 'description' is distinct from texts.description;

-- Conferência: desfaz tudo se alguma habilidade ainda falar em porcentagem.
do $$
declare
  leftovers text;
begin
  select string_agg(distinct passive ->> 'id', ', ')
  into leftovers
  from public.trainer_pokemon
  where position('%' in passive ->> 'description') > 0;

  if leftovers is not null then
    raise exception 'Habilidades ainda com porcentagem: %', leftovers;
  end if;
end;
$$;

commit;
