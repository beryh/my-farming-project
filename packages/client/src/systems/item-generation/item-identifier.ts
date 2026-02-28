import { Item } from '@game/shared/types/item'
import { SeededRandom } from '@game/shared/utils/random'

/**
 * Identify an unidentified item
 */
export function identifyItem(item: Item): Item {
  if (item.identified) {
    return item
  }

  // Generate proper name from affixes
  const rng = new SeededRandom(item.id)

  const ITEM_BASE_NAMES: Record<string, string[]> = {
    weapon: ['Sword', 'Axe', 'Mace', 'Dagger', 'Spear'],
    armor: ['Chainmail', 'Plate Armor', 'Leather Armor', 'Brigandine'],
    helmet: ['Helm', 'Cap', 'Crown', 'Circlet'],
    gloves: ['Gauntlets', 'Gloves', 'Mitts'],
    boots: ['Boots', 'Greaves', 'Shoes'],
    amulet: ['Amulet', 'Pendant', 'Talisman'],
    ring: ['Ring', 'Band', 'Loop'],
  }

  const baseName = rng.choice(ITEM_BASE_NAMES[item.type] || ['Item'])
  const prefixNames = item.affixes.filter((a) => a.type === 'prefix').map((a) => a.name)
  const suffixNames = item.affixes.filter((a) => a.type === 'suffix').map((a) => a.name)

  let name = baseName
  if (prefixNames.length > 0) {
    name = `${prefixNames.join(' ')} ${name}`
  }
  if (suffixNames.length > 0) {
    name = `${name} ${suffixNames.join(' ')}`
  }

  return {
    ...item,
    name,
    identified: true,
  }
}
