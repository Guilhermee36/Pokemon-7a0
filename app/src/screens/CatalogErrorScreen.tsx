import { useEffect } from 'react'
import { RefreshCw, ShieldAlert } from 'lucide-react'

interface CatalogErrorScreenProps {
  message: string | null
  onRetry: () => void
}

export function CatalogErrorScreen({ message, onRetry }: CatalogErrorScreenProps) {
  useEffect(() => {
    window.addEventListener('online', onRetry)
    return () => window.removeEventListener('online', onRetry)
  }, [onRetry])

  return (
    <main className="min-h-screen bg-[#EDE8D0] flex items-center justify-center p-6">
      <section className="max-w-lg w-full rounded-2xl border border-red-200 bg-[#F7F4E9] p-8 text-center shadow-lg">
        <ShieldAlert className="w-9 h-9 mx-auto mb-4 text-[#E24E34]" />
        <h1 className="text-xl font-black">Catálogo indisponível</h1>
        <p className="mt-2 text-sm text-[#736E58]">{message ?? 'Nenhum treinador foi retornado pelo banco.'}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#111111] px-4 py-2 text-sm font-bold text-white"
        >
          <RefreshCw className="w-4 h-4" />
          Tentar novamente
        </button>
      </section>
    </main>
  )
}
