/** O Supabase entrega no máximo 1.000 linhas por busca, no padrão dele. */
const PAGE_SIZE = 1000

interface PageResult {
  data: unknown[] | null
  error: { message: string } | null
  count: number | null
}

/**
 * Busca uma tabela em partes, até reunir o total informado pelo banco.
 * A consulta precisa pedir `count: 'exact'` e ter uma ordem sem empates,
 * para nenhuma linha se repetir ou faltar entre as partes.
 */
export async function loadAllRows<Row>(
  loadPage: (from: number, to: number) => PromiseLike<PageResult>,
): Promise<Row[]> {
  const rows: Row[] = []

  while (true) {
    const { data, error, count } = await loadPage(rows.length, rows.length + PAGE_SIZE - 1)
    if (error) throw new Error(error.message)
    if (count === null) throw new Error('o banco não informou o total de linhas.')

    const page = (data ?? []) as Row[]
    rows.push(...page)
    if (rows.length >= count) return rows
    if (page.length === 0) throw new Error(`o banco entregou ${rows.length} de ${count} linhas.`)
  }
}
