
import { Link, useNavigate } from 'react-router-dom'
import { clearStaffSession } from '../../utils/auth.js'

function KelolaMenuSidebar() {
  const navigate = useNavigate()

  const handleLogout = () => {
    clearStaffSession()
    navigate('/login', { replace: true })
  }

  return (
    <aside
      aria-label="Navigasi Pengelolaan Menu"
      className="sticky top-0 flex h-screen w-[240px] shrink-0 flex-col justify-between gap-5 overflow-y-auto bg-brand-primary px-5 pb-6 pt-7"
    >
      <div className="flex flex-col gap-5">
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
            className="shrink-0 text-ink-on-dark"
          >
            <path d="M17 8h1a4 4 0 0 1 0 8h-1" />
            <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
            <line x1="6" y1="2" x2="6" y2="4" />
            <line x1="10" y1="2" x2="10" y2="4" />
            <line x1="14" y1="2" x2="14" y2="4" />
          </svg>

          <div className="flex flex-col">
            <span className="text-[10px] font-medium uppercase tracking-[0.15em] leading-[13px] text-ink-on-dark-muted">
              WARKOP
            </span>
            <span className="text-base font-bold leading-5 tracking-wide text-ink-on-dark">
              SELERASA
            </span>
          </div>
        </header>

        <nav aria-label="Menu Utama" className="flex flex-col gap-2">
          <Link
            to="/kelola-menu"
            aria-current="page"
            className="flex h-11 items-center gap-3 rounded-[10px] bg-sidebar-active px-3 text-sm font-semibold text-ink-on-dark"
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
            >
              <path d="M3 3h18v18H3z" />
              <path d="M3 9h18M9 21V9" />
            </svg>
            <span>Katalog Menu</span>
          </Link>
        </nav>
      </div>

      <div className="flex flex-col gap-4">
        <section
          aria-label="Status Outlet"
          className="flex flex-col gap-3 rounded-xl bg-sidebar-card p-4"
        >
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 shrink-0 rounded-full bg-status-success-dot"
            />
            <span className="text-xs font-semibold text-ink-on-dark">
              Status Outlet: Buka
            </span>
          </div>

          <div className="flex items-center justify-between border-t border-sidebar-divider pt-2.5 text-xs text-ink-on-dark-muted">
            <span>Shift Pagi</span>
            <span className="tabular-nums">08:00–16:00</span>
          </div>
        </section>

        <div className="flex flex-col gap-1">
          <Link
            to="/"
            className="flex h-10 items-center gap-3 rounded-[10px] px-3 text-sm font-medium text-ink-on-dark-muted transition-colors hover:bg-sidebar-active/50"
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
            className="flex h-10 w-full items-center gap-3 rounded-[10px] px-3 text-left text-sm font-medium text-ink-on-dark-muted transition-colors hover:bg-sidebar-active/50"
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

export default KelolaMenuSidebar
