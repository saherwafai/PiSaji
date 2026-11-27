import { BrowserRouter, Route, Routes } from 'react-router-dom'
import LibraryPage from './pages/LibraryPage'
import ItemPage from './pages/ItemPage'
import PresentationView from './components/presentation/PresentationView'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LibraryPage />} />
        <Route path="/item/:id" element={<ItemPage />} />
        <Route path="/present/:id" element={<PresentationView />} />
      </Routes>
    </BrowserRouter>
  )
}
