import { Link, useNavigate } from 'react-router-dom'
import { clearStaffSession } from '../../utils/auth.js'

function KasirSidebar({ activeView, onChangeView, waitingCount }) {
  const navigate = useNavigate()

  const handleLogout = () => {
    clearStaffSession()
    navigate('/login', { replace: true })
  }

  return (
    <aside
      aria-label="Navigasi Kasir"
      className="sticky top-0 h-screen w-[240px] shrink-0 bg-brand-primary pt-7 pb-6 px-5 flex flex-col justify-between gap-5 overflow-y-auto"
    >
      {/* Bagian Atas: Brand & Navigasi */}
      <div className="flex flex-col gap-5">
        {/* Brand Lockup */}
        <header className="flex items-center gap-3 px-1">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="text-ink-on-dark shrink-0"
          >
            <path d="M17 8h1a4 4 0 0 1 0 8h-1" />
            <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
            <line x1="6" y1="2" x2="6" y2="4" />
            <line x1="10" y1="2" x2="10" y2="4" />
            <line x1="14" y1="2" x2="14" y2="4" />
          </svg>
          <div className="flex flex-col">
            <span className="text-[10px] font-medium tracking-[0.15em] uppercase text-ink-on-dark-muted leading-[13px]">
              WARKOP
            </span>
            <span className="text-base font-bold tracking-wide text-ink-on-dark leading-5">
              SELERASA
            </span>
          </div>
        </header>

        {/* Menu Navigasi */}
        <nav aria-label="Menu Utama Kasir" className="flex flex-col gap-2">
          <Link
            to="/kelola-menu"
            aria-current={activeView === 'menu' ? 'page' : undefined}
            className={`h-11 px-3 rounded-[10px] flex items-center gap-3 text-sm transition-colors ${
              activeView === 'menu'
                ? 'bg-sidebar-active text-ink-on-dark font-semibold'
                : 'bg-transparent text-ink-on-dark-muted hover:bg-sidebar-active/50 font-medium'
            }`}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="shrink-0"
            >
              <path d="M3 3h18v18H3z" />
              <path d="M3 9h18M9 21V9" />
            </svg>
            <span className="flex-1">Katalog Menu</span>
          </Link>

          {onChangeView ? (
            <button
              type="button"
              onClick={() => onChangeView('pos')}
              aria-current={activeView === 'pos' ? 'page' : undefined}
              className={`h-11 px-3 rounded-[10px] flex items-center gap-3 text-sm transition-colors text-left ${
                activeView === 'pos'
                  ? 'bg-sidebar-active text-ink-on-dark font-semibold'
                  : 'bg-transparent text-ink-on-dark-muted hover:bg-sidebar-active/50 font-medium'
              }`}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="shrink-0"
              >
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              <span className="flex-1">Kasir POS</span>
            </button>
          ) : (
            <Link
              to="/kasir"
              className="h-11 px-3 rounded-[10px] flex items-center gap-3 text-sm transition-colors text-left bg-transparent text-ink-on-dark-muted hover:bg-sidebar-active/50 font-medium"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="shrink-0"
              >
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              <span className="flex-1">Kasir POS</span>
            </Link>
          )}

          {onChangeView ? (
            <button
              type="button"
              onClick={() => onChangeView('antrean')}
              aria-current={activeView === 'antrean' ? 'page' : undefined}
              className={`h-11 px-3 rounded-[10px] flex items-center gap-3 text-sm transition-colors text-left ${
                activeView === 'antrean'
                  ? 'bg-sidebar-active text-ink-on-dark font-semibold'
                  : 'bg-transparent text-ink-on-dark-muted hover:bg-sidebar-active/50 font-medium'
              }`}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="shrink-0"
              >
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span className="flex-1">Antrean Barista</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                  activeView === 'antrean'
                    ? 'bg-status-warning-bg text-status-warning-text'
                    : 'bg-sidebar-active text-ink-on-dark'
                }`}
              >
                {waitingCount}
              </span>
            </button>
          ) : (
            <Link
              to="/kasir?view=antrean"
              className="h-11 px-3 rounded-[10px] flex items-center gap-3 text-sm transition-colors text-left bg-transparent text-ink-on-dark-muted hover:bg-sidebar-active/50 font-medium"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="shrink-0"
              >
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span className="flex-1">Antrean Barista</span>
            </Link>
          )}
        </nav>
      </div>

      {/* Bagian Bawah: Kartu Status Outlet & Tautan Katalog */}
      <div className="flex flex-col gap-4">
        <section
          aria-label="Status Outlet"
          className="bg-sidebar-card rounded-xl p-4 flex flex-col gap-3"
        >
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="w-2.5 h-2.5 rounded-full bg-status-success-dot shrink-0"
            />
            <span className="text-xs font-semibold text-ink-on-dark">
              Status Outlet: Buka
            </span>
          </div>
          <div className="border-t border-sidebar-divider pt-2.5 flex items-center justify-between text-xs text-ink-on-dark-muted">
            <span>Shift Pagi</span>
            <span className="tabular-nums">08:00–16:00</span>
          </div>
        </section>

        <div className="flex flex-col gap-1">
          <Link
            to="/"
            className="h-10 px-3 rounded-[10px] text-ink-on-dark-muted hover:bg-sidebar-active/50 flex items-center gap-3 text-sm font-medium transition-colors"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="shrink-0"
            >
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            <span>Katalog Pelanggan</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="h-10 px-3 rounded-[10px] text-ink-on-dark-muted hover:bg-sidebar-active/50 flex items-center gap-3 text-sm font-medium transition-colors w-full text-left"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="shrink-0"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span>Keluar</span>
          </button>
        </div>
      </div>
    </aside>
  )
}

export default KasirSidebar
