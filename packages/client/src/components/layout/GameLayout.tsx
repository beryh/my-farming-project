import { useGameStore } from '../../state/game-store'
import { GamePhase } from '@game/shared/types/game-state'
import { MainMenu } from '../menus/MainMenu'
import { DungeonSelect } from '../dungeon/DungeonSelect'
import { DungeonProgress } from '../dungeon/DungeonProgress'
import { DungeonComplete } from '../dungeon/DungeonComplete'
import { DeathScreen } from '../menus/DeathScreen'
import { RewardModal } from '../rewards/RewardModal'
import { EquipmentPanel } from '../character/EquipmentPanel'
import { EquipmentButton } from '../character/EquipmentButton'

export function GameLayout() {
  const phase = useGameStore((state) => state.phase)
  const character = useGameStore((state) => state.character)

  const showEquipmentPanel =
    character && phase !== GamePhase.MENU && phase !== GamePhase.DEATH

  return (
    <div className="game-container">
      <header className="game-header">
        <h1>⚔️ 던전 파밍</h1>
      </header>

      <div className={`game-content ${showEquipmentPanel ? 'with-equipment' : ''}`}>
        <main className="game-main">
          {phase === GamePhase.MENU && <MainMenu />}
          {phase === GamePhase.DUNGEON_SELECT && <DungeonSelect />}
          {phase === GamePhase.IN_DUNGEON && <DungeonProgress />}
          {phase === GamePhase.DUNGEON_COMPLETE && <DungeonComplete />}
          {phase === GamePhase.DEATH && <DeathScreen />}

          {showEquipmentPanel && <EquipmentButton />}
        </main>

        {showEquipmentPanel && (
          <aside className="game-sidebar">
            <EquipmentPanel />
          </aside>
        )}
      </div>

      <RewardModal />
    </div>
  )
}
