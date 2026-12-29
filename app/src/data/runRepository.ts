import { supabase } from '../lib/supabase'
import { createRunHistory } from './runHistory'

export type { SaveRunResult } from './runHistory'

/** Histórico de partidas do jogador deste navegador. */
export const { saveRun, loadRuns } = createRunHistory(supabase)
