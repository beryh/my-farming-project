import { nanoid } from 'nanoid'
import { Enemy } from '@game/shared/types/dungeon'
import { SeededRandom } from '@game/shared/utils/random'

const ENEMY_NAMES = [
  'Goblin',
  'Skeleton',
  'Zombie',
  'Spider',
  'Wolf',
  'Orc',
  'Bandit',
  'Ghost',
  'Slime',
  'Rat',
]

const ENEMY_PREFIXES = [
  'Weak',
  'Common',
  'Strong',
  'Elite',
  'Veteran',
  'Champion',
]

/**
 * Generate enemy based on dungeon level
 */
export function generateEnemy(level: number, rng: SeededRandom): Enemy {
  const baseName = rng.choice(ENEMY_NAMES)
  const prefix = level > 5 ? rng.choice(ENEMY_PREFIXES) : ''
  const name = prefix ? `${prefix} ${baseName}` : baseName

  // Stats scale with level
  const healthBase = 50 + level * 15
  const attackBase = 5 + level * 3
  const defenseBase = 3 + level * 2

  // Add ±20% variance
  const variance = rng.nextFloat(0.8, 1.2)

  const health = Math.floor(healthBase * variance)
  const attack = Math.floor(attackBase * variance)
  const defense = Math.floor(defenseBase * variance)

  // Experience and gold rewards
  const experienceValue = Math.floor(20 + level * 10)
  const goldDropMin = Math.floor(5 + level * 2)
  const goldDropMax = Math.floor(15 + level * 5)

  // Loot chance increases slightly with level
  const lootChance = Math.min(50, 20 + level * 2)

  return {
    id: nanoid(),
    name,
    level,
    health,
    attack,
    defense,
    experienceValue,
    goldDropMin,
    goldDropMax,
    lootChance,
  }
}
