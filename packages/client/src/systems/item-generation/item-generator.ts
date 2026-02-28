import { nanoid } from 'nanoid'
import { Item, ItemType, ItemRarity, ItemStats, getAffixCount, requiresIdentification, getItemTypeName } from '@game/shared/types/item'
import { SeededRandom } from '@game/shared/utils/random'
import { rollItemRarity } from './rarity-roller'
import { generateAffixes } from './affix-generator'

const ITEM_TYPE_BASE_STATS: Record<Exclude<ItemType, ItemType.SCROLL>, (level: number) => ItemStats> = {
  [ItemType.WEAPON]: (level) => ({
    attack: Math.floor(10 + level * 5),
  }),
  [ItemType.ARMOR]: (level) => ({
    defense: Math.floor(8 + level * 4),
    health: Math.floor(20 + level * 5),
  }),
  [ItemType.HELMET]: (level) => ({
    defense: Math.floor(5 + level * 2),
    health: Math.floor(15 + level * 3),
  }),
  [ItemType.GLOVES]: (level) => ({
    attack: Math.floor(3 + level * 2),
    defense: Math.floor(3 + level * 2),
  }),
  [ItemType.BOOTS]: (level) => ({
    defense: Math.floor(4 + level * 2),
    health: Math.floor(10 + level * 2),
  }),
  [ItemType.AMULET]: (level) => ({
    health: Math.floor(25 + level * 5),
    criticalChance: Math.floor(2 + level * 0.5),
  }),
  [ItemType.RING]: (level) => ({
    attack: Math.floor(5 + level * 2),
    criticalChance: Math.floor(3 + level * 0.5),
  }),
}

const ITEM_TYPE_NAMES: Record<Exclude<ItemType, ItemType.SCROLL>, string[]> = {
  [ItemType.WEAPON]: ['Sword', 'Axe', 'Mace', 'Dagger', 'Spear'],
  [ItemType.ARMOR]: ['Chainmail', 'Plate Armor', 'Leather Armor', 'Brigandine'],
  [ItemType.HELMET]: ['Helm', 'Cap', 'Crown', 'Circlet'],
  [ItemType.GLOVES]: ['Gauntlets', 'Gloves', 'Mitts'],
  [ItemType.BOOTS]: ['Boots', 'Greaves', 'Shoes'],
  [ItemType.AMULET]: ['Amulet', 'Pendant', 'Talisman'],
  [ItemType.RING]: ['Ring', 'Band', 'Loop'],
}

/**
 * Generate random item
 */
export function generateItem(itemLevel: number, rng: SeededRandom): Item {
  // Roll rarity
  const rarity = rollItemRarity(rng)

  // Choose item type (exclude SCROLL)
  const equipmentTypes = Object.values(ItemType).filter(t => t !== ItemType.SCROLL)
  const type = rng.choice(equipmentTypes) as Exclude<ItemType, ItemType.SCROLL>

  // Get base stats
  const baseStats = ITEM_TYPE_BASE_STATS[type](itemLevel)

  // Generate affixes based on rarity
  const { prefix, suffix } = getAffixCount(rarity)
  const affixes = generateAffixes(prefix, suffix, itemLevel, rng)

  // Calculate total stats
  const totalStats: ItemStats = { ...baseStats }
  affixes.forEach((affix) => {
    if (affix.stats.attack) {
      totalStats.attack = (totalStats.attack || 0) + affix.stats.attack
    }
    if (affix.stats.defense) {
      totalStats.defense = (totalStats.defense || 0) + affix.stats.defense
    }
    if (affix.stats.health) {
      totalStats.health = (totalStats.health || 0) + affix.stats.health
    }
    if (affix.stats.criticalChance) {
      totalStats.criticalChance = (totalStats.criticalChance || 0) + affix.stats.criticalChance
    }
  })

  // Check if needs identification
  const needsId = requiresIdentification(rarity)
  const identified = !needsId

  // Generate name
  let name: string
  if (!identified) {
    // 미감정 아이템
    name = `미감정 ${getItemTypeName(type)}`
  } else {
    // 감정된 아이템 (일반 등급)
    const baseName = rng.choice(ITEM_TYPE_NAMES[type])
    const prefixNames = affixes.filter((a) => a.type === 'prefix').map((a) => a.name)
    const suffixNames = affixes.filter((a) => a.type === 'suffix').map((a) => a.name)

    name = baseName
    if (prefixNames.length > 0) {
      name = `${prefixNames.join(' ')} ${name}`
    }
    if (suffixNames.length > 0) {
      name = `${name} ${suffixNames.join(' ')}`
    }
  }

  return {
    id: nanoid(),
    name,
    type,
    rarity,
    level: itemLevel,
    baseStats,
    affixes,
    stats: totalStats,
    identified,
  }
}

/**
 * Create identification scroll
 */
export function createIdentificationScroll(): Item {
  return {
    id: nanoid(),
    name: '감정 스크롤',
    type: ItemType.SCROLL,
    rarity: ItemRarity.NORMAL,
    level: 1,
    baseStats: {},
    affixes: [],
    stats: {},
    identified: true,
  }
}
