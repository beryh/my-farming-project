/**
 * Seeded random number generator
 * Uses a simple LCG (Linear Congruential Generator) algorithm
 */
export class SeededRandom {
  private seed: number

  constructor(seed: string | number) {
    this.seed = typeof seed === 'string' ? this.hashString(seed) : seed
  }

  private hashString(str: string): number {
    let hash = 0
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i)
      hash = (hash << 5) - hash + char
      hash = hash & hash // Convert to 32bit integer
    }
    return Math.abs(hash)
  }

  /**
   * Generate next random number between 0 and 1
   */
  next(): number {
    this.seed = (this.seed * 9301 + 49297) % 233280
    return this.seed / 233280
  }

  /**
   * Generate random integer between min (inclusive) and max (inclusive)
   */
  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min
  }

  /**
   * Generate random float between min and max
   */
  nextFloat(min: number, max: number): number {
    return this.next() * (max - min) + min
  }

  /**
   * Choose random item from array
   */
  choice<T>(array: T[]): T {
    return array[this.nextInt(0, array.length - 1)]
  }

  /**
   * Weighted random choice
   * @param items - Array of items to choose from
   * @param weights - Array of weights (higher = more likely)
   * @returns Selected item
   */
  weightedChoice<T>(items: T[], weights: number[]): T {
    if (items.length !== weights.length) {
      throw new Error('Items and weights must have same length')
    }

    const totalWeight = weights.reduce((sum, weight) => sum + weight, 0)
    let random = this.next() * totalWeight

    for (let i = 0; i < items.length; i++) {
      random -= weights[i]
      if (random <= 0) {
        return items[i]
      }
    }

    return items[items.length - 1]
  }

  /**
   * Roll percentage (0-100)
   * @returns true if roll succeeds
   */
  rollPercentage(chance: number): boolean {
    return this.next() * 100 < chance
  }

  /**
   * Shuffle array (Fisher-Yates algorithm)
   */
  shuffle<T>(array: T[]): T[] {
    const result = [...array]
    for (let i = result.length - 1; i > 0; i--) {
      const j = this.nextInt(0, i)
      ;[result[i], result[j]] = [result[j], result[i]]
    }
    return result
  }
}
