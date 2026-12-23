import {
  isBull,
  isDouble,
  isTriple,
  points,
  type Dart,
} from '../../engine/dart'
import type { ThrownDart } from '../../engine/game'

export type CelebrationKind = 'triple' | 't20' | 'max180' | 'bull' | 'bullseye'

export type Celebration = {
  /** Monotonic key so consecutive hits of the same kind remount and replay. */
  id: number
  kind: CelebrationKind
  dart: Dart
  points: number
  /** High triples (T18, T19) get extra accent flair within the triple style. */
  high?: boolean
  /** Milliseconds before the overlay clears automatically. */
  durationMs: number
}

export type CelebrationMatch = Omit<Celebration, 'id'>

const DURATIONS: Record<CelebrationKind, number> = {
  triple: 1150,
  t20: 1450,
  max180: 1850,
  bull: 1650,
  bullseye: 1700,
}

function isT20(dart: Dart): boolean {
  return isTriple(dart) && dart.segment === 20
}

/**
 * True when the latest dart is the third consecutive T20 thrown by the same
 * player in the current 3-dart turn.
 */
function isMax180(darts: readonly ThrownDart[]): boolean {
  if (darts.length < 3) return false
  const last = darts[darts.length - 1]
  if (!isT20(last.dart)) return false

  let run = 0
  for (let i = darts.length - 1; i >= 0; i--) {
    if (darts[i].playerId !== last.playerId) break
    run++
  }
  if (run < 3 || run % 3 !== 0) return false

  return (
    isT20(darts[darts.length - 2].dart) && isT20(darts[darts.length - 3].dart)
  )
}

/**
 * Classifies the most recently thrown dart in `darts` for a celebration
 * animation, or returns `null` for ordinary darts.
 */
export function classifyCelebration(
  darts: readonly ThrownDart[],
): CelebrationMatch | null {
  if (darts.length === 0) return null
  const { dart } = darts[darts.length - 1]

  if (isBull(dart)) {
    if (isDouble(dart)) {
      return {
        kind: 'bullseye',
        dart,
        points: 50,
        durationMs: DURATIONS.bullseye,
      }
    }
    return {
      kind: 'bull',
      dart,
      points: 25,
      durationMs: DURATIONS.bull,
    }
  }

  if (isT20(dart)) {
    if (isMax180(darts)) {
      return {
        kind: 'max180',
        dart,
        points: 180,
        durationMs: DURATIONS.max180,
      }
    }
    return {
      kind: 't20',
      dart,
      points: 60,
      durationMs: DURATIONS.t20,
    }
  }

  if (isTriple(dart)) {
    return {
      kind: 'triple',
      dart,
      points: points(dart),
      high: dart.segment >= 18,
      durationMs: DURATIONS.triple,
    }
  }

  return null
}
