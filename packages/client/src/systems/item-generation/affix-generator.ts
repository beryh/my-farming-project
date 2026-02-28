import { nanoid } from 'nanoid'
import { Affix, ItemStats } from '@game/shared/types/item'
import { SeededRandom } from '@game/shared/utils/random'

const PREFIX_NAMES: Array<{ name: string; stats: Partial<ItemStats> }> = [
  { name: 'Sharp', stats: { attack: 5 } },
  { name: 'Heavy', stats: { attack: 8, defense: -2 } },
  { name: 'Sturdy', stats: { defense: 5 } },
  { name: 'Fortified', stats: { defense: 8, health: 20 } },
  { name: 'Vigorous', stats: { health: 50 } },
  { name: 'Deadly', stats: { attack: 3, criticalChance: 5 } },
]

const SUFFIX_NAMES: Array<{ name: string; stats: Partial<ItemStats> }> = [
  { name: 'of Power', stats: { attack: 7 } },
  { name: 'of Defense', stats: { defense: 6 } },
  { name: 'of Vitality', stats: { health: 40 } },
  { name: 'of Precision', stats: { criticalChance: 8 } },
  { name: 'of the Bear', stats: { health: 30, defense: 3 } },
  { name: 'of the Hawk', stats: { attack: 4, criticalChance: 3 } },
]

/**
 * Generate random affix
 */
export function generateAffix(
  type: 'prefix' | 'suffix',
  itemLevel: number,
  rng: SeededRandom
): Affix {
  const pool = type === 'prefix' ? PREFIX_NAMES : SUFFIX_NAMES
  const template = rng.choice(pool)

  // Scale stats with item level
  const levelMultiplier = 1 + itemLevel * 0.1

  const stats: ItemStats = {}
  if (template.stats.attack) {
    stats.attack = Math.floor(template.stats.attack * levelMultiplier)
  }
  if (template.stats.defense) {
    stats.defense = Math.floor(template.stats.defense * levelMultiplier)
  }
  if (template.stats.health) {
    stats.health = Math.floor(template.stats.health * levelMultiplier)
  }
  if (template.stats.criticalChance) {
    stats.criticalChance = Math.floor(template.stats.criticalChance * levelMultiplier)
  }

  return {
    id: nanoid(),
    name: template.name,
    type,
    stats,
  }
}

/**
 * Generate multiple affixes
 */
export function generateAffixes(
  prefixCount: number,
  suffixCount: number,
  itemLevel: number,
  rng: SeededRandom
): Affix[] {
  const affixes: Affix[] = []

  for (let i = 0; i < prefixCount; i++) {
    affixes.push(generateAffix('prefix', itemLevel, rng))
  }

  for (let i = 0; i < suffixCount; i++) {
    affixes.push(generateAffix('suffix', itemLevel, rng))
  }

  return affixes
}
