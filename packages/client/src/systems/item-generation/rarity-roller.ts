import { ItemRarity } from '@game/shared/types/item'
import { SeededRandom } from '@game/shared/utils/random'

/**
 * Roll item rarity based on probability
 */
export function rollItemRarity(rng: SeededRandom): ItemRarity {
  return rng.weightedChoice(
    [
      ItemRarity.NORMAL,
      ItemRarity.MAGIC,
      ItemRarity.RARE,
      ItemRarity.HERO,
      ItemRarity.LEGENDARY,
      ItemRarity.UNIQUE,
    ],
    [40, 30, 18, 8, 3, 1]
  )
}
