import { nanoid } from 'nanoid'
import {
  Character,
  Stats,
  getExperienceForLevel,
  calculateDerivedStats,
  EquipmentSlot,
} from '@game/shared/types/character'

/**
 * Create new player character
 */
export function createCharacter(name: string): Character {
  const baseStats: Stats = {
    strength: 10,
    dexterity: 8,
    vitality: 12,
    intelligence: 6,
  }

  const equipment: Partial<Record<EquipmentSlot, never>> = {}
  const derivedStats = calculateDerivedStats(baseStats, equipment)

  return {
    id: nanoid(),
    name,
    level: 1,
    experience: 0,
    experienceToNextLevel: getExperienceForLevel(1),

    stats: baseStats,

    maxHealth: derivedStats.maxHealth,
    currentHealth: derivedStats.maxHealth,
    attack: derivedStats.attack,
    defense: derivedStats.defense,
    criticalChance: derivedStats.criticalChance,

    equipment,
    inventory: [],

    actionPoints: 200,
    maxActionPoints: 200,

    gold: 0,
    materials: {},
  }
}

/**
 * Level up character
 */
export function levelUpCharacter(character: Character): Character {
  const newLevel = character.level + 1

  // Increase base stats
  const newStats: Stats = {
    strength: character.stats.strength + 2,
    dexterity: character.stats.dexterity + 1,
    vitality: character.stats.vitality + 2,
    intelligence: character.stats.intelligence + 1,
  }

  const derivedStats = calculateDerivedStats(newStats, character.equipment)

  return {
    ...character,
    level: newLevel,
    experience: character.experience - character.experienceToNextLevel,
    experienceToNextLevel: getExperienceForLevel(newLevel),
    stats: newStats,
    maxHealth: derivedStats.maxHealth,
    currentHealth: Math.min(character.currentHealth + 50, derivedStats.maxHealth),
    attack: derivedStats.attack,
    defense: derivedStats.defense,
    criticalChance: derivedStats.criticalChance,
  }
}
