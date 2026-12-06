import type { OptionValues } from '../../engine/config'
import { isValidDart, type Dart } from '../../engine/dart'
import type { GameModule, PlayerId, PlayerSlot } from '../../engine/game'
import {
  countDart,
  currentThrower,
  sidesFromSlots,
  startTurns,
  type Turns,
} from '../../engine/turns'
import { houndsAim } from './aim'
import PlayerSummary from './PlayerSummary'
import {
  finishLine,
  houndsByDistance,
  moveTo,
  type HoundsBoard,
  type HoundsOptions,
} from './rules'
import Scoreboard from './Scoreboard'
import Status from './Status'

export {
  COURSE,
  finishLine,
  houndsByDistance,
  lead,
  moveTo,
  numberAt,
  target,
  type HoundsBoard,
  type HoundsOptions,
  type Runner,
} from './rules'

export type HoundsTurn = {
  playerId: PlayerId
  darts: Dart[]
  /** Positions at the start and end of the turn. */
  from: number
  to: number
  result: 'moved' | 'missed' | 'caught' | 'escaped'
}

export type HoundsStats = { darts: number; hits: number }

export type HoundsState = {
  options: HoundsOptions
  turns: Turns<HoundsBoard>
  /** The first player in throwing order; everyone else is a hound. */
  hare: PlayerId
  /** The hound that reached the hare, once one has. */
  caughtBy: PlayerId | null
  /** Whether the hare got all the way round. */
  escaped: boolean
  turnDarts: Dart[]
  lastTurn: HoundsTurn | null
  stats: Record<PlayerId, HoundsStats>
}

function readHeadStart(value: unknown): number {
  if (
    typeof value !== 'number' ||
    !Number.isInteger(value) ||
    value < 1 ||
    value > 10
  ) {
    throw new RangeError('The head start must be a whole number from 1 to 10')
  }
  return value
}

/** Reads the options from the setup screen's values. */
export function toHoundsOptions(values: OptionValues): HoundsOptions {
  return {
    headStart: readHeadStart(values.headStart),
    multiplierMoves: values.multiplierMoves === true,
    bull: values.bull === true,
  }
}

function init(
  options: HoundsOptions,
  slots: readonly PlayerSlot[],
): HoundsState {
  // Teams are not supported: the roles already make it hare against hounds.
  const sides = sidesFromSlots(slots.map(({ playerId }) => ({ playerId })))
  const hare = sides[0]?.id
  if (hare === undefined) throw new RangeError('A game needs a hare')
  const board: HoundsBoard = Object.fromEntries(
    sides.map((side) => [
      side.id,
      { position: side.id === hare ? 0 : -options.headStart },
    ]),
  )
  return {
    options,
    turns: startTurns(sides, board),
    hare,
    caughtBy: null,
    escaped: false,
    turnDarts: [],
    lastTurn: null,
    stats: Object.fromEntries(
      sides.map((side) => [side.id, { darts: 0, hits: 0 }]),
    ),
  }
}

/**
 * Everyone runs the board clockwise, one number at a time. A hound that
 * reaches the number the hare is on catches it; the hare that gets all the
 * way round escapes. Either ends the game at once.
 */
function applyDart(state: HoundsState, dart: Dart): HoundsState {
  if (!isValidDart(dart)) throw new RangeError('Invalid dart')
  if (isOver(state)) return state

  const { turns, options, hare } = state
  const playerId = currentThrower(turns)
  const isHare = playerId === hare
  const runner = turns.board[playerId]
  const position = moveTo(options, runner, isHare, dart)
  const board = { ...turns.board, [playerId]: { position } }
  const turnDarts = [...state.turnDarts, dart]
  const player = state.stats[playerId]
  const stats = {
    ...state.stats,
    [playerId]: {
      darts: player.darts + 1,
      hits: player.hits + (position > runner.position ? 1 : 0),
    },
  }
  const from = turns.turnStart[playerId].position
  const lastTurn = (result: HoundsTurn['result']): HoundsTurn => ({
    playerId,
    darts: turnDarts,
    from,
    to: position,
    result,
  })

  const caught = !isHare && position >= board[hare].position
  const escaped = isHare && position >= finishLine(options)
  if (caught || escaped) {
    return {
      ...state,
      turns: { ...turns, board, dartsThrown: turns.dartsThrown + 1 },
      caughtBy: caught ? playerId : null,
      escaped,
      turnDarts: [],
      lastTurn: lastTurn(caught ? 'caught' : 'escaped'),
      stats,
    }
  }

  const after = countDart(turns, board)
  const turnEnded = after.dartsThrown === 0
  return {
    ...state,
    turns: after,
    turnDarts: turnEnded ? [] : turnDarts,
    lastTurn: turnEnded
      ? lastTurn(position > from ? 'moved' : 'missed')
      : state.lastTurn,
    stats,
  }
}

function isOver(state: HoundsState): boolean {
  return state.caughtBy !== null || state.escaped
}

/**
 * The winning side first. A caught hare comes last, after the hound that
 * caught it and then the other hounds; a hare still running or escaped
 * comes first. Hounds rank by how close they got.
 */
function standings(state: HoundsState): PlayerId[] {
  const { hare, caughtBy } = state
  const hounds = houndsByDistance(state.turns.board, hare)
  if (caughtBy === null) return [hare, ...hounds]
  return [caughtBy, ...hounds.filter((id) => id !== caughtBy), hare]
}

export const hareAndHounds: GameModule<HoundsOptions, HoundsState> = {
  id: 'hare-and-hounds',
  toOptions: toHoundsOptions,
  init,
  applyDart,
  isOver,
  currentThrower: (state) => currentThrower(state.turns),
  standings,
  Scoreboard,
  Status,
  PlayerSummary,
  aim: houndsAim,
}
