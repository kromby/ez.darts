// Kept apart from hareAndHounds.ts so its components can use these without
// an import cycle.
import { BULL, isMiss, type Dart } from '../../engine/dart'
import type { PlayerId } from '../../engine/game'

/** The board clockwise from the top: the course everyone runs. */
export const COURSE = [
  20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5,
] as const

export type HoundsOptions = {
  /** How many numbers behind the hare the hounds start. */
  headStart: number
  /** A double moves two numbers and a triple three, not just one. */
  multiplierMoves: boolean
  /** The hare finishes on the bull after getting back round to 20. */
  bull: boolean
}

/**
 * Where a runner is: steps along the course from the hare's start on 20.
 * The hare starts at 0 and the hounds at minus the head start, so 20 is
 * the hare back on 20 and 21 the bull.
 */
export type Runner = { position: number }

export type HoundsBoard = Record<PlayerId, Runner>

/** The position that ends the game for the hare: 20, or the bull. */
export function finishLine(options: HoundsOptions): number {
  return options.bull ? COURSE.length + 1 : COURSE.length
}

/** The number at a position, or the bull at the hare's last step. */
export function numberAt(options: HoundsOptions, position: number): number {
  if (options.bull && position === finishLine(options)) return BULL
  const index = position % COURSE.length
  return COURSE[index < 0 ? index + COURSE.length : index]
}

/** The number a runner has to hit next. */
export function target(options: HoundsOptions, runner: Runner): number {
  return numberAt(options, runner.position + 1)
}

/**
 * Where a dart takes a runner. A hit on the next number moves one step, or
 * by its multiplier with that option. The hare never jumps past its last
 * number: that one has to be hit to finish.
 */
export function moveTo(
  options: HoundsOptions,
  runner: Runner,
  isHare: boolean,
  dart: Dart,
): number {
  const { position } = runner
  if (isMiss(dart) || dart.segment !== target(options, runner)) return position
  const steps = options.multiplierMoves ? dart.multiplier : 1
  if (!isHare) return position + steps
  const finish = finishLine(options)
  if (position + 1 === finish) return finish
  return Math.min(position + steps, finish - 1)
}

/** The hounds, nearest the hare first; ties keep throwing order. */
export function houndsByDistance(
  board: HoundsBoard,
  hare: PlayerId,
): PlayerId[] {
  return Object.keys(board)
    .filter((id) => id !== hare)
    .sort((a, b) => board[b].position - board[a].position)
}

/** Steps between the hare and the nearest hound; `null` without hounds. */
export function lead(board: HoundsBoard, hare: PlayerId): number | null {
  const [nearest] = houndsByDistance(board, hare)
  return nearest === undefined
    ? null
    : board[hare].position - board[nearest].position
}
