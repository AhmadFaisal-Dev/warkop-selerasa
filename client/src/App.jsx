import { BrowserRouter, Route, Routes } from 'react-router-dom'
import KasirPage from './pages/KasirPage.jsx'
import KatalogPage from './pages/KatalogPage.jsx'
import RekomendasiPage from './pages/RekomendasiPage.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<KatalogPage />} />
        <Route path="/rekomendasi" element={<RekomendasiPage />} />
        <Route path="/kasir" element={<KasirPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
