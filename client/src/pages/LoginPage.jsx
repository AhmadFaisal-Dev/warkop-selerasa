import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { loginStaff } from '../services/api.js'
import { isAuthenticated, setStaffSession } from '../utils/auth.js'

function resolvePostLoginPath(locationState) {
  const from = locationState?.from
  if (
    from &&
    typeof from.pathname === 'string' &&
    from.pathname.startsWith('/') &&
    !from.pathname.startsWith('//') &&
    from.pathname !== '/login'
  ) {
    return `${from.pathname}${from.search || ''}`
  }
  return '/kasir'
}

function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  if (isAuthenticated()) {
    return <Navigate to="/kasir" replace />
  }

  const handleIdentifierChange = (event) => {
    setIdentifier(event.target.value)
    if (errorMessage) setErrorMessage('')
  }

  const handlePasswordChange = (event) => {
    setPassword(event.target.value)
    if (errorMessage) setErrorMessage('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (isSubmitting) return

    const trimmedIdentifier = identifier.trim()
    const hasPassword = password.trim() !== ''

    if (!trimmedIdentifier && !hasPassword) {
      setErrorMessage('Username atau email dan kata sandi wajib diisi.')
      return
    }

    if (!trimmedIdentifier) {
      setErrorMessage('Username atau email wajib diisi.')
      return
    }

    if (!hasPassword) {
      setErrorMessage('Kata sandi wajib diisi.')
      return
    }

    setIsSubmitting(true)
    setErrorMessage('')

    try {
      const response = await loginStaff({
        identifier: trimmedIdentifier,
        password,
      })

      const token = response?.data?.token
      const user = response?.data?.user

      if (response?.status !== 'success' || !token || !user) {
        throw new Error(
          response?.message || 'Sesi login tidak valid dari server.'
        )
      }

      setStaffSession({ token, user })
      navigate(resolvePostLoginPath(location.state), { replace: true })
    } catch (submitError) {
      setErrorMessage(
        submitError instanceof Error
          ? submitError.message
          : 'Gagal masuk ke sistem kasir. Silakan coba lagi.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-surface-base text-ink-primary font-sans flex flex-col items-center justify-center px-4 py-10 gap-5">
      <section
        aria-labelledby="login-heading"
        className="w-full max-w-[440px] bg-surface-card border border-border-default rounded-[20px] p-7 sm:p-8 flex flex-col gap-6"
      >
        {/* Header Brand & Judul */}
        <header className="flex flex-col gap-3">
          <div className="inline-flex items-center gap-2.5 text-brand-primary">
            <span className="w-9 h-9 rounded-[10px] bg-brand-primary text-ink-on-dark flex items-center justify-center shrink-0">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M17 8h1a4 4 0 0 1 0 8h-1" />
                <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
                <line x1="6" y1="2" x2="6" y2="4" />
                <line x1="10" y1="2" x2="10" y2="4" />
                <line x1="14" y1="2" x2="14" y2="4" />
              </svg>
            </span>
            <span className="text-xs font-bold tracking-[0.15em] uppercase text-brand-primary">
              WARKOP SELERASA
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <h1
              id="login-heading"
              className="text-2xl leading-8 font-bold text-ink-primary"
            >
              Masuk ke Sistem Kasir
            </h1>
            <p className="text-sm leading-5 text-ink-secondary">
              Silakan masuk menggunakan akun staf untuk mencatat pesanan dan
              memantau antrean barista.
            </p>
          </div>
        </header>

        {/* Alert Error Kondisional */}
        {errorMessage && (
          <div
            role="alert"
            className="bg-status-danger-bg border border-status-danger-text/30 text-status-danger-text rounded-xl px-4 py-3 text-[13px] font-medium"
          >
            {errorMessage}
          </div>
        )}

        {/* Form Login */}
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="login-identifier"
              className="text-xs font-semibold text-ink-primary"
            >
              Username atau Email
            </label>
            <input
              id="login-identifier"
              type="text"
              autoComplete="username"
              disabled={isSubmitting}
              value={identifier}
              onChange={handleIdentifierChange}
              placeholder="kasir@warkopselerasa.id"
              aria-invalid={Boolean(errorMessage)}
              className={`h-11 rounded-xl bg-surface-base border px-3.5 text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none disabled:opacity-75 ${
                errorMessage
                  ? 'border-status-danger-text focus:border-status-danger-text'
                  : 'border-border-default focus:border-brand-primary'
              }`}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="login-password"
              className="text-xs font-semibold text-ink-primary"
            >
              Kata Sandi
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                disabled={isSubmitting}
                value={password}
                onChange={handlePasswordChange}
                placeholder="Masukkan kata sandi"
                aria-invalid={Boolean(errorMessage)}
                className={`w-full h-11 rounded-xl bg-surface-base border pl-3.5 pr-11 text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none disabled:opacity-75 ${
                  errorMessage
                    ? 'border-status-danger-text focus:border-status-danger-text'
                    : 'border-border-default focus:border-brand-primary'
                }`}
              />
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword
                    ? 'Sembunyikan kata sandi'
                    : 'Tampilkan kata sandi'
                }
                aria-pressed={showPassword}
                className="w-9 h-9 rounded-lg text-ink-secondary hover:text-ink-primary hover:bg-surface-subtle flex items-center justify-center absolute right-1 top-1/2 -translate-y-1/2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {showPassword ? (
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
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                    <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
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
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-1 w-full h-11 rounded-xl bg-brand-primary hover:bg-brand-hover text-ink-on-dark text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Memproses...' : 'Masuk ke POS →'}
          </button>
        </form>

        {/* Kotak Keterangan Bawah */}
        <div className="bg-surface-subtle rounded-[10px] px-4 py-3 flex items-start gap-2.5 text-xs text-ink-secondary leading-relaxed">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="text-brand-primary shrink-0 mt-0.5"
          >
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          <p>Akses terbatas hanya untuk staf operasional Warkop Selerasa.</p>
        </div>
      </section>

      {/* Tautan Kembali di Luar/Bawah Kartu */}
      <Link
        to="/"
        className="text-sm font-medium text-ink-secondary hover:text-brand-primary transition-colors"
      >
        ← Kembali ke Katalog Pelanggan
      </Link>
    </main>
  )
}

export default LoginPage
