import { useEffect } from 'react'
import { GameLayout } from './components/layout/GameLayout'
import { useGameStore } from './state/game-store'

function App() {
  const checkAndRecoverActionPoints = useGameStore(
    (state) => state.checkAndRecoverActionPoints
  )

  // Check for action point recovery on mount
  useEffect(() => {
    checkAndRecoverActionPoints()
  }, [checkAndRecoverActionPoints])

  return <GameLayout />
}

export default App
