import { describe, expect, it } from 'vitest'
import { shuffle } from '../../components/PlayerSelection/selection'
import { throwAt, type ComputerLevel } from '../../engine/computer'
import { seededRandom } from '../../test/seededRandom'
import { draugarAim } from './aim'
import { draugar } from './draugar'
import { heroTypes } from './heroes'
import type { Length } from './tuning'

const crafts = heroTypes.filter((type) => type !== 'birthfather')

/** Plays seeded games, each with other heroes; players throw as they set. */
function simulate(levels: ComputerLevel[], length: Length, games: number) {
  let won = 0
  let turns = 0
  for (let seed = 1; seed <= games; seed++) {
    const random = seededRandom(seed)
    const heroes = shuffle(crafts, random)
    const slots = levels.map((level, index) => ({
      playerId: `computer-${level}-${index + 1}`,
      options: { hero: heroes[index], level },
    }))
    let state = draugar.init(
      { length, seed: Math.floor(random() * 2 ** 32) },
      slots,
    )
    let darts = 0
    while (!draugar.isOver(state)) {
      if (++darts > 5000) throw new Error(`Game ${seed} never ends`)
      const level = levels[state.current]
      state = draugar.applyDart(
        state,
        throwAt(draugarAim(state), level, random),
      )
      if (state.report?.turn?.escaped === null) turns++
    }
    if (state.outcome === 'won') won++
  }
  return { winRate: won / games, turns: turns / games }
}

const mixed: ComputerLevel[] = ['easy', 'easy', 'medium', 'hard']
const easy = (players: number) => Array<ComputerLevel>(players).fill('easy')

/*
 * At about 40 seconds a turn, 30, 45 and 68 turns are 20, 30 and 45
 * minutes. Computers always aim at what is best, so people win less often.
 */
describe('Ghost game balance', () => {
  it.each([
    { length: 'short', party: mixed, won: 0.9, turns: [22, 34] },
    { length: 'medium', party: mixed, won: 0.85, turns: [38, 52] },
    { length: 'long', party: mixed, won: 0.75, turns: [57, 75] },
    { length: 'long', party: easy(4), won: 0.75, turns: [57, 75] },
  ] as const)('is fair and on time: $length, $party', (expected) => {
    const result = simulate([...expected.party], expected.length, 80)
    expect(result.winRate).toBeGreaterThanOrEqual(expected.won)
    expect(result.turns).toBeGreaterThan(expected.turns[0])
    expect(result.turns).toBeLessThan(expected.turns[1])
  })

  it('can be won and lost by two, on the long journey', () => {
    const { winRate } = simulate(easy(2), 'long', 120)
    expect(winRate).toBeGreaterThanOrEqual(0.6)
    expect(winRate).toBeLessThan(1)
  })

  it.each([1, 6])('always ends with %i', (players) => {
    expect(simulate(easy(players), 'medium', 20).turns).toBeGreaterThan(0)
  })
})
