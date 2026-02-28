import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { GameState, GamePhase } from '@game/shared/types/game-state'
import { EquipmentSlot, calculateDerivedStats } from '@game/shared/types/character'
import { EncounterType } from '@game/shared/types/encounter'
import { createCharacter, levelUpCharacter } from '../systems/character/character-factory'
import { generateEncounter } from '../systems/encounter/encounter-generator'
import { processEncounter } from '../systems/encounter/encounter-processor'
import {
  canPerformAction,
  consumeActionPoints,
  recoverActionPoints,
  shouldRecoverActionPoints,
  getCurrentDateString,
} from '../systems/action-points/action-manager'
import { identifyItem as identifyItemUtil } from '../systems/item-generation/item-identifier'
import { gameApi } from '../api/game-api'

interface GameActions {
  // Game lifecycle
  startNewGame: (characterName: string) => Promise<void>
  loadCharacter: (character: any) => void
  saveCharacter: () => Promise<void>
  returnToMenu: () => void

  // Dungeon actions
  enterDungeon: (floorNumber: number) => void
  stepDungeon: () => void
  exitDungeon: () => void

  // Item management
  equipItem: (itemId: string, slot: EquipmentSlot) => void
  equipItemFromInventory: (itemId: string, slot: EquipmentSlot) => void
  discardItem: (itemId: string) => void
  storeItem: (itemId: string) => void
  closeRewardModal: () => void
  identifyItem: (itemId: string) => void
  identifyAllItems: () => void

  // Action points
  checkAndRecoverActionPoints: () => void
}

const initialState: GameState = {
  phase: GamePhase.MENU,
  character: null,
  currentDungeon: null,
  showRewardModal: false,
  pendingReward: null,
  lastActionPointRecovery: null,
}

export const useGameStore = create<GameState & GameActions>()(
  immer((set) => ({
    ...initialState,

    startNewGame: async (characterName: string) => {
      try {
        // Call API to create character
        const character = await gameApi.createCharacter(characterName)

        // Update state with API response
        set((state) => {
          state.character = character
          state.phase = GamePhase.DUNGEON_SELECT
          state.lastActionPointRecovery = getCurrentDateString()
        })
      } catch (error) {
        console.error('Failed to create character:', error)
        alert('캐릭터 생성에 실패했습니다. 다시 시도해주세요.')
      }
    },

    loadCharacter: (character: any) => {
      set((state) => {
        state.character = character
        state.phase = GamePhase.DUNGEON_SELECT
        state.lastActionPointRecovery = getCurrentDateString()
      })
    },

    saveCharacter: async () => {
      const state = useGameStore.getState()
      if (!state.character) return

      try {
        await gameApi.updateCharacter(state.character.id, state.character)
      } catch (error) {
        console.error('Failed to save character:', error)
      }
    },

    returnToMenu: () => {
      set((state) => {
        state.phase = GamePhase.MENU
        state.character = null
        state.currentDungeon = null
      })
    },

    enterDungeon: (floorNumber: number) => {
      set((state) => {
        if (!state.character) return

        if (!canPerformAction(state.character)) {
          alert('행동력이 부족합니다!')
          return
        }

        state.currentDungeon = {
          floorNumber,
          stepsCompleted: 0,
          totalSteps: 10 + Math.floor(floorNumber / 10) * 2,
          encounterLog: [],
        }
        state.phase = GamePhase.IN_DUNGEON
      })
    },

    stepDungeon: () => {
      set((state) => {
        if (!state.character || !state.currentDungeon) return

        if (!canPerformAction(state.character)) {
          alert('행동력이 부족합니다!')
          return
        }

        // Consume action points
        state.character = consumeActionPoints(state.character)

        // Generate encounter
        const seed = `${state.character.id}-${Date.now()}`
        const encounter = generateEncounter(state.currentDungeon.floorNumber, seed)

        // Process encounter
        const result = processEncounter(encounter, state.character, seed)

        // Add to log
        state.currentDungeon.encounterLog.push(result)
        state.currentDungeon.stepsCompleted += 1

        // Handle monster encounter
        if (result.type === EncounterType.MONSTER && result.battleResult) {
          if (result.battleResult.playerWins) {
            // Player wins - apply damage and rewards
            state.character.currentHealth = Math.max(
              0,
              state.character.currentHealth - result.battleResult.playerHealthLost
            )
            state.character.experience += result.battleResult.experience
            state.character.gold += result.battleResult.gold || 0

            // Check for level up
            while (
              state.character.experience >= state.character.experienceToNextLevel
            ) {
              state.character = levelUpCharacter(state.character)
            }

            // Add loot to inventory automatically
            if (result.battleResult.loot && result.battleResult.loot.length > 0) {
              state.character.inventory.push(...result.battleResult.loot)
            }
          } else {
            // Player loses - game over
            state.phase = GamePhase.DEATH
            state.currentDungeon = null
            return
          }
        }

        // Handle treasure encounter
        if (result.type === EncounterType.TREASURE && result.treasure) {
          if (result.treasure.gold) {
            state.character.gold += result.treasure.gold
          }
          if (result.treasure.experience) {
            state.character.experience += result.treasure.experience

            while (
              state.character.experience >= state.character.experienceToNextLevel
            ) {
              state.character = levelUpCharacter(state.character)
            }
          }
          if (result.treasure.items && result.treasure.items.length > 0) {
            state.character.inventory.push(...result.treasure.items)
          }
        }

        // Check for dungeon completion
        if (
          state.currentDungeon.stepsCompleted >= state.currentDungeon.totalSteps
        ) {
          state.phase = GamePhase.DUNGEON_COMPLETE
        }
      })
      // Auto-save after step
      useGameStore.getState().saveCharacter()
    },

    exitDungeon: () => {
      set((state) => {
        state.currentDungeon = null
        state.phase = GamePhase.DUNGEON_SELECT
      })
      // Auto-save on dungeon exit
      useGameStore.getState().saveCharacter()
    },

    equipItem: (itemId: string, slot: EquipmentSlot) => {
      set((state) => {
        if (!state.character || !state.pendingReward) return

        const item = state.pendingReward.items.find((i) => i.id === itemId)
        if (!item) return

        // Cannot equip unidentified items
        if (!item.identified) {
          alert('미감정 아이템은 장착할 수 없습니다!')
          return
        }

        // Unequip old item and add to inventory
        if (state.character.equipment[slot]) {
          state.character.inventory.push(state.character.equipment[slot]!)
        }

        // Equip new item
        state.character.equipment[slot] = item

        // Recalculate stats
        const derivedStats = calculateDerivedStats(
          state.character.stats,
          state.character.equipment
        )
        state.character.maxHealth = derivedStats.maxHealth
        state.character.attack = derivedStats.attack
        state.character.defense = derivedStats.defense
        state.character.criticalChance = derivedStats.criticalChance

        // Remove item from pending reward
        state.pendingReward.items = state.pendingReward.items.filter(
          (i) => i.id !== itemId
        )

        // Close modal if no more items
        if (state.pendingReward.items.length === 0) {
          state.showRewardModal = false
          state.pendingReward = null
        }
      })
    },

    equipItemFromInventory: (itemId: string, slot: EquipmentSlot) => {
      set((state) => {
        if (!state.character) return

        const itemIndex = state.character.inventory.findIndex((i) => i.id === itemId)
        if (itemIndex === -1) return

        const item = state.character.inventory[itemIndex]

        // Cannot equip unidentified items
        if (!item.identified) {
          alert('미감정 아이템은 장착할 수 없습니다!')
          return
        }

        // Unequip old item and add to inventory
        if (state.character.equipment[slot]) {
          state.character.inventory.push(state.character.equipment[slot]!)
        }

        // Remove item from inventory
        state.character.inventory.splice(itemIndex, 1)

        // Equip new item
        state.character.equipment[slot] = item

        // Recalculate stats
        const derivedStats = calculateDerivedStats(
          state.character.stats,
          state.character.equipment
        )
        state.character.maxHealth = derivedStats.maxHealth
        state.character.attack = derivedStats.attack
        state.character.defense = derivedStats.defense
        state.character.criticalChance = derivedStats.criticalChance
      })
      // Auto-save after equipment change
      useGameStore.getState().saveCharacter()
    },

    discardItem: (itemId: string) => {
      set((state) => {
        if (!state.pendingReward) return

        state.pendingReward.items = state.pendingReward.items.filter(
          (i) => i.id !== itemId
        )

        if (state.pendingReward.items.length === 0) {
          state.showRewardModal = false
          state.pendingReward = null
        }
      })
    },

    storeItem: (itemId: string) => {
      set((state) => {
        if (!state.character || !state.pendingReward) return

        const item = state.pendingReward.items.find((i) => i.id === itemId)
        if (!item) return

        state.character.inventory.push(item)

        state.pendingReward.items = state.pendingReward.items.filter(
          (i) => i.id !== itemId
        )

        if (state.pendingReward.items.length === 0) {
          state.showRewardModal = false
          state.pendingReward = null
        }
      })
    },

    closeRewardModal: () => {
      set((state) => {
        state.showRewardModal = false
        state.pendingReward = null
      })
    },

    identifyItem: (itemId: string) => {
      set((state) => {
        if (!state.character) return

        // Find item in inventory
        const itemIndex = state.character.inventory.findIndex((i) => i.id === itemId)
        if (itemIndex === -1) return

        const item = state.character.inventory[itemIndex]
        if (item.identified) return

        // Check gold (10 * item level)
        const cost = 10 * item.level
        if (state.character.gold < cost) {
          alert(`골드가 부족합니다! 필요: ${cost}`)
          return
        }

        // Deduct gold and identify
        state.character.gold -= cost
        state.character.inventory[itemIndex] = identifyItemUtil(item)
      })
    },

    identifyAllItems: () => {
      set((state) => {
        if (!state.character) return

        const unidentifiedItems = state.character.inventory.filter((i) => !i.identified)
        if (unidentifiedItems.length === 0) {
          alert('감정할 아이템이 없습니다!')
          return
        }

        // Calculate total cost
        const totalCost = unidentifiedItems.reduce((sum, item) => sum + 10 * item.level, 0)
        if (state.character.gold < totalCost) {
          alert(`골드가 부족합니다! 필요: ${totalCost}, 보유: ${state.character.gold}`)
          return
        }

        // Deduct gold
        state.character.gold -= totalCost

        // Identify all items
        state.character.inventory = state.character.inventory.map((item) =>
          item.identified ? item : identifyItemUtil(item)
        )
      })
    },

    checkAndRecoverActionPoints: () => {
      set((state) => {
        if (!state.character) return

        if (shouldRecoverActionPoints(state.lastActionPointRecovery)) {
          state.character = recoverActionPoints(state.character)
          state.lastActionPointRecovery = getCurrentDateString()
        }
      })
    },
  }))
)
