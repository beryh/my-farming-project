import { EncounterResult, EncounterType } from '@game/shared/types/encounter'
import { getRarityColor, getRarityName } from '@game/shared/types/item'

interface EncounterLogProps {
  encounters: EncounterResult[]
}

export function EncounterLog({ encounters }: EncounterLogProps) {
  if (encounters.length === 0) {
    return (
      <div className="encounter-log">
        <div className="encounter-empty">던전을 탐험해보세요!</div>
      </div>
    )
  }

  return (
    <div className="encounter-log">
      <h3>전투 기록</h3>
      <div className="encounter-list">
        {encounters.slice().reverse().map((encounter) => {
          // Collect items from both loot and treasure
          const items = [
            ...(encounter.battleResult?.loot || []),
            ...(encounter.treasure?.items || []),
          ]

          return (
            <div
              key={encounter.id}
              className={`encounter-item ${encounter.type}`}
            >
              <div className="encounter-icon">
                {encounter.type === EncounterType.MONSTER && '⚔️'}
                {encounter.type === EncounterType.TREASURE && '💎'}
                {encounter.type === EncounterType.EMPTY && '🚶'}
              </div>
              <div className="encounter-content">
                <div className="encounter-message">{encounter.message}</div>
                {encounter.battleResult && !encounter.battleResult.playerWins && (
                  <div className="encounter-defeat">패배!</div>
                )}

                {/* Item drops with rarity effects */}
                {items.length > 0 && (
                  <div className="encounter-items">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className={`item-drop item-drop-${item.rarity}`}
                        style={{
                          borderColor: getRarityColor(item.rarity),
                          boxShadow: `0 0 10px ${getRarityColor(item.rarity)}33`,
                        }}
                      >
                        <span
                          className="item-drop-name"
                          style={{ color: getRarityColor(item.rarity) }}
                        >
                          📦 {item.name}
                        </span>
                        <span className="item-drop-rarity">
                          ({getRarityName(item.rarity)})
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
