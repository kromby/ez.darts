import { BULL, dart, type Dart } from '../../engine/dart'
import { currentThrower } from '../../engine/turns'
import type { HoundsState } from './hareAndHounds'
import { finishLine, target } from './rules'

/**
 * Where a computer aims in Hare and Hounds: its next number. The big
 * single, unless a triple would move it further: when doubles and triples
 * move further and it has room to go more than one step.
 */
export function houndsAim(state: HoundsState): Dart {
  const { turns, options, hare } = state
  const playerId = currentThrower(turns)
  const runner = turns.board[playerId]
  const number = target(options, runner)
  if (number === BULL) return dart(BULL, 1)
  const room =
    playerId === hare
      ? finishLine(options) - 1 - runner.position
      : Number.POSITIVE_INFINITY
  return dart(number, options.multiplierMoves && room >= 2 ? 3 : 1)
}
