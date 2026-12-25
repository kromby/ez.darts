import { describe, expect, it } from 'vitest'
import { throwAt, type ComputerLevel } from '../../engine/computer'
import type { PlayerSlot } from '../../engine/game'
import { seededRandom } from '../../test/seededRandom'
import { sagaAim } from './aim'
import type { Falling, Role } from './rules'
import { drawFoes, saga } from './saga'
import type { Minutes } from './tuning'

const roles: Role[] = ['berserker', 'healer', 'shield', 'wizard']
const party: PlayerSlot[] = roles.map((role) => ({
  playerId: role,
  options: { role },
}))

/** Plays seeded games with a party of one of each role. */
function simulate(
  minutes: Minutes,
  level: ComputerLevel,
  games: number,
  falling: Falling = 'draugur',
) {
  let won = 0
  let turns = 0
  let falls = 0
  for (let seed = 1; seed <= games; seed++) {
    const random = seededRandom(seed)
    const foes = drawFoes(seed % 2 === 0, random)
    let state = saga.init({ minutes, falling, foes }, party)
    let darts = 0
    while (!saga.isOver(state)) {
      if (++darts > 5000) throw new Error(`Game ${seed} never ends`)
      state = saga.applyDart(state, throwAt(sagaAim(state), level, random))
      // A turn has ended when no dart of one is out, forks aside.
      if (state.turnDarts.length === 0 && state.fork?.again !== true) turns++
    }
    falls += state.falls
    if (state.outcome === 'won') won++
  }
  return { winRate: won / games, turns: turns / games, falls: falls / games }
}

/*
 * An easy computer throws about like a family does, so that is the party
 * the game is tuned for. Better throwers win nearly always.
 */
describe('Saga balance', () => {
  it.each([
    { minutes: 5, won: [0.9, 1], turns: [6, 11] },
    { minutes: 15, won: [0.7, 0.95], turns: [20, 28] },
    { minutes: 30, won: [0.7, 0.95], turns: [40, 52] },
  ] as const)('is fair and on time at $minutes minutes', (expected) => {
    const result = simulate(expected.minutes, 'easy', 150)
    expect(result.winRate).toBeGreaterThanOrEqual(expected.won[0])
    expect(result.winRate).toBeLessThanOrEqual(expected.won[1])
    expect(result.turns).toBeGreaterThan(expected.turns[0])
    expect(result.turns).toBeLessThan(expected.turns[1])
  })

  it.each(['revive', 'gone'] as const)(
    'can be won and lost, and always ends, with fallen heroes: %s',
    (falling) => {
      const { winRate } = simulate(15, 'easy', 100, falling)
      expect(winRate).toBeGreaterThan(0.25)
      expect(winRate).toBeLessThan(1)
    },
  )
})
