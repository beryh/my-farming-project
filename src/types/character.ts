import { Item } from './item'

/**
 * Character base stats
 */
export interface Stats {
  strength: number      // STR - affects attack damage
  dexterity: number     // DEX - affects critical chance
  vitality: number      // VIT - affects health
  intelligence: number  // INT - affects mana/special abilities
}

/**
 * Derived combat stats calculated from base stats
 */
export interface DerivedStats {
  maxHealth: number
  attack: number
  defense: number
  criticalChance: number
}

/**
 * Equipment slots
 */
export enum EquipmentSlot {
  WEAPON = 'weapon',
  ARMOR = 'armor',
  HELMET = 'helmet',
  GLOVES = 'gloves',
  BOOTS = 'boots',
  AMULET = 'amulet',
  RING1 = 'ring1',
  RING2 = 'ring2',
}

/**
 * Player character
 */
export interface Character {
  id: string
  name: string
  level: number
  experience: number
  experienceToNextLevel: number

  // Base stats
  stats: Stats

  // Derived stats
  maxHealth: number
  currentHealth: number
  attack: number
  defense: number
  criticalChance: number

  // Equipment
  equipment: Partial<Record<EquipmentSlot, Item>>
  inventory: Item[]

  // Action points (energy system)
  actionPoints: number
  maxActionPoints: number

  // Progress
  gold: number
  materials: Record<string, number>
}

/**
 * Calculate experience required for next level
 * Uses exponential curve
 */
export function getExperienceForLevel(level: number): number {
  return Math.floor(100 * Math.pow(1.5, level - 1))
}

/**
 * Calculate derived stats from base stats and equipment
 */
export function calculateDerivedStats(
  baseStats: Stats,
  equipment: Partial<Record<EquipmentSlot, Item>>
): DerivedStats {
  let totalAttack = 0
  let totalDefense = 0
  let totalHealth = 0
  let totalCritChance = 0

  // Add equipment bonuses
  Object.values(equipment).forEach((item) => {
    if (item) {
      totalAttack += item.stats.attack || 0
      totalDefense += item.stats.defense || 0
      totalHealth += item.stats.health || 0
      totalCritChance += item.stats.criticalChance || 0
    }
  })

  return {
    maxHealth: Math.floor(baseStats.vitality * 10 + totalHealth),
    attack: Math.floor(baseStats.strength * 2 + baseStats.dexterity + totalAttack),
    defense: Math.floor(baseStats.vitality + baseStats.strength * 0.5 + totalDefense),
    criticalChance: Math.min(
      50,
      Math.floor(baseStats.dexterity * 0.5 + totalCritChance)
    ),
  }
}
