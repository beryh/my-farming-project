import { useGameStore } from '../../state/game-store'
import { getRarityColor, getRarityName, getItemTypeName } from '@game/shared/types/item'
import { EquipmentSlot } from '@game/shared/types/character'

const ITEM_TYPE_TO_SLOT: Record<string, EquipmentSlot> = {
  weapon: EquipmentSlot.WEAPON,
  armor: EquipmentSlot.ARMOR,
  helmet: EquipmentSlot.HELMET,
  gloves: EquipmentSlot.GLOVES,
  boots: EquipmentSlot.BOOTS,
  amulet: EquipmentSlot.AMULET,
  ring: EquipmentSlot.RING1,
}

export function RewardModal() {
  const showRewardModal = useGameStore((state) => state.showRewardModal)
  const pendingReward = useGameStore((state) => state.pendingReward)
  const equipItem = useGameStore((state) => state.equipItem)
  const storeItem = useGameStore((state) => state.storeItem)
  const discardItem = useGameStore((state) => state.discardItem)
  const closeRewardModal = useGameStore((state) => state.closeRewardModal)

  if (!showRewardModal || !pendingReward || pendingReward.items.length === 0) {
    return null
  }

  const currentItem = pendingReward.items[0]

  return (
    <div className="modal-overlay" onClick={closeRewardModal}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>아이템 획득!</h2>

        <div className="item-display">
          <div className="item-type-badge">
            {getItemTypeName(currentItem.type)}
          </div>
          <div
            className="item-name"
            style={{ color: getRarityColor(currentItem.rarity) }}
          >
            {currentItem.name}
          </div>
          <div className="item-level">레벨 {currentItem.level}</div>

          {!currentItem.identified ? (
            <div className="unidentified-notice">
              <p>⚠️ 미감정 아이템</p>
              <p className="unidentified-hint">
                마을에서 감정하거나 감정 스크롤을 사용하세요
              </p>
            </div>
          ) : (
            <div className="item-stats">
              {currentItem.stats.attack && (
                <div className="item-stat">
                  ⚔️ 공격력: +{currentItem.stats.attack}
                </div>
              )}
              {currentItem.stats.defense && (
                <div className="item-stat">
                  🛡️ 방어력: +{currentItem.stats.defense}
                </div>
              )}
              {currentItem.stats.health && (
                <div className="item-stat">
                  ❤️ 체력: +{currentItem.stats.health}
                </div>
              )}
              {currentItem.stats.criticalChance && (
                <div className="item-stat">
                  ⚡ 크리티컬: +{currentItem.stats.criticalChance}%
                </div>
              )}
            </div>
          )}

          {currentItem.identified && currentItem.affixes.length > 0 && (
            <div className="item-affixes">
              {currentItem.affixes.map((affix) => (
                <div key={affix.id} className="affix">
                  {affix.name}
                </div>
              ))}
            </div>
          )}

          <div className="item-rarity-badge" style={{
            color: getRarityColor(currentItem.rarity),
            borderColor: getRarityColor(currentItem.rarity)
          }}>
            {getRarityName(currentItem.rarity)}
          </div>
        </div>

        <div className="modal-actions">
          <button
            className="btn-primary"
            onClick={() =>
              equipItem(currentItem.id, ITEM_TYPE_TO_SLOT[currentItem.type])
            }
          >
            장착
          </button>
          <button
            className="btn-secondary"
            onClick={() => storeItem(currentItem.id)}
          >
            보관
          </button>
          <button
            className="btn-danger"
            onClick={() => discardItem(currentItem.id)}
          >
            버림
          </button>
        </div>

        {pendingReward.items.length > 1 && (
          <div className="items-remaining">
            남은 아이템: {pendingReward.items.length}개
          </div>
        )}
      </div>
    </div>
  )
}
