import { useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'

export function CatalogLoadingScreen() {
  const [isSlow, setIsSlow] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), 2500)
    return () => clearTimeout(timer)
  }, [])

  return (
    <main className="min-h-screen bg-[#EDE8D0] flex items-center justify-center p-6">
      <section className="max-w-md w-full rounded-2xl border border-[#D8D2B4] bg-[#F7F4E9] p-8 text-center shadow-lg">
        <RefreshCw className="w-8 h-8 mx-auto mb-4 text-[#C2371F] animate-spin" />
        <h1 className="text-xl font-black">Carregando os treinadores</h1>
        <p role="status" className="mt-2 text-sm text-[#645F4B]">{isSlow ? 'Está demorando mais que o normal. Continuo tentando…' : 'Buscando treinadores e times.'}</p>
      </section>
    </main>
  )
}
