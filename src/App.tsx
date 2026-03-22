import { AnimatePresence } from 'framer-motion'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'

import { ScrollToTop } from './components/chrome/ScrollToTop'
import { TopBar } from './components/chrome/TopBar'
import { WarpOverlay } from './components/transition/WarpOverlay'
import { HomePage } from './pages/HomePage'
import { HubPage } from './pages/HubPage'
import { GameMenuPage } from './pages/GameMenuPage'
import { GamePlayPage } from './pages/GamePlayPage'
import { ArcadeStoreProvider } from './state/ArcadeStore'

function AppRoutes() {
  const location = useLocation()

  return (
    <>
      <ScrollToTop />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<HomePage />} />
          <Route path="/hub" element={<HubPage />} />
          <Route path="/game/:id/menu" element={<GameMenuPage />} />
          <Route path="/game/:id/play" element={<GamePlayPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </>
  )
}

function App() {
  return (
    <ArcadeStoreProvider>
      <div className="app-shell">
        <TopBar />
        <AppRoutes />
      </div>
      <WarpOverlay />
    </ArcadeStoreProvider>
  )
}

export default App
