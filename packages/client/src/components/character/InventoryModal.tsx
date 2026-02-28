import { useState } from 'react'
import { useGameStore } from '../../state/game-store'
import { getRarityColor, getRarityName, getItemTypeName, getItemTypeIcon, Item } from '@game/shared/types/item'
import { EquipmentSlot } from '@game/shared/types/character'

interface InventoryModalProps {
  show: boolean
  onClose: () => void
}

type TabType = 'unidentified' | 'identified'
type ViewMode = 'grid' | 'card'

export function InventoryModal({ show, onClose }: InventoryModalProps) {
  const character = useGameStore((state) => state.character)
  const identifyItem = useGameStore((state) => state.identifyItem)
  const identifyAllItems = useGameStore((state) => state.identifyAllItems)
  const equipItemFromInventory = useGameStore((state) => state.equipItemFromInventory)
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<TabType>('unidentified')
  const [viewMode, setViewMode] = useState<ViewMode>('card')

  if (!show || !character) return null

  const unidentifiedItems = character.inventory.filter((i) => !i.identified)
  const identifiedItems = character.inventory.filter((i) => i.identified)
  const totalIdentifyCost = unidentifiedItems.reduce((sum, item) => sum + 10 * item.level, 0)

  const handleIdentify = () => {
    if (!selectedItemId) return

    const item = character.inventory.find((i) => i.id === selectedItemId)
    if (!item) return

    const cost = 10 * item.level
    if (confirm(`${cost} 골드를 지불하고 감정하시겠습니까?`)) {
      identifyItem(selectedItemId)
      setSelectedItemId(null)
    }
  }

  const handleEquip = (item: Item) => {
    const slot = item.type as unknown as EquipmentSlot
    equipItemFromInventory(item.id, slot)
    setSelectedItemId(null)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content inventory-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="inventory-header">
          <h2>인벤토리</h2>
          <button className="close-button" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="inventory-info">
          <div>총 아이템: {character.inventory.length}개</div>
          <div>미감정: {unidentifiedItems.length}개</div>
          <div>골드: {character.gold}</div>
        </div>

        <div className="inventory-tabs">
          <button
            className={`inventory-tab ${activeTab === 'unidentified' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('unidentified')
              setSelectedItemId(null)
            }}
          >
            미감정 ({unidentifiedItems.length})
          </button>
          <button
            className={`inventory-tab ${activeTab === 'identified' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('identified')
              setSelectedItemId(null)
            }}
          >
            감정 완료 ({identifiedItems.length})
          </button>
        </div>

        {/* View Mode Toggle */}
        {activeTab === 'identified' && identifiedItems.length > 0 && (
          <div className="view-mode-toggle">
            <button
              className={`view-mode-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              📦 그리드
            </button>
            <button
              className={`view-mode-btn ${viewMode === 'card' ? 'active' : ''}`}
              onClick={() => setViewMode('card')}
            >
              📋 카드
            </button>
          </div>
        )}

        {activeTab === 'unidentified' && (
          <>
            {unidentifiedItems.length === 0 ? (
              <div className="inventory-empty">
                <p>미감정 아이템이 없습니다</p>
              </div>
            ) : (
              <div className="inventory-list">
                {unidentifiedItems.map((item) => {
                  const cost = 10 * item.level
                  const isSelected = selectedItemId === item.id

                  return (
                    <div
                      key={item.id}
                      className={`inventory-item ${isSelected ? 'selected' : ''}`}
                      onClick={() => setSelectedItemId(item.id)}
                    >
                      <div className="inventory-item-icon">
                        {getItemTypeIcon(item.type)}
                      </div>
                      <div className="inventory-item-content">
                        <div className="inventory-item-header">
                          <span className="inventory-item-type">
                            {getItemTypeName(item.type)}
                          </span>
                          <span
                            className="inventory-item-rarity"
                            style={{ color: getRarityColor(item.rarity) }}
                          >
                            {getRarityName(item.rarity)}
                          </span>
                        </div>
                        <div
                          className="inventory-item-name"
                          style={{ color: getRarityColor(item.rarity) }}
                        >
                          {item.name}
                        </div>
                        <div className="inventory-item-level">Lv {item.level}</div>
                        <div className="inventory-item-cost">감정 비용: {cost} 골드</div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {unidentifiedItems.length > 0 && (
              <div className="inventory-actions">
                {selectedItemId && (
                  <button className="btn-primary" onClick={handleIdentify}>
                    선택한 아이템 감정
                  </button>
                )}
                <button
                  className="btn-secondary"
                  onClick={identifyAllItems}
                  disabled={character.gold < totalIdentifyCost}
                >
                  모두 감정 ({totalIdentifyCost} 골드)
                </button>
              </div>
            )}
          </>
        )}

        {activeTab === 'identified' && (
          <>
            {identifiedItems.length === 0 ? (
              <div className="inventory-empty">
                <p>감정된 아이템이 없습니다</p>
              </div>
            ) : (
              <>
                {/* Grid View */}
                {viewMode === 'grid' && (
                  <div className="inventory-grid">
                    {identifiedItems.map((item) => {
                      const isSelected = selectedItemId === item.id

                      return (
                        <div
                          key={item.id}
                          className={`inventory-grid-item ${isSelected ? 'selected' : ''}`}
                          onClick={() => setSelectedItemId(item.id)}
                          style={{
                            borderColor: getRarityColor(item.rarity),
                          }}
                        >
                          <div className="grid-item-icon">{getItemTypeIcon(item.type)}</div>
                          <div
                            className="grid-item-level"
                            style={{ color: getRarityColor(item.rarity) }}
                          >
                            {item.level}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}

                {/* Card View */}
                {viewMode === 'card' && (
                  <div className="inventory-list">
                    {identifiedItems.map((item) => {
                      const isSelected = selectedItemId === item.id

                      return (
                        <div
                          key={item.id}
                          className={`inventory-item ${isSelected ? 'selected' : ''}`}
                          onClick={() => setSelectedItemId(item.id)}
                        >
                          <div className="inventory-item-icon">
                            {getItemTypeIcon(item.type)}
                          </div>
                          <div className="inventory-item-content">
                            <div className="inventory-item-header">
                              <span className="inventory-item-type">
                                {getItemTypeName(item.type)}
                              </span>
                              <span
                                className="inventory-item-rarity"
                                style={{ color: getRarityColor(item.rarity) }}
                              >
                                {getRarityName(item.rarity)}
                              </span>
                            </div>
                            <div
                              className="inventory-item-name"
                              style={{ color: getRarityColor(item.rarity) }}
                            >
                              {item.name}
                            </div>
                            <div className="inventory-item-level">Lv {item.level}</div>
                            <div className="inventory-item-stats">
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
              </>
            )}

            {selectedItemId && (
              <div className="inventory-actions">
                <button
                  className="btn-primary"
                  onClick={() => {
                    const item = identifiedItems.find((i) => i.id === selectedItemId)
                    if (item) handleEquip(item)
                  }}
                >
                  장착하기
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
