import { describe, expect, it } from 'vitest'
import { seededRandom } from '../../test/seededRandom'
import { ghosts, quarterNames, wayNames, type GhostId } from './ghosts'
import {
  canFinish,
  drawPaths,
  nextPlaces,
  roads,
  within,
  type Place,
} from './journey'
import { GHOSTS, ROADS_PER_LEG, type Length } from './tuning'

const places = Object.keys(roads) as Place[]

describe('The map', () => {
  it('has a place for every ghost but the child, and roads both ways', () => {
    expect(places.toSorted()).toEqual(
      [...Object.keys(ghosts).filter((id) => id !== 'child'), 'start'].sort(),
    )
    const oneWay = places.flatMap((from) =>
      roads[from].filter((to) => to !== 'glamur' && !roads[to].includes(from)),
    )
    expect(oneWay).toEqual([])
  })

  it('gives every ghost three ways, each in its own quarter', () => {
    for (const { ways } of Object.values(ghosts)) {
      expect(new Set(wayNames.map((way) => ways[way])).size).toBe(3)
      for (const way of wayNames) expect(quarterNames).toContain(ways[way])
    }
    const mild = Object.values(ghosts).filter((ghost) => ghost.mild)
    expect(mild).toHaveLength(6)
  })

  it('reaches as far as the legs allow, never through Glámur', () => {
    expect([...within('start', 1)].sort()).toEqual([
      'braedur',
      'gunnar',
      'mori',
    ])
    expect(within('start', 2)).toContain('glamur')
    // Selkolla is two roads from Solveig, but only through Glámur.
    expect(within('solveig', 2)).not.toContain('selkolla')
  })
})

describe('The journey', () => {
  it.each(['short', 'medium', 'long'] as Length[])(
    'always meets its ghosts and ends in reach of Glámur: %s',
    (length) => {
      const limit = ROADS_PER_LEG[length]
      for (let seed = 1; seed <= 400; seed++) {
        const random = seededRandom(seed)
        const met: GhostId[] = []
        let at: Place = 'start'
        const childLeg = seed % 3 === 0 ? seed % GHOSTS[length] : -1
        while (met.length < GHOSTS[length]) {
          const earned = 2 + Math.floor(random() * 2)
          const child = met.length === childLeg
          const paths = drawPaths(
            {
              from: at,
              met,
              left: GHOSTS[length] - met.length,
              limit,
              paths: earned,
              child,
            },
            random,
          )
          // Always something to choose between, however far it takes them.
          expect(paths.length).toBeGreaterThanOrEqual(2)
          expect(paths.length).toBeLessThanOrEqual(child ? 3 : earned)
          expect(new Set(paths).size).toBe(paths.length)
          expect(met).not.toContainEqual(paths[0])
          const next = paths[0]
          met.push(next)
          if (next !== 'child') at = next
        }
        expect(within(at, limit)).toContain('glamur')
      }
    },
  )

  it('leaves out places the journey could not go on from', () => {
    // With one ghost left it must have Glámur within two roads.
    const last = nextPlaces('gunnar', [], 1, 2)
    expect(last).not.toHaveLength(0)
    for (const place of last) expect(within(place, 2)).toContain('glamur')
    expect(last).not.toContain('joka')
    expect(canFinish('joka', [], 0, 2)).toBe(false)
  })

  it('brings the child as one of at most three paths, if there is room', () => {
    const leg = { met: [], left: 2, limit: 2, child: true }
    const three = drawPaths(
      { ...leg, from: 'start', paths: 3 },
      seededRandom(1),
    )
    expect(three).toHaveLength(3)
    expect(three).toContain('child')
    expect(
      drawPaths({ ...leg, from: 'start', paths: 1 }, seededRandom(1)),
    ).toHaveLength(2)
    // As the last ghost it would leave the party too far from Glámur.
    expect(
      drawPaths({ ...leg, from: 'joka', left: 1, paths: 3 }, seededRandom(1)),
    ).not.toContain('child')
  })
})
