/**
 * Item rarity tiers
 */
export enum ItemRarity {
  NORMAL = 'normal',          // 40% - 일반 - 회색
  MAGIC = 'magic',            // 30% - 마법 - 파랑
  RARE = 'rare',              // 18% - 희귀 - 노랑
  HERO = 'hero',              // 8% - 영웅 - 보라
  LEGENDARY = 'legendary',    // 3% - 전설 - 오렌지
  UNIQUE = 'unique',          // 1% - 고유 - 청록
}

/**
 * Item type/slot
 */
export enum ItemType {
  WEAPON = 'weapon',
  ARMOR = 'armor',
  HELMET = 'helmet',
  GLOVES = 'gloves',
  BOOTS = 'boots',
  AMULET = 'amulet',
  RING = 'ring',
  SCROLL = 'scroll', // 감정 스크롤
}

/**
 * Affix (prefix/suffix) that adds random stats
 */
export interface Affix {
  id: string
  name: string
  type: 'prefix' | 'suffix'
  stats: ItemStats
}

/**
 * Item stats
 */
export interface ItemStats {
  attack?: number
  defense?: number
  health?: number
  criticalChance?: number
}

/**
 * Game item
 */
export interface Item {
  id: string
  name: string
  type: ItemType
  rarity: ItemRarity
  level: number

  // Base stats from item type and level
  baseStats: ItemStats

  // Random affixes based on rarity
  affixes: Affix[]

  // Calculated total stats (base + affixes)
  stats: ItemStats

  // 감정 여부 (마법 이상은 미감정 상태로 드롭)
  identified: boolean
}

/**
 * Get rarity color for UI
 */
export function getRarityColor(rarity: ItemRarity): string {
  switch (rarity) {
    case ItemRarity.NORMAL:
      return '#9ca3af' // 회색 (가시성 개선)
    case ItemRarity.MAGIC:
      return '#3b82f6' // 파랑
    case ItemRarity.RARE:
      return '#eab308' // 노랑
    case ItemRarity.HERO:
      return '#a855f7' // 보라
    case ItemRarity.LEGENDARY:
      return '#f97316' // 오렌지
    case ItemRarity.UNIQUE:
      return '#14b8a6' // 청록
  }
}

/**
 * Get rarity display name in Korean
 */
export function getRarityName(rarity: ItemRarity): string {
  switch (rarity) {
    case ItemRarity.NORMAL:
      return '일반'
    case ItemRarity.MAGIC:
      return '마법'
    case ItemRarity.RARE:
      return '희귀'
    case ItemRarity.HERO:
      return '영웅'
    case ItemRarity.LEGENDARY:
      return '전설'
    case ItemRarity.UNIQUE:
      return '고유'
  }
}

/**
 * Get item type display name in Korean
 */
export function getItemTypeName(type: ItemType): string {
  switch (type) {
    case ItemType.WEAPON:
      return '무기'
    case ItemType.ARMOR:
      return '갑옷'
    case ItemType.HELMET:
      return '투구'
    case ItemType.GLOVES:
      return '장갑'
    case ItemType.BOOTS:
      return '신발'
    case ItemType.AMULET:
      return '목걸이'
    case ItemType.RING:
      return '반지'
    case ItemType.SCROLL:
      return '스크롤'
  }
}

/**
 * Get item type icon
 */
export function getItemTypeIcon(type: ItemType): string {
  switch (type) {
    case ItemType.WEAPON:
      return '⚔️'
    case ItemType.ARMOR:
      return '🛡️'
    case ItemType.HELMET:
      return '🪖'
    case ItemType.GLOVES:
      return '🧤'
    case ItemType.BOOTS:
      return '👢'
    case ItemType.AMULET:
      return '📿'
    case ItemType.RING:
      return '💍'
    case ItemType.SCROLL:
      return '📜'
  }
}

/**
 * Get number of affixes based on rarity
 */
export function getAffixCount(rarity: ItemRarity): { prefix: number; suffix: number } {
  switch (rarity) {
    case ItemRarity.NORMAL:
      return { prefix: 0, suffix: 0 }
    case ItemRarity.MAGIC:
      return { prefix: 1, suffix: 0 }
    case ItemRarity.RARE:
      return { prefix: 1, suffix: 1 }
    case ItemRarity.HERO:
      return { prefix: 2, suffix: 1 }
    case ItemRarity.LEGENDARY:
      return { prefix: 2, suffix: 2 }
    case ItemRarity.UNIQUE:
      return { prefix: 3, suffix: 3 }
  }
}

/**
 * Check if item requires identification
 */
export function requiresIdentification(rarity: ItemRarity): boolean {
  return rarity !== ItemRarity.NORMAL
}

/**
 * Check if item is identification scroll
 */
export function isIdentificationScroll(item: Item): boolean {
  return item.type === ItemType.SCROLL && item.name.includes('감정')
}
