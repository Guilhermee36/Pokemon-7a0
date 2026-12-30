import assert from 'node:assert/strict'
import test from 'node:test'
import { loadAllRows } from './loadAllRows.ts'

/** Imita o Supabase, que corta cada resposta no limite dele. */
function fakeTable(total: number, serverLimit = 1000) {
  const table = Array.from({ length: total }, (_, index) => index)
  const starts: number[] = []
  const loadPage = async (from: number, to: number) => {
    starts.push(from)
    return { data: table.slice(from, Math.min(to + 1, from + serverLimit)), error: null, count: total }
  }
  return { table, starts, loadPage }
}

test('uma tabela pequena é lida em uma só busca', async () => {
  for (const total of [0, 758, 1000]) {
    const { table, starts, loadPage } = fakeTable(total)
    assert.deepEqual(await loadAllRows(loadPage), table)
    assert.deepEqual(starts, [0])
  }
})

test('uma tabela acima do limite chega inteira, na ordem e sem repetição', async () => {
  const { table, starts, loadPage } = fakeTable(2500)
  assert.deepEqual(await loadAllRows(loadPage), table)
  assert.deepEqual(starts, [0, 1000, 2000])
})

test('um limite menor no servidor não corta a lista', async () => {
  const { table, loadPage } = fakeTable(758, 300)
  assert.deepEqual(await loadAllRows(loadPage), table)
})

test('falha ou lista incompleta vira erro, nunca lista cortada', async () => {
  await assert.rejects(
    loadAllRows(async () => ({ data: null, error: { message: 'sem conexão' }, count: null })),
    /sem conexão/,
  )
  await assert.rejects(loadAllRows(async () => ({ data: [1], error: null, count: null })), /total de linhas/)
  await assert.rejects(loadAllRows(async () => ({ data: [], error: null, count: 5 })), /0 de 5/)
})
