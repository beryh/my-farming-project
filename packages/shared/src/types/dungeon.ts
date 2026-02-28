/**
 * Dungeon floor configuration
 */
export interface DungeonFloor {
  level: number
  name: string
  requiredLevel: number
  totalSteps: number

  // Encounter probabilities
  monsterChance: number
  treasureChance: number
  emptyChance: number
}

/**
 * Enemy/Monster
 */
export interface Enemy {
  id: string
  name: string
  level: number

  // Combat stats
  health: number
  attack: number
  defense: number

  // Rewards
  experienceValue: number
  goldDropMin: number
  goldDropMax: number

  // Loot table
  lootChance: number
}

/**
 * Get dungeon configuration for level range
 */
export function getDungeonFloor(level: number): DungeonFloor {
  const floorLevel = Math.floor((level - 1) / 10) * 10 + 1
  const tier = Math.floor((level - 1) / 10) + 1

  return {
    level: floorLevel,
    name: `던전 ${tier}구역 (Lv ${floorLevel}-${floorLevel + 9})`,
    requiredLevel: floorLevel,
    totalSteps: 10 + tier * 2, // Increases with tier
    monsterChance: 50,
    treasureChance: 30,
    emptyChance: 20,
  }
}

/**
 * Generate enemy stats based on level
 */
export function generateEnemyStats(level: number, seed: number): {
  health: number
  attack: number
  defense: number
} {
  // Use seed for variation
  const variance = ((seed % 20) - 10) / 100 // ±10% variance

  const baseHealth = 50 + level * 15
  const baseAttack = 5 + level * 3
  const baseDefense = 3 + level * 2

  return {
    health: Math.floor(baseHealth * (1 + variance)),
    attack: Math.floor(baseAttack * (1 + variance)),
    defense: Math.floor(baseDefense * (1 + variance)),
  }
}
