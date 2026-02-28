import { useGameStore } from '../../state/game-store'

export function DeathScreen() {
  const returnToMenu = useGameStore((state) => state.returnToMenu)

  return (
    <div className="menu-container">
      <div className="menu-card death-screen">
        <h2>💀 전사했습니다...</h2>
        <p className="death-message">
          던전에서 패배했습니다.
          <br />
          획득한 보상을 모두 잃었습니다.
        </p>
        <button className="btn-primary" onClick={returnToMenu}>
          메인 메뉴로
        </button>
      </div>
    </div>
  )
}
