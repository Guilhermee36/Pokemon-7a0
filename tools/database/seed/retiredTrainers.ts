/**
 * Treinadores do catálogo antigo que saíram do jogo porque a curadoria os substituiu.
 * Os elencos continuam no banco; só o status muda para `rejected`, que o app não carrega.
 * Usado pelo seed e pela migração, para que rodar o seed de novo não os traga de volta.
 */
export const RETIRED_TRAINERS: Record<string, string> = {
  'ash-kanto': 'Aposentado: substituído por ash_anime_kanto_indigo e ash_anime_orange_drake.',
  'ash-journeys': 'Aposentado: substituído por ash_anime_journeys_leon.',
}
