import { Item, getRarityColor, getRarityName, getItemTypeName } from '@game/shared/types/item'

interface ItemTooltipProps {
  item: Item
  position: DOMRect | null
  onClose: () => void
}

export function ItemTooltip({ item, position }: ItemTooltipProps) {
  const style: React.CSSProperties = position
    ? {
        position: 'fixed',
        left: `${position.left}px`,
        top: `${position.bottom + 10}px`,
        zIndex: 1000,
      }
    : {}

  return (
    <div className="item-tooltip" style={style}>
      <div className="tooltip-header">
        <div className="tooltip-item-type">{getItemTypeName(item.type)}</div>
        <div
          className="tooltip-item-name"
          style={{ color: getRarityColor(item.rarity) }}
        >
          {item.name}
        </div>
        <div className="tooltip-item-level">레벨 {item.level}</div>
      </div>

      {!item.identified ? (
        <div className="tooltip-unidentified">
          <p>⚠️ 미감정 아이템</p>
          <p>감정이 필요합니다</p>
        </div>
      ) : (
        <div className="tooltip-stats">
          {item.stats.attack !== undefined && item.stats.attack > 0 && (
            <div className="tooltip-stat">
              <span className="stat-icon">⚔️</span>
              <span className="stat-name">공격력</span>
              <span className="stat-value">+{item.stats.attack}</span>
            </div>
          )}
          {item.stats.defense !== undefined && item.stats.defense > 0 && (
            <div className="tooltip-stat">
              <span className="stat-icon">🛡️</span>
              <span className="stat-name">방어력</span>
              <span className="stat-value">+{item.stats.defense}</span>
            </div>
          )}
          {item.stats.health !== undefined && item.stats.health > 0 && (
            <div className="tooltip-stat">
              <span className="stat-icon">❤️</span>
              <span className="stat-name">체력</span>
              <span className="stat-value">+{item.stats.health}</span>
            </div>
          )}
          {item.stats.criticalChance !== undefined &&
            item.stats.criticalChance > 0 && (
              <div className="tooltip-stat">
                <span className="stat-icon">⚡</span>
                <span className="stat-name">크리티컬</span>
                <span className="stat-value">+{item.stats.criticalChance}%</span>
              </div>
            )}
        </div>
      )}

      {item.identified && item.affixes.length > 0 && (
        <div className="tooltip-affixes">
          <div className="tooltip-section-title">접사</div>
          {item.affixes.map((affix) => (
            <div key={affix.id} className="tooltip-affix">
              {affix.name}
            </div>
          ))}
        </div>
      )}

      <div className="tooltip-rarity" style={{ color: getRarityColor(item.rarity) }}>
        {getRarityName(item.rarity)}
      </div>
    </div>
  )
}
