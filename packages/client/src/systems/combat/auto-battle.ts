import { Character } from '@game/shared/types/character'
import { Enemy } from '@game/shared/types/dungeon'
import { BattleResult } from '@game/shared/types/encounter'
import { SeededRandom } from '@game/shared/utils/random'
import { generateItem } from '../item-generation/item-generator'

/**
 * Simulate automatic battle between player and enemy
 */
export function simulateBattle(
  character: Character,
  enemy: Enemy,
  rng: SeededRandom
): BattleResult {
  // Calculate damage per turn
  const playerDamage = Math.max(1, character.attack - enemy.defense)
  const enemyDamage = Math.max(1, enemy.attack - character.defense)

  // Calculate turns to kill
  const turnsToKillEnemy = Math.ceil(enemy.health / playerDamage)
  const turnsToKillPlayer = Math.ceil(character.currentHealth / enemyDamage)

  // Apply critical chance bonus (reduces effective turns needed)
  const critBonus = character.criticalChance / 100
  const effectiveTurnsToKillEnemy = Math.ceil(turnsToKillEnemy * (1 - critBonus * 0.3))

  // Determine winner
  const playerWins = effectiveTurnsToKillEnemy < turnsToKillPlayer

  if (playerWins) {
    // Player wins - calculate health lost
    const healthLost = Math.min(
      character.currentHealth - 1,
      enemyDamage * effectiveTurnsToKillEnemy
    )

    // Roll for loot
    const loot = []
    if (rng.rollPercentage(enemy.lootChance)) {
      loot.push(generateItem(enemy.level, rng))
    }

    // Gold drop
    const gold = rng.nextInt(enemy.goldDropMin, enemy.goldDropMax)

    return {
      playerWins: true,
      playerHealthLost: healthLost,
      experience: enemy.experienceValue,
      loot: loot.length > 0 ? loot : undefined,
      gold,
    }
  } else {
    // Player loses
    return {
      playerWins: false,
      playerHealthLost: character.currentHealth,
      experience: 0,
    }
  }
}
