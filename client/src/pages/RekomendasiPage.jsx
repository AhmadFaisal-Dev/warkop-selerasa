import { Link } from 'react-router-dom'

function RekomendasiPage() {
  return (
    <main className="min-h-screen bg-surface-base text-ink-primary font-sans p-6">
      <div className="max-w-[430px] mx-auto flex flex-col gap-4">
        <h1 className="font-serif text-[27px] leading-[30px]">
          Rekomendasi Menu AI
        </h1>
        <p className="text-sm text-ink-secondary">
          Kerangka halaman asisten rekomendasi menu Warkop Selerasa.
        </p>
        <nav className="flex flex-wrap gap-2 pt-2">
          <Link
            to="/"
            className="h-10 px-4 rounded-[10px] bg-brand-primary hover:bg-brand-hover text-ink-on-dark text-sm font-semibold inline-flex items-center transition-colors"
          >
            Ke Katalog Menu
          </Link>
          <Link
            to="/kasir"
            className="h-10 px-4 rounded-[10px] bg-surface-card border border-border-default hover:bg-surface-subtle text-ink-secondary text-sm font-semibold inline-flex items-center transition-colors"
          >
            Ke Halaman Kasir
          </Link>
        </nav>
      </div>
    </main>
  )
}

export default RekomendasiPage
