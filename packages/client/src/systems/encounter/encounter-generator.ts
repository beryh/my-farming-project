import { nanoid } from 'nanoid'
import { Encounter, EncounterType } from '@game/shared/types/encounter'
import { SeededRandom } from '@game/shared/utils/random'
import { generateEnemy } from './enemy-generator'
import { generateTreasure } from './treasure-generator'

/**
 * Generate random encounter based on dungeon level
 */
export function generateEncounter(
  dungeonLevel: number,
  seed: string
): Encounter {
  const rng = new SeededRandom(seed)

  // Probability weights (can be adjusted based on dungeon level)
  const encounterType = rng.weightedChoice(
    [EncounterType.MONSTER, EncounterType.TREASURE, EncounterType.EMPTY],
    [50, 30, 20]
  )

  if (encounterType === EncounterType.MONSTER) {
    return {
      id: nanoid(),
      type: EncounterType.MONSTER,
      enemy: generateEnemy(dungeonLevel, rng),
    }
  }

  if (encounterType === EncounterType.TREASURE) {
    return {
      id: nanoid(),
      type: EncounterType.TREASURE,
      treasure: generateTreasure(dungeonLevel, rng),
    }
  }

  return {
    id: nanoid(),
    type: EncounterType.EMPTY,
  }
}
