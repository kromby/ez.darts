import { shuffle } from '../../components/PlayerSelection/selection'
import type { GhostId } from './ghosts'

/** A place on the map: a ghost's, or where the journey starts. */
export type Place = Exclude<GhostId, 'child'> | 'start'

/** The roads between places; every road goes both ways. */
export const roads: Record<Place, readonly (Place | 'glamur')[]> = {
  start: ['mori', 'gunnar', 'braedur'],
  mori: ['start', 'gunna', 'appolonia', 'gunnar'],
  gunnar: ['start', 'mori', 'joka', 'boli'],
  joka: ['gunnar', 'boli'],
  gunna: ['mori', 'appolonia', 'hvitarskotta'],
  appolonia: ['mori', 'gunna', 'hvitarskotta'],
  hvitarskotta: ['gunna', 'appolonia', 'thorolfur', 'hrappur', 'glamur'],
  thorolfur: ['hvitarskotta', 'thorgunna', 'hrappur'],
  thorgunna: ['thorolfur', 'hrappur'],
  hrappur: ['hvitarskotta', 'thorolfur', 'thorgunna', 'selkolla', 'glamur'],
  selkolla: ['hrappur', 'glamur'],
  braedur: ['start', 'abaejarskotta', 'solveig', 'glamur'],
  abaejarskotta: ['braedur', 'solveig', 'boli'],
  solveig: ['braedur', 'abaejarskotta', 'djakninn', 'glamur'],
  djakninn: ['solveig', 'boli'],
  boli: ['gunnar', 'joka', 'abaejarskotta', 'djakninn'],
}

/** Everywhere within so many roads; the way never passes through Glámur. */
export function within(from: Place, limit: number): Set<Place | 'glamur'> {
  const found = new Set<Place | 'glamur'>([from])
  let edge: Place[] = [from]
  for (let step = 0; step < limit; step++) {
    const next = edge
      .flatMap((place) => roads[place])
      .filter((place) => !found.has(place))
    for (const place of next) found.add(place)
    edge = next.filter((place): place is Place => place !== 'glamur')
  }
  found.delete(from)
  return found
}

const isGhost = (place: Place | 'glamur'): place is Exclude<Place, 'start'> =>
  place !== 'start' && place !== 'glamur'

/**
 * Where the party can go next and still meet `left` ghosts in all, never
 * one twice, with Glámur in reach of the last.
 */
export function nextPlaces(
  from: Place,
  met: readonly GhostId[],
  left: number,
  limit: number,
): Exclude<Place, 'start'>[] {
  return [...within(from, limit)]
    .filter(isGhost)
    .filter(
      (place) =>
        !met.includes(place) &&
        canFinish(place, [...met, place], left - 1, limit),
    )
}

export function canFinish(
  from: Place,
  met: readonly GhostId[],
  left: number,
  limit: number,
): boolean {
  const near = within(from, limit)
  if (left === 0) return near.has('glamur')
  return [...near].some(
    (place) =>
      isGhost(place) &&
      !met.includes(place) &&
      canFinish(place, [...met, place], left - 1, limit),
  )
}

type Leg = {
  from: Place
  met: readonly GhostId[]
  /** Ghosts still to meet, this one included. */
  left: number
  /** The most roads on one leg. */
  limit: number
  /** How many paths the party has earned. */
  paths: number
  /** The child with the rhyme waits on this leg, if there is room. */
  child: boolean
}

/** The paths at the next crossroads, in the order they are shown. */
export function drawPaths(leg: Leg, random: () => number): GhostId[] {
  const { from, met, left, limit } = leg
  const paths: GhostId[] = shuffle(
    nextPlaces(from, met, left, limit),
    random,
  ).slice(0, leg.paths)
  // The child has no place on the map, so the party stays where it was.
  if (!leg.child || !canFinish(from, met, left - 1, limit)) return paths
  return shuffle([...paths.slice(0, 2), 'child'], random)
}
