import assert from 'node:assert/strict'
import test from 'node:test'
import { FORMATIONS, type BattleMode, type Difficulty } from '../types/game.ts'
import {
  createCampaign, getAutoLineup, playRound, skipCampaign, summarizeCampaign, type Campaign,
} from './campaign.ts'
import { DIFFICULTY_CONFIG } from './config.ts'
import { makeMoment, makePokemon } from './fixtures.ts'
import { playMatch } from './match.ts'
import { createSeededRng, type Rng } from './rng.ts'

const [formation] = FORMATIONS
const team = [70, 75, 95, 90, 85, 80].map((rating, i) => makePokemon({ rating, speed: 60 + i }))
const trainers = [
  makeMoment('grupo', 'Grupo', [{ rating: 70 }, { rating: 70 }, { rating: 70 }]),
  makeMoment('meio', 'Meio', Array.from({ length: 6 }, () => ({ rating: 86 }))),
  makeMoment('final', 'Final', Array.from({ length: 6 }, () => ({ rating: 93 }))),
]
const WIN: Rng = () => 0
const LOSE: Rng = () => 0.999

const start = (mode: BattleMode = 'x1', extra = {}) =>
  createCampaign({ team, formation, trainers, difficulty: 'medio', mode, ...extra }, createSeededRng('c'))

/** Joga uma sequência de vitórias (V) e derrotas (D). */
function play(campaign: Campaign, results: string): Campaign {
  return [...results].reduce((current, result) => {
    const { slotsCount } = current.rounds[current.currentRound]
    return playRound(current, getAutoLineup(current.team, slotsCount), result === 'V' ? WIN : LOSE)
  }, campaign)
}

test('grupo: 2 vitórias em 3 classificam e menos que isso elimina após a 3ª partida', () => {
  assert.equal(play(start(), 'DVV').status, 'em-andamento')
  assert.equal(play(start(), 'DD').status, 'em-andamento')
  assert.equal(play(start(), 'DDV').status, 'eliminado')
  assert.equal(play(start(), 'VDD').status, 'eliminado')
})

test('mata-mata: uma derrota encerra a campanha', () => {
  const lost = play(start(), 'VVVD')
  assert.equal(lost.status, 'eliminado')
  assert.equal(lost.currentRound, 3)
  assert.equal(lost.rounds[4].result, null)
  assert.throws(() => play(lost, 'V'))
  assert.equal(play(start(), 'VVVVVVD').status, 'eliminado')
  assert.equal(play(start(), 'DVVVVVV').status, 'campeao')
})

test('a eliminação pode ser desligada por configuração', () => {
  const open = start('x1', { elimination: { groupWinsNeeded: 0, knockoutLossEnds: false } })
  assert.equal(play(open, 'DDDDDDV').status, 'campeao')
})

test('resumo distingue invicto, perfeito e campeão com derrota', () => {
  assert.deepEqual(summarizeCampaign(play(start(), 'VVVVVVV')), {
    champion: true, wins: 7, losses: 0, unbeaten: true, perfect: true, koBalance: 24,
  })
  const oneLoss = summarizeCampaign(play(start(), 'DVVVVVV'))
  assert.equal(oneLoss.champion, true)
  assert.equal(oneLoss.unbeaten, false)
  assert.equal(oneLoss.perfect, false)
})

test('pular dá o mesmo resultado que jogar com a escalação automática, nos dois modos', () => {
  for (const mode of ['x1', 'continuo'] as const) {
    for (let seed = 0; seed < 20; seed++) {
      let manual = start(mode)
      const rng = createSeededRng(`r${seed}`)
      while (manual.status === 'em-andamento') {
        manual = playRound(manual, getAutoLineup(team, manual.rounds[manual.currentRound].slotsCount), rng)
      }
      const skipped = skipCampaign(start(mode), createSeededRng(`r${seed}`))
      assert.deepEqual(skipped, manual)
      assert.equal(skipped.mode, mode)
    }
  }
})

test('escalação automática usa os melhores ratings, e a final usa o time na ordem', () => {
  assert.deepEqual(getAutoLineup(team, 3), [2, 3, 4])
  assert.deepEqual(getAutoLineup(team, 6), [0, 1, 2, 3, 4, 5])
})

test('recusa escalação incompleta ou repetida', () => {
  assert.throws(() => playRound(start(), [0, 1], WIN))
  assert.throws(() => playRound(start(), [0, 0, 1], WIN))
  assert.throws(() => playRound(start(), [0, 1, 9], WIN))
})

const finalMatch = (mode: BattleMode, rng: Rng) => playMatch({
  playerTeam: team, formation, playerLineup: [0, 1, 2, 3, 4, 5],
  opponent: makeMoment('rival', 'Rival', [61, 66, 63, 64, 65, 62].map(speed => ({ speed }))),
  opponentLineup: [0, 1, 2, 3, 4, 5], mode, difficulty: 'medio',
}, rng)

test('modo Contínuo mantém o vencedor em campo com fadiga', () => {
  const { duels, playerScore, opponentScore, tiebreak } = finalMatch('continuo', WIN)
  assert.equal(duels.length, 6)
  assert.ok(duels.every(duel => duel.playerPokemon === team[0]))
  assert.equal(duels[2].breakdown.fatiguePenalty, 44)
  assert.deepEqual([playerScore, opponentScore, tiebreak], [6, 0, null])
})

test('empate leva a confronto extra com os 6, do mais veloz ao mais lento, até eliminar um time', () => {
  let rolls = 0
  // 3 vitórias e 3 derrotas na partida; depois, só derrotas no desempate.
  const match = finalMatch('x1', () => (rolls++ < 3 ? 0 : 0.999))
  assert.deepEqual([match.playerScore, match.opponentScore], [3, 3])
  assert.ok(match.tiebreak)
  assert.deepEqual([match.tiebreak.playerScore, match.tiebreak.opponentScore], [0, 6])
  assert.deepEqual(match.tiebreak.duels.map(duel => duel.playerPokemon.speed), [65, 64, 63, 62, 61, 60])
  assert.equal(match.tiebreak.duels[0].opponentPokemon.speed, 66)
  assert.equal(match.won, false)
})

test('desempate usa só os Pokémon escalados na partida', () => {
  let rolls = 0
  const match = playMatch({
    playerTeam: team, formation, playerLineup: [0, 1], opponent: trainers[0], opponentLineup: [0, 1],
    mode: 'x1', difficulty: 'medio',
  }, () => (rolls++ === 1 ? 0.999 : 0))
  assert.ok(match.tiebreak)
  assert.equal(match.tiebreak.playerScore, 2)
  assert.equal(match.won, true)
})

test('o ajuste da dificuldade ajuda no fácil, pesa no difícil e fica no meio no médio', () => {
  const bonus = (difficulty: Difficulty) => playMatch({
    playerTeam: team, formation, playerLineup: [0], opponent: trainers[0], opponentLineup: [0], mode: 'x1', difficulty,
  }, WIN).duels[0].breakdown.difficultyBonus
  assert.equal(bonus('facil'), DIFFICULTY_CONFIG.facil.playerBonus)
  assert.ok(bonus('facil') > 0)
  assert.ok(bonus('medio') < bonus('facil'))
  assert.ok(bonus('dificil') < bonus('medio'))
  assert.ok(bonus('dificil') < 0)
})

test('final com elenco curto repete a ordem em vez de falhar', () => {
  const short = [makeMoment('curto', 'Curto', [{}, {}, {}])]
  const campaign = createCampaign({ team, formation, trainers: short, difficulty: 'facil', mode: 'x1' }, createSeededRng('k'))
  assert.deepEqual(campaign.rounds[6].opponentLineup, [0, 1, 2, 0, 1, 2])
})

test('nenhum treinador se repete na campanha, nem com outro momento', () => {
  const tier = (prefix: string, count: number, rating: number) => Array.from({ length: count }, (_, i) => (
    makeMoment(`${prefix}-${i}`, `${prefix} ${i}`, Array.from({ length: 6 }, () => ({ rating })))
  ))
  const ash = [70, 86, 93].map(rating => makeMoment(`ash-${rating}`, 'Ash', Array.from({ length: 6 }, () => ({ rating }))))
  // Cada faixa tem o mínimo necessário sem contar o Ash, que está nas três.
  const catalog = [...tier('grupo', 3, 70), ...tier('meio', 2, 86), ...tier('final', 2, 93), ...ash]
  for (let seed = 0; seed < 100; seed++) {
    const { rounds } = createCampaign(
      { team, formation, trainers: catalog, difficulty: 'medio', mode: 'x1' }, createSeededRng(`u${seed}`)
    )
    assert.equal(new Set(rounds.map(round => round.opponent.trainerName)).size, 7)
  }
})

test('com poucos treinadores na faixa, repete em vez de falhar', () => {
  assert.deepEqual(start().rounds.map(round => round.opponent.id), ['grupo', 'grupo', 'grupo', 'meio', 'meio', 'final', 'final'])
})

test('justificativas do duelo falam em pontos, não em porcentagem', () => {
  const { duels } = finalMatch('x1', WIN)
  const texts = duels.flatMap(duel => [...duel.breakdown.reasons, ...(duel.combatNotes ?? [])])
  assert.ok(texts.some(text => text.includes('pontos')))
  assert.ok(texts.every(text => !text.includes('%')))
})
