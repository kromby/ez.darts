import {
  aimPoint,
  boardOrder,
  dartAt,
  parseComputer,
  spread,
  type ComputerLevel,
} from '../../engine/computer'
import { BULL, dart, isMiss, type Dart } from '../../engine/dart'
import {
  activeCraft,
  calming,
  guardOf,
  isChoosing,
  pathZones,
  rhymes,
  thrower,
  type DraugarState,
  type Zone,
} from './rules'
import { BACKFIRE, BELL, RHYME, SHAKEN } from './tuning'

/** Everything a computer considers aiming at. */
const targets: readonly Dart[] = [
  ...boardOrder.flatMap((number) => [dart(number, 1), dart(number, 3)]),
  dart(BULL, 1),
]

type Landing = { dart: Dart; chance: number }

/** One number for each part of the board. */
const bed = ({ segment, multiplier }: Dart) => segment * 4 + multiplier

/** Steps across the spread, out to three standard deviations. */
const STEPS = Array.from({ length: 25 }, (_, index) => (index - 12) / 4)

/** Where darts at a target land, and how often, for a spread. */
function landings(target: Dart, sigma: number): Landing[] {
  const centre = aimPoint(target)
  const found = new Map<number, Landing>()
  let total = 0
  for (const x of STEPS) {
    for (const y of STEPS) {
      const weight = Math.exp(-(x * x + y * y) / 2)
      const landed = dartAt({
        x: centre.x + x * sigma,
        y: centre.y + y * sigma,
      })
      const landing = found.get(bed(landed)) ?? { dart: landed, chance: 0 }
      landing.chance += weight
      found.set(bed(landed), landing)
      total += weight
    }
  }
  return [...found.values()].map((landing) => ({
    ...landing,
    chance: landing.chance / total,
  }))
}

type Aim = { target: Dart; landings: Landing[] }
const known = new Map<ComputerLevel, Aim[]>()

function aimsFor(level: ComputerLevel): Aim[] {
  const aims =
    known.get(level) ??
    targets.map((target) => ({
      target,
      landings: landings(target, spread[level]),
    }))
  known.set(level, aims)
  return aims
}

/** The target worth the most on average, as this level throws. */
function best(level: ComputerLevel, worth: (dart: Dart) => number) {
  const values: number[] = []
  const valueOf = (landed: Dart) => (values[bed(landed)] ??= worth(landed))
  let target = targets[0]
  let highest = -Infinity
  for (const aim of aimsFor(level)) {
    const mean = aim.landings.reduce(
      (sum, landing) => sum + landing.chance * valueOf(landing.dart),
      0,
    )
    if (mean > highest) {
      highest = mean
      target = aim.target
    }
  }
  return { target, worth: highest }
}

/** The middle of each part of the board that chooses a path. */
const zoneMiddle: Record<Zone, number> = {
  left: 11,
  right: 6,
  top: 20,
  lowerRight: 10,
  lowerLeft: 16,
}

/**
 * Where a computer aims: the middle of a path at a crossroads, its number
 * at Glámur's eyes, and otherwise what is worth the most on average with
 * the ways still open. With the last dart it goes on calming when that is
 * worth more than the courage a defence would save.
 */
export function draugarAim(state: DraugarState): Dart {
  const { fork, fight, eyes, seed, thrown, spell } = state
  const id = thrower(state)
  if (fork) {
    const zones = pathZones(fork)
    return dart(zoneMiddle[zones[(seed + thrown) % zones.length]], 1)
  }
  if (eyes) return dart(eyes.targets[id], 1)
  if (!fight) return dart(20, 3)

  const level = parseComputer(id)?.level ?? 'easy'
  const missedSpell =
    spell !== null && !state.turnDarts.some(({ segment }) => segment === spell)
  const calm = best(level, (landed) =>
    Math.min(fight.left, calming(state, fight, landed).amount),
  )
  if (!isChoosing(state)) return calm.target

  const { courage } = state.heroes[id]
  const threat = state.threat ?? 0
  const canRing =
    activeCraft(state.heroes[id]) === 'ringer' && !state.turnDarts.some(isMiss)
  const guard = best(
    level,
    (landed) =>
      Math.min(threat, guardOf(state, landed)) +
      (rhymes(state, landed) ? RHYME : 0) +
      (canRing && !isMiss(landed) ? BELL * state.players.length : 0) +
      (missedSpell && landed.segment === spell ? BACKFIRE : 0),
  )
  // Courage is dearer the less there is of it.
  const saved = guard.worth * (courage - threat < SHAKEN ? 2 : 1)
  return saved < calm.worth ? { ...calm.target, alt: true } : guard.target
}
