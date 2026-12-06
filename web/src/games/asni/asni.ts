import { isValidDart, type Dart } from '../../engine/dart'
import type { GameModule, PlayerId, PlayerSlot } from '../../engine/game'
import {
  activeSides,
  countDart,
  currentSide,
  currentThrower,
  eliminate,
  endTurn,
  sidesFromSlots,
  startTurns,
  type Turns,
} from '../../engine/turns'
import PlayerSummary from './PlayerSummary'
import {
  WORD,
  needed,
  turnTotal,
  type AsniBoard,
  type AsniOptions,
  type AsniResult,
  type AsniTurn,
} from './rules'
import Scoreboard from './Scoreboard'
import Status from './Status'

export {
  WORD,
  needed,
  spelt,
  turnTotal,
  type AsniBoard,
  type AsniOptions,
  type AsniResult,
  type AsniSide,
  type AsniTurn,
} from './rules'

export type AsniStats = {
  darts: number
  /** The player's highest three-dart total. */
  bestTurn: number
}

export type AsniState = {
  options: AsniOptions
  turns: Turns<AsniBoard>
  /**
   * The previous turn's total, which the thrower has to beat. `null` when
   * the thrower sets a new one: at the start, and after someone goes out.
   */
  toBeat: number | null
  turnDarts: Dart[]
  lastTurn: AsniTurn | null
  stats: Record<PlayerId, AsniStats>
}

/** Asni has no options; the setup screen sends none. */
export function toAsniOptions(): AsniOptions {
  return {}
}

function init(options: AsniOptions, slots: readonly PlayerSlot[]): AsniState {
  const sides = sidesFromSlots(slots)
  const board: AsniBoard = Object.fromEntries(
    sides.map((side) => [side.id, { letters: 0 }]),
  )
  return {
    options,
    turns: startTurns(sides, board),
    toBeat: null,
    turnDarts: [],
    lastTurn: null,
    stats: Object.fromEntries(
      slots.map((slot) => [slot.playerId, { darts: 0, bestTurn: 0 }]),
    ),
  }
}

/**
 * Every turn is three darts. Only the total counts, once the turn is over:
 * more than the previous turn's and the next side has to beat it; the same
 * or less and the side gets a letter, and the next side has to beat this
 * turn's total instead. The last letter puts the side out, and the next
 * side starts afresh.
 */
function applyDart(state: AsniState, dart: Dart): AsniState {
  if (!isValidDart(dart)) throw new RangeError('Invalid dart')
  if (isOver(state)) return state

  const { turns, toBeat } = state
  const side = currentSide(turns)
  const playerId = currentThrower(turns)
  const turnDarts = [...state.turnDarts, dart]
  const total = turnTotal(turnDarts)
  const player = state.stats[playerId]
  const turnOver = turnDarts.length >= turns.dartsPerTurn
  const stats = {
    ...state.stats,
    [playerId]: {
      darts: player.darts + 1,
      bestTurn: turnOver ? Math.max(player.bestTurn, total) : player.bestTurn,
    },
  }

  if (!turnOver) {
    return { ...state, turns: countDart(turns, turns.board), turnDarts, stats }
  }

  let result: AsniResult = 'set'
  if (toBeat !== null) result = total > toBeat ? 'beat' : 'letter'
  const letters = turns.board[side.id].letters + (result === 'letter' ? 1 : 0)
  if (letters >= WORD.length) result = 'out'
  const board = { ...turns.board, [side.id]: { letters } }
  let after: Turns<AsniBoard> = { ...turns, board }
  if (result === 'out') after = eliminate(after, side.id)

  return {
    ...state,
    turns: endTurn(after),
    toBeat: result === 'out' ? null : total,
    turnDarts: [],
    lastTurn: {
      sideId: side.id,
      playerId,
      darts: turnDarts,
      target: toBeat,
      total,
      result,
    },
    stats,
  }
}

/**
 * Over when one side is left. Alone, a player keeps trying to beat their
 * own last turn, and the game ends when they are out.
 */
function isOver(state: AsniState): boolean {
  const { sides, eliminated } = state.turns
  if (sides.length === 1) return eliminated.length === 1
  return activeSides(state.turns).length <= 1
}

/** Sides still in, fewest letters first, then the rest, last out first. */
function standings(state: AsniState): PlayerId[] {
  const { turns } = state
  const order = [
    ...activeSides(turns).sort(
      (a, b) => turns.board[a.id].letters - turns.board[b.id].letters,
    ),
    ...[...turns.eliminated]
      .reverse()
      .flatMap((id) => turns.sides.filter((side) => side.id === id)),
  ]
  return order.flatMap((side) => side.members)
}

/** Points the turn still needs to beat the score, while it needs any. */
function hint(state: AsniState): string | null {
  if (isOver(state)) return null
  const left = needed(state.toBeat, turnTotal(state.turnDarts))
  return left ? String(left) : null
}

export const asni: GameModule<AsniOptions, AsniState> = {
  id: 'asni',
  toOptions: toAsniOptions,
  init,
  applyDart,
  isOver,
  currentThrower: (state) => currentThrower(state.turns),
  standings,
  Scoreboard,
  Status,
  PlayerSummary,
  hint,
}
