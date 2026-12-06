// Kept apart from asni.ts so its components can use these without an
// import cycle.
import { points, type Dart } from '../../engine/dart'
import type { PlayerId } from '../../engine/game'
import type { SideId } from '../../engine/turns'

/**
 * The word a side spells one letter at a time, out when it is complete.
 * Asni is the Icelandic game, so the word is the same in every language.
 */
export const WORD = 'ASNI'

/** Asni has no options yet. */
export type AsniOptions = Record<string, never>

export type AsniSide = {
  /** Letters of the word so far, 0 to its length. */
  letters: number
}

export type AsniBoard = Record<SideId, AsniSide>

/**
 * How a turn ended: it set the score to beat (the first turn, or the first
 * after someone went out), beat it, or got a letter, the last of which
 * puts the side out.
 */
export type AsniResult = 'set' | 'beat' | 'letter' | 'out'

export type AsniTurn = {
  sideId: SideId
  playerId: PlayerId
  darts: Dart[]
  /** The score the turn had to beat; `null` when it set a new one. */
  target: number | null
  total: number
  result: AsniResult
}

/** The letters spelt so far, e.g. `AS`. */
export function spelt(letters: number): string {
  return WORD.slice(0, letters)
}

/**
 * Points the turn still needs to beat the score: one more than the
 * difference. 0 once it is beaten, `null` when there is nothing to beat.
 */
export function needed(target: number | null, total: number): number | null {
  if (target === null) return null
  return Math.max(0, target + 1 - total)
}

/** What a turn's darts add up to so far. */
export function turnTotal(darts: readonly Dart[]): number {
  return darts.reduce((total, dart) => total + points(dart), 0)
}
