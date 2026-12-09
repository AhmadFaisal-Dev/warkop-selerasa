
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import KasirPage from './pages/KasirPage.jsx'
import KatalogPage from './pages/KatalogPage.jsx'
import RekomendasiPage from './pages/RekomendasiPage.jsx'
import KelolaMenuPage from './pages/KelolaMenuPage.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<KatalogPage />} />
        <Route path="/rekomendasi" element={<RekomendasiPage />} />
        <Route path="/kasir" element={<KasirPage />} />
        <Route path="/kelola-menu" element={<KelolaMenuPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
