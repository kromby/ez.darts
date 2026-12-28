import { describe, expect, it } from 'vitest'
import { mixSeed, seededRandom } from './random'

describe('seededRandom', () => {
  it('gives the same numbers for the same seed, from 0 up to 1', () => {
    const first = seededRandom(42)
    const second = seededRandom(42)
    const numbers = Array.from({ length: 1000 }, first)
    expect(numbers).toEqual(Array.from({ length: 1000 }, second))
    expect(Math.min(...numbers)).toBeGreaterThanOrEqual(0)
    expect(Math.max(...numbers)).toBeLessThan(1)
    expect(seededRandom(43)()).not.toBe(seededRandom(42)())
  })
})

describe('mixSeed', () => {
  it('tells apart what it is made of, and in which order', () => {
    expect(mixSeed(1, 2, 3)).toBe(mixSeed(1, 2, 3))
    expect(mixSeed(1, 2)).not.toBe(mixSeed(2, 1))
    const seeds = new Set<number>()
    for (let game = 0; game < 50; game++) {
      for (let dart = 0; dart < 50; dart++) seeds.add(mixSeed(game, dart))
    }
    expect(seeds.size).toBe(2500)
  })
})
