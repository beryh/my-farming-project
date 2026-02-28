import { useState } from 'react'
import { Item, getRarityColor, getRarityName, getItemTypeIcon, getItemTypeName } from '@game/shared/types/item'
import { EquipmentSlot } from '@game/shared/types/character'

interface EquipmentCompareModalProps {
  show: boolean
  onClose: () => void
  slot: EquipmentSlot
  currentItem: Item | undefined
  availableItems: Item[]
  onEquip: (itemId: string) => void
  onUnequip: () => void
}

export function EquipmentCompareModal({
  show,
  onClose,
  slot,
  currentItem,
  availableItems,
  onEquip,
  onUnequip,
}: EquipmentCompareModalProps) {
  const [selectedItem, setSelectedItem] = useState<Item | null>(null)

  if (!show) return null

  const handleEquipClick = () => {
    if (selectedItem) {
      onEquip(selectedItem.id)
      setSelectedItem(null)
      onClose()
    }
  }

  const handleUnequipClick = () => {
    onUnequip()
    setSelectedItem(null)
    onClose()
  }

  const getStatDiff = (stat: keyof Item['stats']): number => {
    if (!selectedItem || !currentItem) return 0
    const newValue = selectedItem.stats[stat] || 0
    const oldValue = currentItem.stats[stat] || 0
    return newValue - oldValue
  }

  const renderStatComparison = () => {
    if (!selectedItem || !currentItem) return null

    const stats: Array<{ key: keyof Item['stats']; icon: string; label: string }> = [
      { key: 'attack', icon: '⚔️', label: '공격력' },
      { key: 'defense', icon: '🛡️', label: '방어력' },
      { key: 'health', icon: '❤️', label: '체력' },
      { key: 'criticalChance', icon: '⚡', label: '크리티컬' },
    ]

    return (
      <div className="stat-comparison">
        <h4>스탯 비교</h4>
        <div className="stat-comparison-list">
          {stats.map((stat) => {
            const diff = getStatDiff(stat.key)
            if (diff === 0 && !currentItem.stats[stat.key] && !selectedItem.stats[stat.key]) {
              return null
            }

            return (
              <div key={stat.key} className="stat-comparison-item">
                <span className="stat-comparison-icon">{stat.icon}</span>
                <span className="stat-comparison-label">{stat.label}</span>
                <div className="stat-comparison-values">
                  <span className="stat-old">{currentItem.stats[stat.key] || 0}</span>
                  <span className="stat-arrow">→</span>
                  <span className="stat-new">{selectedItem.stats[stat.key] || 0}</span>
                  {diff !== 0 && (
                    <span className={`stat-diff ${diff > 0 ? 'positive' : 'negative'}`}>
                      {diff > 0 ? '+' : ''}{diff}
                      {stat.key === 'criticalChance' ? '%' : ''}
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content equipment-compare-modal" onClick={(e) => e.stopPropagation()}>
        <div className="equipment-compare-header">
          <h2>장비 선택</h2>
          <button className="close-button" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="equipment-compare-slot-info">
          <span className="slot-type">{getItemTypeName(slot as any)}</span>
          {availableItems.length > 0 && (
            <span className="available-count">{availableItems.length}개 보유</span>
          )}
        </div>

        <div className="equipment-compare-content">
          {/* Current Equipment */}
          <div className="equipment-compare-section">
            <h3>현재 장착</h3>
            {currentItem ? (
              <div className="equipment-compare-item current">
                <div className="compare-item-icon">{getItemTypeIcon(currentItem.type)}</div>
                <div className="compare-item-info">
                  <div
                    className="compare-item-name"
                    style={{ color: getRarityColor(currentItem.rarity) }}
                  >
                    {currentItem.name}
                  </div>
                  <div className="compare-item-meta">
                    <span className="compare-item-rarity">
                      {getRarityName(currentItem.rarity)}
                    </span>
                    <span className="compare-item-level">Lv {currentItem.level}</span>
                  </div>
                  <div className="compare-item-stats">
                    {(currentItem.stats.attack || 0) > 0 && (
                      <div>⚔️ +{currentItem.stats.attack}</div>
                    )}
                    {(currentItem.stats.defense || 0) > 0 && (
                      <div>🛡️ +{currentItem.stats.defense}</div>
                    )}
                    {(currentItem.stats.health || 0) > 0 && (
                      <div>❤️ +{currentItem.stats.health}</div>
                    )}
                    {(currentItem.stats.criticalChance || 0) > 0 && (
                      <div>⚡ +{currentItem.stats.criticalChance}%</div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="equipment-compare-empty">장착된 장비 없음</div>
            )}
          </div>

          {/* Available Items */}
          <div className="equipment-compare-section">
            <h3>보유 장비</h3>
            {availableItems.length === 0 ? (
              <div className="equipment-compare-empty">보유한 장비가 없습니다</div>
            ) : (
              <div className="equipment-compare-list">
                {availableItems.map((item) => {
                  const isSelected = selectedItem?.id === item.id

                  return (
                    <div
                      key={item.id}
                      className={`equipment-compare-item ${isSelected ? 'selected' : ''}`}
                      onClick={() => setSelectedItem(item)}
                      style={{
                        borderColor: isSelected ? getRarityColor(item.rarity) : undefined,
                      }}
                    >
                      <div className="compare-item-icon">{getItemTypeIcon(item.type)}</div>
                      <div className="compare-item-info">
                        <div
                          className="compare-item-name"
                          style={{ color: getRarityColor(item.rarity) }}
                        >
                          {item.name}
                        </div>
                        <div className="compare-item-meta">
                          <span className="compare-item-rarity">
                            {getRarityName(item.rarity)}
                          </span>
                          <span className="compare-item-level">Lv {item.level}</span>
                        </div>
                        <div className="compare-item-stats">
                          {(item.stats.attack || 0) > 0 && (
                            <div>⚔️ +{item.stats.attack}</div>
                          )}
                          {(item.stats.defense || 0) > 0 && (
                            <div>🛡️ +{item.stats.defense}</div>
                          )}
                          {(item.stats.health || 0) > 0 && (
                            <div>❤️ +{item.stats.health}</div>
                          )}
                          {(item.stats.criticalChance || 0) > 0 && (
                            <div>⚡ +{item.stats.criticalChance}%</div>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Stat Comparison */}
        {selectedItem && currentItem && renderStatComparison()}

        {/* Actions */}
        <div className="equipment-compare-actions">
          {selectedItem && (
            <button className="btn-primary" onClick={handleEquipClick}>
              장착하기
            </button>
          )}
          {currentItem && (
            <button className="btn-secondary" onClick={handleUnequipClick}>
              장착 해제
            </button>
          )}
          <button className="btn-secondary" onClick={onClose}>
            취소
          </button>
        </div>
      </div>
    </div>
  )
}
