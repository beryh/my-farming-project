import { Character } from '@game/shared/types/character'

export const ACTION_POINTS_CONFIG = {
  MAX: 200,
  PER_STEP: 5,
  RECOVER_HOUR: 0, // Midnight
}

/**
 * Check if character can perform action
 */
export function canPerformAction(character: Character): boolean {
  return character.actionPoints >= ACTION_POINTS_CONFIG.PER_STEP
}

/**
 * Consume action points
 */
export function consumeActionPoints(character: Character): Character {
  return {
    ...character,
    actionPoints: character.actionPoints - ACTION_POINTS_CONFIG.PER_STEP,
  }
}

/**
 * Recover action points to maximum
 */
export function recoverActionPoints(character: Character): Character {
  return {
    ...character,
    actionPoints: character.maxActionPoints,
  }
}

/**
 * Check if it's a new day and action points should be recovered
 */
export function shouldRecoverActionPoints(lastRecoveryDate: string | null): boolean {
  if (!lastRecoveryDate) return true

  const now = new Date()
  const last = new Date(lastRecoveryDate)

  // Check if it's a different day
  return (
    now.getFullYear() !== last.getFullYear() ||
    now.getMonth() !== last.getMonth() ||
    now.getDate() !== last.getDate()
  )
}

/**
 * Get current date string for recovery tracking
 */
export function getCurrentDateString(): string {
  return new Date().toISOString().split('T')[0]
}
