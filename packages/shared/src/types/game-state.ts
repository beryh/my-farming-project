import { Character } from './character'
import { EncounterResult } from './encounter'
import { Item } from './item'

/**
 * Game phases
 */
export enum GamePhase {
  MENU = 'menu',
  DUNGEON_SELECT = 'dungeon_select',
  IN_DUNGEON = 'in_dungeon',
  DUNGEON_COMPLETE = 'dungeon_complete',
  DEATH = 'death',
}

/**
 * Current dungeon progress
 */
export interface DungeonProgress {
  floorNumber: number
  stepsCompleted: number
  totalSteps: number
  encounterLog: EncounterResult[]
}

/**
 * Pending reward for user choice
 */
export interface PendingReward {
  type: 'loot' | 'treasure'
  items: Item[]
}

/**
 * Main game state
 */
export interface GameState {
  // Current phase
  phase: GamePhase

  // Player character
  character: Character | null

  // Current dungeon session
  currentDungeon: DungeonProgress | null

  // UI state
  showRewardModal: boolean
  pendingReward: PendingReward | null

  // Last action point recovery time (for daily reset)
  lastActionPointRecovery: string | null
}
