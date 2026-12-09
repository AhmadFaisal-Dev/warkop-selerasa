import { BrowserRouter, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import KasirPage from './pages/KasirPage.jsx'
import KatalogPage from './pages/KatalogPage.jsx'
import KelolaMenuPage from './pages/KelolaMenuPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RekomendasiPage from './pages/RekomendasiPage.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<KatalogPage />} />
        <Route path="/rekomendasi" element={<RekomendasiPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/kasir"
          element={
            <ProtectedRoute>
              <KasirPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/kelola-menu"
          element={
            <ProtectedRoute>
              <KelolaMenuPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
