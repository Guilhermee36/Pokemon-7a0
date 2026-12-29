import { RefreshCw } from 'lucide-react'

export function CatalogLoadingScreen() {
  return (
    <main className="min-h-screen bg-[#EDE8D0] flex items-center justify-center p-6">
      <section className="max-w-md w-full rounded-2xl border border-[#D8D2B4] bg-[#F7F4E9] p-8 text-center shadow-lg">
        <RefreshCw className="w-8 h-8 mx-auto mb-4 text-[#E24E34] animate-spin" />
        <h1 className="text-xl font-black">Carregando catálogo remoto</h1>
        <p className="mt-2 text-sm text-[#736E58]">Buscando treinadores e elencos no Supabase.</p>
      </section>
    </main>
  )
}
