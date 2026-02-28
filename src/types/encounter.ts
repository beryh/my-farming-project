import { Enemy } from './dungeon'
import { Item } from './item'

/**
 * Types of encounters in dungeon
 */
export enum EncounterType {
  MONSTER = 'monster',
  TREASURE = 'treasure',
  EMPTY = 'empty',
}

/**
 * Treasure contents
 */
export interface Treasure {
  items?: Item[]
  gold?: number
  materials?: Record<string, number>
  experience?: number
}

/**
 * Dungeon encounter
 */
export interface Encounter {
  id: string
  type: EncounterType

  // Monster encounter
  enemy?: Enemy

  // Treasure encounter
  treasure?: Treasure
}

/**
 * Battle result
 */
export interface BattleResult {
  playerWins: boolean
  playerHealthLost: number
  experience: number
  loot?: Item[]
  gold?: number
}

/**
 * Encounter result after processing
 */
export interface EncounterResult {
  id: string
  type: EncounterType
  timestamp: number

  // Monster encounter result
  battleResult?: BattleResult

  // Treasure result
  treasure?: Treasure

  // Message to display
  message: string
}
