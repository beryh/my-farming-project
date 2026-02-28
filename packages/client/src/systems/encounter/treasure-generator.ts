import { Treasure } from '@game/shared/types/encounter'
import { SeededRandom } from '@game/shared/utils/random'
import { generateItem } from '../item-generation/item-generator'

/**
 * Generate treasure based on dungeon level
 */
export function generateTreasure(level: number, rng: SeededRandom): Treasure {
  const treasureType = rng.weightedChoice(
    ['item', 'gold', 'experience', 'mixed'],
    [40, 30, 10, 20]
  )

  const treasure: Treasure = {}

  if (treasureType === 'item' || treasureType === 'mixed') {
    treasure.items = [generateItem(level, rng)]
  }

  if (treasureType === 'gold' || treasureType === 'mixed') {
    treasure.gold = rng.nextInt(10 + level * 5, 30 + level * 10)
  }

  if (treasureType === 'experience') {
    treasure.experience = Math.floor(50 + level * 20)
  }

  return treasure
}
