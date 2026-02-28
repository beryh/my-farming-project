import { useState } from 'react'
import { useGameStore } from '../../state/game-store'
import { InventoryModal } from './InventoryModal'

export function CharacterInfoPanel() {
  const character = useGameStore((state) => state.character)
  const [showInventory, setShowInventory] = useState(false)

  if (!character) return null

  const unidentifiedCount = character.inventory.filter((i) => !i.identified).length
  const healthPercent = (character.currentHealth / character.maxHealth) * 100

  return (
    <div className="character-info-panel">
      <div className="character-panel-header">
        <h3>{character.name}</h3>
        <span className="character-level">Lv {character.level}</span>
      </div>

      <div className="character-panel-stats">
        <div className="stat-row">
          <span className="stat-label">HP</span>
          <div className="stat-bar">
            <div
              className="stat-bar-fill health"
              style={{ width: `${healthPercent}%` }}
            />
            <span className="stat-value">
              {character.currentHealth} / {character.maxHealth}
            </span>
          </div>
        </div>

        <div className="stat-row">
          <span className="stat-label">AP</span>
          <div className="stat-bar">
            <div
              className="stat-bar-fill action"
              style={{
                width: `${(character.actionPoints / character.maxActionPoints) * 100}%`,
              }}
            />
            <span className="stat-value">
              {character.actionPoints} / {character.maxActionPoints}
            </span>
          </div>
        </div>

        <div className="stat-row">
          <span className="stat-label">EXP</span>
          <div className="stat-bar">
            <div
              className="stat-bar-fill exp"
              style={{
                width: `${(character.experience / character.experienceToNextLevel) * 100}%`,
              }}
            />
            <span className="stat-value">
              {character.experience} / {character.experienceToNextLevel}
            </span>
          </div>
        </div>
      </div>

      <div className="character-panel-combat-stats">
        <div className="combat-stat">
          <span className="combat-stat-label">⚔️ 공격력</span>
          <span className="combat-stat-value">{character.attack}</span>
        </div>
        <div className="combat-stat">
          <span className="combat-stat-label">🛡️ 방어력</span>
          <span className="combat-stat-value">{character.defense}</span>
        </div>
        <div className="combat-stat">
          <span className="combat-stat-label">💰 골드</span>
          <span className="combat-stat-value">{character.gold}</span>
        </div>
        <div className="combat-stat">
          <span className="combat-stat-label">⚡ 크리티컬</span>
          <span className="combat-stat-value">{character.criticalChance}%</span>
        </div>
      </div>

      <button
        className="inventory-panel-button"
        onClick={() => setShowInventory(true)}
      >
        📦 인벤토리 {unidentifiedCount > 0 && `(미감정 ${unidentifiedCount})`}
      </button>

      <InventoryModal show={showInventory} onClose={() => setShowInventory(false)} />
    </div>
  )
}
