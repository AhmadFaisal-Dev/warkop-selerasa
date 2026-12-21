
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMenuRecommendations } from '../services/api.js'
import { formatRupiah } from '../utils/formatRupiah.js'

const MOOD_OPTIONS = [
  {
    id: 'santai',
    label: '☕ Ingin santai',
    prompt: 'santai dan menemani waktu luang',
  },
  {
    id: 'fokus',
    label: '⚡ Butuh fokus',
    prompt: 'butuh fokus dan energi',
  },
  {
    id: 'lapar',
    label: '🍽️ Sedang lapar',
    prompt: 'sedang lapar dan ingin makanan mengenyangkan',
  },
  {
    id: 'manis',
    label: '🍯 Ingin yang manis',
    prompt: 'ingin minuman atau camilan manis',
  },
]

function CupIcon({ className = 'h-8 w-8' }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5 8h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5V8Zm12 2h1a2 2 0 1 1 0 4h-1M8 3v2m4-2v2m4-2v2"
      />
    </svg>
  )
}

function RecommendationCard({ menu }) {
  const [imageFailed, setImageFailed] = useState(!menu.image_url)

  return (
    <article className="overflow-hidden rounded-xl border border-border-default bg-surface-card">
      <div className="flex gap-3 p-3">
        <div className="flex h-[88px] w-[88px] shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface-subtle text-ink-secondary">
          {!imageFailed ? (
            <img
              src={menu.image_url}
              alt={menu.name}
              className="h-full w-full object-cover"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <CupIcon className="h-9 w-9" />
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="mb-1 flex flex-wrap items-center gap-1.5">
            <span className="rounded-[6px] bg-surface-subtle px-2 py-0.5 text-[10px] font-semibold text-ink-secondary">
              {menu.category}
            </span>

            {menu.is_favorite && (
              <span className="rounded-[6px] bg-status-warning-bg px-2 py-0.5 text-[10px] font-semibold text-status-warning-text">
                ★ Favorit
              </span>
            )}
          </div>

          <h3 className="text-sm font-semibold leading-5 text-brand-primary">
            {menu.name}
          </h3>

          <p className="mt-0.5 line-clamp-2 text-[11px] leading-4 text-ink-secondary">
            {menu.description}
          </p>

          <p className="mt-auto pt-1 text-[13px] font-bold tabular-nums text-brand-primary">
            {formatRupiah(menu.price)}
          </p>
        </div>
      </div>

      <div className="border-t border-border-default bg-surface-base px-3 py-2.5">
        <p className="text-[10px] font-bold tracking-[0.1em] text-brand-primary">
          ALASAN REKOMENDASI
        </p>

        <p className="mt-1 text-[12px] leading-[18px] text-ink-secondary">
          {menu.ai_reason}
        </p>
      </div>
    </article>
  )
}

function RecommendationSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="animate-pulse rounded-xl border border-border-default bg-surface-card p-4"
    >
      <div className="flex gap-3">
        <div className="h-[88px] w-[88px] shrink-0 rounded-lg bg-surface-subtle" />

        <div className="flex flex-1 flex-col gap-2 py-1">
          <div className="h-3 w-1/3 rounded bg-surface-subtle" />
          <div className="h-4 w-3/4 rounded bg-surface-subtle" />
          <div className="h-3 w-full rounded bg-surface-subtle" />
          <div className="mt-auto h-4 w-1/2 rounded bg-surface-subtle" />
        </div>
      </div>

      <div className="mt-3 h-3 w-1/3 rounded bg-surface-subtle" />
      <div className="mt-2 h-3 w-full rounded bg-surface-subtle" />
    </div>
  )
}

function RekomendasiPage() {
  const [preference, setPreference] = useState('')
  const [selectedMood, setSelectedMood] = useState('')
  const [recommendations, setRecommendations] = useState([])
  const [assistantMessage, setAssistantMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [hasSearched, setHasSearched] = useState(false)

  const selectedMoodPrompt = useMemo(
    () =>
      MOOD_OPTIONS.find((mood) => mood.id === selectedMood)?.prompt ?? '',
    [selectedMood]
  )

  function resetForm() {
    setPreference('')
    setSelectedMood('')
    setRecommendations([])
    setAssistantMessage('')
    setError('')
    setHasSearched(false)
  }

  async function handleRecommend(event) {
    event.preventDefault()

    const prompt = [preference.trim(), selectedMoodPrompt]
      .filter(Boolean)
      .join('. ')

    if (!prompt) {
      setError(
        'Ceritakan selera atau pilih suasana hati terlebih dahulu.'
      )
      return
    }

    setLoading(true)
    setError('')
    setAssistantMessage('')
    setHasSearched(true)

    try {
      const response = await getMenuRecommendations(prompt)

      if (
        response.status !== 'success' ||
        !Array.isArray(response.data?.recommended_menus)
      ) {
        throw new Error(
          response.message || 'Rekomendasi belum dapat dimuat.'
        )
      }

      const backendMessage =
        typeof response.data?.assistant_message === 'string' &&
        response.data.assistant_message.trim() !== ''
          ? response.data.assistant_message.trim()
          : typeof response.message === 'string' &&
              response.message.trim() !== ''
            ? response.message.trim()
            : ''

      setRecommendations(response.data.recommended_menus)
      setAssistantMessage(backendMessage)
    } catch {
      // Jika rekomendasi gagal, tampilkan menu favorit sebagai alternatif.
      try {
        const fallbackResponse = await getMenuRecommendations('', {
          fallback: true,
        })

        const favorites = fallbackResponse.data.recommended_menus

        setRecommendations(favorites)

        setError(
          favorites.length
            ? 'Asisten AI sedang sibuk—berikut menu favorit pelanggan yang bisa kamu coba.'
            : 'Rekomendasi belum tersedia. Silakan coba lagi sebentar.'
        )
      } catch {
        setRecommendations([])
        setError(
          'Asisten AI sedang sibuk dan menu favorit belum dapat dimuat. Silakan coba lagi.'
        )
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-surface-subtle font-sans text-ink-primary">
      <main className="mx-auto min-h-screen max-w-[430px] bg-surface-base px-4 pb-8">
        <header className="flex items-center gap-3 pb-5 pt-6">
          <Link
            to="/"
            aria-label="Kembali ke katalog menu"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-border-default bg-surface-card text-brand-primary transition-colors hover:bg-surface-subtle"
          >
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m15 18-6-6 6-6M9 12h11"
              />
            </svg>
          </Link>

          <div>
            <p className="text-[10px] font-bold tracking-[0.12em] text-brand-primary">
              WARKOP SELERASA
            </p>

            <h1 className="text-base font-bold text-ink-primary">
              Rekomendasi Menu AI
            </h1>
          </div>
        </header>

        <section aria-labelledby="recommendation-title">
          <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.15em] text-ink-secondary">
            Temukan teman santaimu
          </p>

          <h2
            id="recommendation-title"
            className="font-serif text-[26px] leading-[32px] text-brand-primary"
          >
            Lagi ingin apa hari ini?
          </h2>

          <p className="mt-2 text-[13px] leading-5 text-ink-secondary">
            Ceritakan selera atau suasana hatimu. Kami bantu pilihkan menu
            yang cocok.
          </p>
        </section>

        <form onSubmit={handleRecommend} className="mt-5">
          <section className="rounded-2xl border border-border-default bg-surface-card p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <label
                htmlFor="menu-preference"
                className="text-[13px] font-semibold text-ink-primary"
              >
                Selera atau suasana hati
              </label>

              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold text-ink-secondary underline underline-offset-2 transition-colors hover:text-brand-primary"
              >
                Reset
              </button>
            </div>

            <textarea
              id="menu-preference"
              rows={3}
              value={preference}
              onChange={(event) => setPreference(event.target.value)}
              placeholder="Contoh: ingin minuman dingin yang creamy untuk menemani sore..."
              className="min-h-[88px] w-full resize-y rounded-[10px] border border-border-default bg-surface-base p-3 text-[13px] leading-5 text-ink-primary placeholder:text-ink-muted focus:border-brand-primary focus:outline-none"
            />

            <p className="mb-2 mt-4 text-xs font-semibold text-ink-secondary">
              Pilih suasana hatimu
            </p>

            <div className="flex flex-wrap gap-2">
              {MOOD_OPTIONS.map((mood) => {
                const isSelected = selectedMood === mood.id

                return (
                  <button
                    key={mood.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      setSelectedMood(isSelected ? '' : mood.id)
                    }
                    className={`min-h-9 rounded-full border px-3 text-[11px] font-semibold transition-colors ${
                      isSelected
                        ? 'border-[1.5px] border-brand-primary bg-surface-warm text-brand-primary'
                        : 'border-border-default bg-surface-card text-ink-secondary hover:bg-surface-base'
                    }`}
                  >
                    {mood.label}
                  </button>
                )
              })}
            </div>

            {error && !recommendations.length && (
              <p
                role="alert"
                className="mt-3 text-xs leading-5 text-status-danger-text"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={
                loading || (!preference.trim() && !selectedMood)
              }
              className="mt-5 flex h-11 w-full items-center justify-center rounded-[10px] bg-brand-primary px-5 text-sm font-semibold text-ink-on-dark transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? 'Sedang meracik rekomendasi...'
                : '✨ Cari Rekomendasi'}
            </button>
          </section>
        </form>

        {loading && (
          <section
            aria-label="Memuat rekomendasi"
            className="mt-6 space-y-3"
          >
            <RecommendationSkeleton />
            <RecommendationSkeleton />
          </section>
        )}

        {!loading && hasSearched && recommendations.length > 0 && (
          <section aria-labelledby="results-heading" className="mt-6">
            {error ? (
              <div
                role="status"
                className="mb-3 rounded-xl border border-border-default bg-surface-subtle px-4 py-3 text-[13px] leading-5 text-brand-primary"
              >
                {error}
              </div>
            ) : (
              <p className="mb-3 rounded-xl border border-border-default bg-surface-subtle px-4 py-3 text-[12px] leading-5 text-ink-secondary">
                {assistantMessage ||
                  'Rekomendasi diracik berdasarkan preferensimu.'}
              </p>
            )}

            <div className="mb-3 flex items-baseline justify-between">
              <h2
                id="results-heading"
                className="text-lg font-bold text-ink-primary"
              >
                Pilihan untukmu
              </h2>

              <span className="text-[11px] text-ink-muted">
                {recommendations.length} menu
              </span>
            </div>

            <div className="space-y-3">
              {recommendations.map((menu) => (
                <RecommendationCard key={menu.id} menu={menu} />
              ))}
            </div>
          </section>
        )}

        {!loading &&
          hasSearched &&
          recommendations.length === 0 &&
          !error && (
            <section
              role="status"
              aria-labelledby="empty-results-heading"
              className="mt-6 rounded-2xl border border-border-default bg-surface-card p-6 text-center"
            >
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-surface-subtle text-ink-secondary">
                <CupIcon className="h-6 w-6" />
              </div>

              <h2
                id="empty-results-heading"
                className="text-base font-bold text-ink-primary"
              >
                Belum ada rekomendasi yang pas
              </h2>

              <p className="mt-2 text-[13px] leading-5 text-ink-secondary">
                {assistantMessage ||
                  'Belum ada menu yang cocok dengan preferensi tersebut. Coba ubah kata kunci atau lihat katalog lengkap.'}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex h-10 items-center justify-center rounded-[10px] border border-border-default bg-surface-card px-4 text-xs font-semibold text-ink-secondary transition-colors hover:bg-surface-base"
                >
                  Ubah Preferensi
                </button>

                <Link
                  to="/"
                  className="inline-flex h-10 items-center justify-center rounded-[10px] bg-brand-primary px-4 text-xs font-semibold text-ink-on-dark transition-colors hover:bg-brand-hover"
                >
                  Lihat Katalog Menu
                </Link>
              </div>
            </section>
          )}

        {!loading &&
          hasSearched &&
          recommendations.length === 0 &&
          error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-status-danger-text/30 bg-status-danger-bg px-4 py-3 text-[13px] text-status-danger-text"
            >
              {error}

              <button
                type="button"
                onClick={handleRecommend}
                className="mt-2 block font-semibold underline underline-offset-2"
              >
                Coba Lagi
              </button>
            </div>
          )}
      </main>
    </div>
  )
}

export default RekomendasiPage
