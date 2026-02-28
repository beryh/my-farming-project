import { Character } from '@game/shared/types/character'
import { Encounter, EncounterResult, EncounterType } from '@game/shared/types/encounter'
import { SeededRandom } from '@game/shared/utils/random'
import { simulateBattle } from '../combat/auto-battle'

/**
 * Process encounter and return result
 */
export function processEncounter(
  encounter: Encounter,
  character: Character,
  seed: string
): EncounterResult {
  const rng = new SeededRandom(seed)

  if (encounter.type === EncounterType.MONSTER && encounter.enemy) {
    const battleResult = simulateBattle(character, encounter.enemy, rng)

    const message = battleResult.playerWins
      ? `${encounter.enemy.name}을(를) 처치했습니다! (경험치 +${battleResult.experience}, 골드 +${battleResult.gold})`
      : `${encounter.enemy.name}에게 패배했습니다...`

    return {
      id: encounter.id,
      type: EncounterType.MONSTER,
      timestamp: Date.now(),
      battleResult,
      message,
    }
  }

  if (encounter.type === EncounterType.TREASURE && encounter.treasure) {
    let message = '보물을 발견했습니다! '
    const parts: string[] = []

    if (encounter.treasure.items && encounter.treasure.items.length > 0) {
      parts.push(`아이템 ${encounter.treasure.items.length}개`)
    }
    if (encounter.treasure.gold) {
      parts.push(`골드 ${encounter.treasure.gold}`)
    }
    if (encounter.treasure.experience) {
      parts.push(`경험치 ${encounter.treasure.experience}`)
    }

    message += parts.join(', ')

    return {
      id: encounter.id,
      type: EncounterType.TREASURE,
      timestamp: Date.now(),
      treasure: encounter.treasure,
      message,
    }
  }

  return {
    id: encounter.id,
    type: EncounterType.EMPTY,
    timestamp: Date.now(),
    message: '아무것도 발견하지 못했습니다.',
  }
}
