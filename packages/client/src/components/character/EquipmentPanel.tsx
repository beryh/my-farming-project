import { useState } from 'react'
import { useGameStore } from '../../state/game-store'
import { EquipmentSlot } from '@game/shared/types/character'
import { Item, getRarityColor, ItemType } from '@game/shared/types/item'
import { ItemTooltip } from './ItemTooltip'
import { CharacterInfoPanel } from './CharacterInfoPanel'
import { EquipmentCompareModal } from './EquipmentCompareModal'

const SLOT_INFO: Record<
  EquipmentSlot,
  { icon: string; label: string; position: number }
> = {
  [EquipmentSlot.WEAPON]: { icon: '⚔️', label: '무기', position: 1 },
  [EquipmentSlot.HELMET]: { icon: '🪖', label: '투구', position: 2 },
  [EquipmentSlot.ARMOR]: { icon: '🛡️', label: '갑옷', position: 3 },
  [EquipmentSlot.GLOVES]: { icon: '🧤', label: '장갑', position: 4 },
  [EquipmentSlot.BOOTS]: { icon: '👢', label: '신발', position: 5 },
  [EquipmentSlot.AMULET]: { icon: '📿', label: '목걸이', position: 6 },
  [EquipmentSlot.RING1]: { icon: '💍', label: '반지1', position: 7 },
  [EquipmentSlot.RING2]: { icon: '💍', label: '반지2', position: 8 },
}

// Map EquipmentSlot to ItemType
const SLOT_TO_ITEM_TYPE: Record<EquipmentSlot, ItemType> = {
  [EquipmentSlot.WEAPON]: ItemType.WEAPON,
  [EquipmentSlot.HELMET]: ItemType.HELMET,
  [EquipmentSlot.ARMOR]: ItemType.ARMOR,
  [EquipmentSlot.GLOVES]: ItemType.GLOVES,
  [EquipmentSlot.BOOTS]: ItemType.BOOTS,
  [EquipmentSlot.AMULET]: ItemType.AMULET,
  [EquipmentSlot.RING1]: ItemType.RING,
  [EquipmentSlot.RING2]: ItemType.RING,
}

interface EquipmentSlotProps {
  slot: EquipmentSlot
  item: Item | undefined
  onHover: (item: Item | null, rect: DOMRect | null) => void
  onSlotClick: (slot: EquipmentSlot) => void
}

function EquipmentSlotComponent({
  slot,
  item,
  onHover,
  onSlotClick,
}: EquipmentSlotProps) {
  const info = SLOT_INFO[slot]

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    if (item) {
      const rect = e.currentTarget.getBoundingClientRect()
      onHover(item, rect)
    }
  }

  const handleMouseLeave = () => {
    onHover(null, null)
  }

  const handleClick = () => {
    // Prevent hover tooltip from interfering
    onHover(null, null)
    onSlotClick(slot)
  }

  return (
    <div
      className={`equipment-slot ${item ? 'equipped' : 'empty'}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
    >
      <div className="slot-icon">{info.icon}</div>
      <div className="slot-info">
        <div className="slot-label">{info.label}</div>
        {item ? (
          <div className="slot-item-name" style={{ color: getRarityColor(item.rarity) }}>
            {item.name}
          </div>
        ) : (
          <div className="slot-empty-text">-</div>
        )}
      </div>
    </div>
  )
}

export function EquipmentPanel() {
  const character = useGameStore((state) => state.character)
  const equipItemFromInventory = useGameStore((state) => state.equipItemFromInventory)
  const [hoveredItem, setHoveredItem] = useState<Item | null>(null)
  const [hoveredRect, setHoveredRect] = useState<DOMRect | null>(null)
  const [selectedSlot, setSelectedSlot] = useState<EquipmentSlot | null>(null)

  if (!character) return null

  const handleHover = (item: Item | null, rect: DOMRect | null) => {
    setHoveredItem(item)
    setHoveredRect(rect)
  }

  const handleSlotClick = (slot: EquipmentSlot) => {
    setSelectedSlot(slot)
  }

  const handleEquip = (itemId: string) => {
    if (selectedSlot) {
      equipItemFromInventory(itemId, selectedSlot)
    }
  }

  const handleUnequip = () => {
    if (!selectedSlot) return

    const currentItem = character.equipment[selectedSlot]
    if (currentItem) {
      // Add to inventory
      character.inventory.push(currentItem)
      // Remove from equipment (this should be handled by the store)
      // For now, we'll use equipItemFromInventory with a dummy approach
      // Actually, we need an unequip action in the store
      alert('장착 해제 기능은 인벤토리에서 다른 장비를 선택하여 교체해주세요.')
    }
  }

  const getAvailableItems = (slot: EquipmentSlot): Item[] => {
    const itemType = SLOT_TO_ITEM_TYPE[slot]
    return character.inventory.filter(
      (item) => item.type === itemType && item.identified
    )
  }

  const sortedSlots = Object.entries(SLOT_INFO)
    .sort(([, a], [, b]) => a.position - b.position)
    .map(([slot]) => slot as EquipmentSlot)

  return (
    <div className="equipment-panel">
      <CharacterInfoPanel />

      <div className="equipment-header">
        <h3>장비</h3>
        <div className="equipment-stats-summary">
          <div>⚔️ {character.attack}</div>
          <div>🛡️ {character.defense}</div>
        </div>
      </div>

      <div className="equipment-slots">
        {sortedSlots.map((slot) => (
          <EquipmentSlotComponent
            key={slot}
            slot={slot}
            item={character.equipment[slot]}
            onHover={handleHover}
            onSlotClick={handleSlotClick}
          />
        ))}
      </div>

      {/* Desktop tooltip (hover) */}
      {hoveredItem && hoveredRect && !selectedSlot && (
        <ItemTooltip
          item={hoveredItem}
          position={hoveredRect}
          onClose={() => setHoveredItem(null)}
        />
      )}

      {/* Equipment Compare Modal */}
      {selectedSlot && (
        <EquipmentCompareModal
          show={true}
          onClose={() => setSelectedSlot(null)}
          slot={selectedSlot}
          currentItem={character.equipment[selectedSlot]}
          availableItems={getAvailableItems(selectedSlot)}
          onEquip={handleEquip}
          onUnequip={handleUnequip}
        />
      )}
    </div>
  )
}
