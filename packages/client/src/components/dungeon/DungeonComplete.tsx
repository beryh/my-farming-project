import { useMemo } from 'react'
import { useGameStore } from '../../state/game-store'
import { getRarityColor, getRarityName, getItemTypeIcon, Item } from '@game/shared/types/item'

export function DungeonComplete() {
  const currentDungeon = useGameStore((state) => state.currentDungeon)
  const character = useGameStore((state) => state.character)
  const exitDungeon = useGameStore((state) => state.exitDungeon)
  const enterDungeon = useGameStore((state) => state.enterDungeon)

  // Calculate rewards from encounter log
  const rewards = useMemo(() => {
    if (!currentDungeon) return { items: [], gold: 0, experience: 0 }

    const items: Item[] = []
    let gold = 0
    let experience = 0

    currentDungeon.encounterLog.forEach((encounter) => {
      // From battle results
      if (encounter.battleResult) {
        if (encounter.battleResult.loot) {
          items.push(...encounter.battleResult.loot)
        }
        gold += encounter.battleResult.gold || 0
        experience += encounter.battleResult.experience || 0
      }

      // From treasure
      if (encounter.treasure) {
        if (encounter.treasure.items) {
          items.push(...encounter.treasure.items)
        }
        gold += encounter.treasure.gold || 0
        experience += encounter.treasure.experience || 0
      }
    })

    return { items, gold, experience }
  }, [currentDungeon])

  if (!currentDungeon || !character) return null

  const handleRestartDungeon = () => {
    const floorNumber = currentDungeon.floorNumber
    exitDungeon()
    // Use setTimeout to ensure state updates properly
    setTimeout(() => {
      enterDungeon(floorNumber)
    }, 0)
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content dungeon-complete-modal">
        <div className="complete-header">
          <h2>🎉 던전 완료!</h2>
          <p>모든 구역을 성공적으로 탐험했습니다</p>
        </div>

        <div className="complete-summary">
          <div className="summary-stat">
            <span className="summary-icon">⚔️</span>
            <span className="summary-label">전투 횟수</span>
            <span className="summary-value">
              {currentDungeon.encounterLog.filter((e) => e.type === 'monster').length}회
            </span>
          </div>
          <div className="summary-stat">
            <span className="summary-icon">💰</span>
            <span className="summary-label">획득 골드</span>
            <span className="summary-value gold">+{rewards.gold}</span>
          </div>
          <div className="summary-stat">
            <span className="summary-icon">⭐</span>
            <span className="summary-label">획득 경험치</span>
            <span className="summary-value exp">+{rewards.experience}</span>
          </div>
          <div className="summary-stat">
            <span className="summary-icon">📦</span>
            <span className="summary-label">획득 아이템</span>
            <span className="summary-value items">{rewards.items.length}개</span>
          </div>
        </div>

        {/* Rewards Section */}
        {rewards.items.length > 0 && (
          <div className="rewards-section">
            <h3>획득한 아이템</h3>
            <div className="rewards-grid">
              {rewards.items.map((item) => (
                <div
                  key={item.id}
                  className="reward-item"
                  style={{
                    borderColor: getRarityColor(item.rarity),
                    boxShadow: `0 0 10px ${getRarityColor(item.rarity)}33`,
                  }}
                >
                  <div className="reward-item-icon">{getItemTypeIcon(item.type)}</div>
                  <div className="reward-item-info">
                    <div
                      className="reward-item-name"
                      style={{ color: getRarityColor(item.rarity) }}
                    >
                      {item.name}
                    </div>
                    <div className="reward-item-meta">
                      <span className="reward-item-rarity">
                        {getRarityName(item.rarity)}
                      </span>
                      <span className="reward-item-level">Lv {item.level}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Current Status */}
        <div className="complete-status">
          <div className="status-item">
            <span className="status-label">남은 체력</span>
            <span className="status-value">
              {character.currentHealth}/{character.maxHealth}
            </span>
          </div>
          <div className="status-item">
            <span className="status-label">현재 골드</span>
            <span className="status-value">{character.gold}</span>
          </div>
          <div className="status-item">
            <span className="status-label">현재 레벨</span>
            <span className="status-value">Lv {character.level}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="complete-actions">
          <button className="btn-primary" onClick={handleRestartDungeon}>
            🔄 다시 탐험
          </button>
          <button className="btn-secondary" onClick={exitDungeon}>
            🏠 귀환
          </button>
        </div>
      </div>
    </div>
  )
}
