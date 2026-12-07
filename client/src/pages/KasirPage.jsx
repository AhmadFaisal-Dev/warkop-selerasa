import { Link } from 'react-router-dom'

function KasirPage() {
  return (
    <main className="min-h-screen bg-surface-base text-ink-primary font-sans p-8">
      <div className="max-w-5xl mx-auto flex flex-col gap-4">
        <h1 className="font-serif text-[28px] leading-9">
          Halaman Kasir POS
        </h1>
        <p className="text-sm text-ink-secondary">
          Kerangka halaman kasir desktop Warkop Selerasa.
        </p>
        <nav className="flex flex-wrap gap-2 pt-2">
          <Link
            to="/"
            className="h-10 px-4 rounded-[10px] bg-brand-primary hover:bg-brand-hover text-ink-on-dark text-sm font-semibold inline-flex items-center transition-colors"
          >
            Ke Katalog Menu
          </Link>
          <Link
            to="/rekomendasi"
            className="h-10 px-4 rounded-[10px] bg-surface-card border border-border-default hover:bg-surface-subtle text-ink-secondary text-sm font-semibold inline-flex items-center transition-colors"
          >
            Ke Rekomendasi AI
          </Link>
        </nav>
      </div>
    </main>
  )
}

export default KasirPage
