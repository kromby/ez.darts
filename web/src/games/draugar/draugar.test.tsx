import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import GameShell from '../../components/GameShell/GameShell'
import { defaultValues, parseGameConfig } from '../../engine/config'
import type { GameRecord, PlayerSlot } from '../../engine/game'
import { createGameRecord, createGameRunner, replay } from '../../engine/runner'
import i18n from '../../i18n'
import { contribution } from '../../stats/rows'
import { d } from '../../test/play'
import { seededRandom } from '../../test/seededRandom'
import { draugarAim } from './aim'
import config from './config.json'
import { draugar, toDraugarOptions } from './draugar'
import { heroName, type HeroType } from './heroes'
import {
  chosenPath,
  curseOf,
  isDefending,
  isNews,
  isRaging,
  thrower,
  totalFoes,
  type DraugarOptions,
  type DraugarState,
  type Effect,
  type Fight,
  type Hero,
  type Report,
} from './rules'
import type { Length, Level } from './tuning'

const ids = ['anna', 'oli', 'eva', 'jon']

const party = (...heroes: HeroType[]): PlayerSlot[] =>
  heroes.map((hero, index) => ({
    playerId: ids[index],
    teamId: 'party',
    options: { hero, level: 'easy' },
  }))

const withLevel = (slots: PlayerSlot[], level: Level): PlayerSlot[] =>
  slots.map((slot) => ({ ...slot, options: { ...slot.options, level } }))

const options = (length: Length = 'medium', seed = 7): DraugarOptions => ({
  length,
  seed,
})

const throwAll = (state: DraugarState, ...darts: string[]) =>
  darts.reduce((next, dart) => draugar.applyDart(next, d(dart)), state)

const withHero = (
  state: DraugarState,
  id: string,
  change: Partial<Hero>,
): DraugarState => ({
  ...state,
  heroes: { ...state.heroes, [id]: { ...state.heroes[id], ...change } },
})

/** Before a foe, Skerflóðs-Móri if not told: ways top, bottom, left. */
function facing(
  slots: PlayerSlot[],
  change: Partial<Fight> = {},
  seed = 7,
): DraugarState {
  const state = draugar.init(options('medium', seed), slots)
  const max = change.max ?? 1000
  return {
    ...state,
    fork: null,
    report: null,
    childLeg: null,
    place: 'mori',
    fight: {
      foe: 'mori',
      left: max,
      max,
      turns: 0,
      helpers: [],
      taken: { first: 0, second: 0, hidden: 0 },
      ...change,
    },
  }
}

const left = (state: DraugarState) => state.fight?.left ?? 0
const calmed = (state: DraugarState, ...darts: string[]) =>
  left(state) - left(throwAll(state, ...darts))
const lastEffects = (state: DraugarState): Effect[] =>
  state.report?.turn?.effects ?? []

function defence(state: DraugarState) {
  const effect = lastEffects(state).at(-1)
  if (effect?.kind !== 'defend') throw new Error('No defence')
  return effect
}

/** The first seed where the ghost's throw fits. */
function seedWhere(
  play: (seed: number) => DraugarState,
  fits: (strike: number) => boolean,
): DraugarState {
  for (let seed = 1; seed < 500; seed++) {
    const state = play(seed)
    if (fits(defence(state).strike)) return state
  }
  throw new Error('No such seed')
}

describe('Ghost game config', () => {
  it('parses as a party game with a hero and a level each', () => {
    const parsed = parseGameConfig(config)
    expect(parsed.id).toBe(draugar.id)
    expect(parsed.party).toBe(true)
    expect(toDraugarOptions(defaultValues(parsed.options))).toEqual({
      length: 'medium',
      seed: null,
    })
    expect(defaultValues(parsed.playerOptions)).toEqual({
      hero: 'scholar',
      level: 'easy',
    })
    const state = draugar.init(options(), [{ playerId: 'anna' }])
    expect(state.heroes.anna).toMatchObject({ type: 'scholar', level: 'easy' })
    for (const hero of parsed.playerOptions[0].type === 'choice'
      ? parsed.playerOptions[0].values
      : []) {
      const value = typeof hero === 'object' ? hero.value : hero
      expect(() =>
        draugar.init(options(), [{ playerId: 'a', options: { hero: value } }]),
      ).not.toThrow()
    }
  })

  it('refuses unknown values and a game without its chance settled', () => {
    expect(() => toDraugarOptions({ length: 'endless' })).toThrow(RangeError)
    const slot = (values: Record<string, unknown>) => [
      { playerId: 'anna', options: values },
    ]
    expect(() => draugar.init(options(), slot({ hero: 'elf' }))).toThrow(
      RangeError,
    )
    expect(() => draugar.init(options(), slot({ level: 'none' }))).toThrow(
      RangeError,
    )
    expect(() => draugar.init(options(), [])).toThrow(RangeError)
    expect(() =>
      draugar.init({ length: 'short', seed: null }, party('poet')),
    ).toThrow(RangeError)
  })

  it('settles a new seed for every game', () => {
    const first = draugar.prepare?.(options(), [], seededRandom(1))
    const second = draugar.prepare?.(options(), [], seededRandom(2))
    expect(first?.seed).toEqual(expect.any(Number))
    expect(first?.seed).not.toBe(second?.seed)
  })
})

describe('A turn', () => {
  it('calms with two darts and defends with the third', () => {
    const start = facing(party('poet', 'shepherd'))
    const two = throwAll(start, 'S6', 'D10')
    expect(left(two)).toBe(1000 - 6 - 20)
    expect(isDefending(two)).toBe(true)
    const ended = throwAll(two, 'S15')
    expect(left(ended)).toBe(left(two))
    const { strike, blow } = defence(ended)
    expect(blow).toBe(Math.max(0, strike - 7))
    expect(ended.heroes.anna.courage).toBe(100 - blow)
    expect(thrower(ended)).toBe('oli')
  })

  it('adds 20 for each way, once a turn, and nothing for the bull', () => {
    const start = facing(party('ringer', 'poet'))
    expect(calmed(start, 'S20')).toBe(40)
    expect(calmed(start, 'S20', 'S5')).toBe(45)
    expect(calmed(start, 'S20', 'S3')).toBe(63)
    expect(calmed(start, 'S6')).toBe(6)
    expect(calmed(start, 'S25')).toBe(25)
    expect(calmed(start, 'D25')).toBe(50)
    expect(calmed(start, 'M')).toBe(0)
    // The next turn has its ways back.
    const next = throwAll(start, 'S20', 'M', 'S20', 'M', 'M', 'S20')
    expect(calmed(next, 'S20')).toBe(40)
  })

  it('ends at once when the ghost is calm, with no blow', () => {
    const calm = throwAll(facing(party('ringer', 'poet'), { max: 30 }), 'S20')
    expect(calm.met).toEqual([{ ghost: 'mori', calm: true }])
    expect(calm.report?.parted).toEqual({ ghost: 'mori', calm: true })
    expect(thrower(calm)).toBe('oli')
    expect(calm.heroes.anna.courage).toBe(100)
  })

  it('makes the unrest from every player’s level', () => {
    const slots = [
      ...withLevel(party('poet'), 'hard'),
      { playerId: 'oli', options: { level: 'medium' } },
      { playerId: 'eva' },
    ]
    const met = throwAll(draugar.init(options(), slots), 'S11')
    expect(met.fight).toMatchObject({ left: 360, max: 360 })
  })

  it('throws milder at single 10, and closer at a hard player', () => {
    const mean = (foe: 'gunnar' | 'mori', level: Level) => {
      let total = 0
      for (let seed = 1; seed <= 300; seed++) {
        const slots = withLevel(party('poet', 'poet'), level)
        total += defence(
          throwAll(facing(slots, { foe }, seed), 'M', 'M', 'M'),
        ).strike
      }
      return total / 300
    }
    expect(mean('gunnar', 'easy')).toBeLessThan(mean('mori', 'easy'))
    expect(mean('mori', 'hard')).toBeGreaterThan(mean('mori', 'easy') + 3)
  })
})

describe('The heroes', () => {
  it('scholar: knows the hidden way, and defends at half', () => {
    const start = facing(party('scholar', 'poet'))
    expect(calmed(start, 'S11')).toBe(11 + 30)
    expect(calmed(facing(party('ringer')), 'S11')).toBe(11)
    const hit = seedWhere(
      (seed) => throwAll(facing(party('scholar'), {}, seed), 'M', 'M', 'S15'),
      (strike) => strike > 10,
    )
    // 15 → 7 → 3
    expect(defence(hit).blow).toBe(defence(hit).strike - 3)
  })

  it.each(['midwife', 'birthfather'] as const)(
    '%s: ways give 10, and the most shaken hero gets 8',
    (hero) => {
      const start = facing(party(hero, 'poet', 'outlaw'))
      expect(calmed(start, 'S20')).toBe(30)
      const shaken = withHero(start, 'oli', { courage: 20 })
      const after = throwAll(shaken, 'M', 'M', 'S1')
      expect(after.heroes.oli.courage).toBe(28)
      expect(defence(after).comforted).toBe('oli')
      // An outlaw accepts half of it, and the lost can't be reached.
      const outlaw = withHero(withHero(start, 'eva', { courage: 10 }), 'oli', {
        courage: 0,
      })
      const helped = throwAll(outlaw, 'M', 'M', 'S1')
      expect(helped.heroes.eva.courage).toBe(14)
      expect(helped.heroes.oli.courage).toBe(0)
    },
  )

  it('sailor: knows one way, defends better and covers the next', () => {
    const start = facing(party('sailor', 'poet', 'outlaw'))
    expect(calmed(start, 'S20')).toBe(40)
    expect(calmed(start, 'S3')).toBe(3)
    const covered = (...others: HeroType[]) =>
      seedWhere(
        (seed) =>
          throwAll(
            facing(party('sailor', ...others), {}, seed),
            ...['M', 'M', 'T20'],
          ),
        (strike) => strike < 20,
      )
    // 60 → 90 → 45, less the blow.
    const after = covered('poet')
    const spare = 45 - defence(after).strike
    expect(after.cover).toBe(spare)
    const struck = throwAll(after, 'M', 'M', 'M')
    expect(defence(struck).blow).toBe(
      Math.max(0, defence(struck).strike - spare),
    )
    expect(struck.cover).toBe(0)
    // An outlaw loses it; someone without courage leaves it for the next.
    const outlaw = throwAll(covered('outlaw'), 'M', 'M', 'M')
    expect(defence(outlaw).blow).toBe(defence(outlaw).strike)
    expect(outlaw.cover).toBe(0)
    const lost = covered('poet', 'poet')
    const passed = throwAll(withHero(lost, 'oli', { courage: 0 }), 'M', 'M')
    expect(passed.cover).toBe(lost.cover)
  })

  it('shepherd: a poor dart adds 10 to the next, and 40 is the most', () => {
    const start = facing(party('shepherd'))
    expect(calmed(start, 'T17')).toBe(40 + 20)
    expect(calmed(start, 'S6', 'S13')).toBe(6 + 23)
    expect(calmed(start, 'S10', 'S13')).toBe(23)
    // From the defence dart into the next turn.
    const next = throwAll(start, 'M', 'S13', 'S6')
    expect(calmed(next, 'S13')).toBe(23)
  })

  it('poet: two darts on one number rhyme for 30, once a turn', () => {
    const start = facing(party('poet', 'ringer'))
    expect(calmed(start, 'S20')).toBe(30)
    expect(calmed(start, 'S6', 'T6')).toBe(24 + 30)
    expect(calmed(start, 'M', 'M')).toBe(0)
    expect(calmed(start, 'S6', 'S6', 'S6')).toBe(12 + 30)
    expect(calmed(start, 'S6', 'S10', 'D6')).toBe(16 + 30)
    // A rhyme with the defence dart can calm the ghost before it strikes.
    const calm = throwAll(
      facing(party('poet', 'ringer'), { max: 40 }),
      ...['S6', 'S4', 'S4'],
    )
    expect(calm.met).toEqual([{ ghost: 'mori', calm: true }])
    expect(calm.heroes.anna.courage).toBe(100)
  })

  it('outlaw: hits harder for every 10 of courage gone', () => {
    const start = withHero(facing(party('outlaw')), 'anna', { courage: 35 })
    expect(calmed(start, 'S6')).toBe(6 + 12)
    expect(calmed(start, 'M')).toBe(0)
  })

  it('sorcerer: the number doubles everything, and missing it bites', () => {
    const start = { ...facing(party('sorcerer', 'poet')), spell: 20 }
    expect(calmed(start, 'S20')).toBe(80)
    const guarded = throwAll(start, 'M', 'M', 'S20')
    const { strike, blow, backfired } = defence(guarded)
    expect(blow).toBe(Math.max(0, strike - 20))
    expect(backfired).toBe(false)
    const bitten = throwAll(start, 'M', 'M', 'S1')
    expect(bitten.heroes.anna.courage).toBe(100 - defence(bitten).blow - 5)
    // Only the sorcerer has a number, from 10 to 20, drawn every turn.
    expect(bitten.spell).toBeNull()
    const numbers = new Set<number | null>()
    let state = facing(party('sorcerer'), { max: 5000, foe: 'glamur' })
    for (let turn = 0; turn < 60; turn++) {
      state = throwAll(withHero(state, 'anna', { courage: 100 }), 'M', 'M', 'M')
      numbers.add(state.spell)
    }
    expect([...numbers].sort()).toEqual([
      10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
    ])
  })

  it('ringer: three hits ring the bell for everyone, the ringer first', () => {
    const rung = seedWhere(
      (seed) =>
        throwAll(facing(party('ringer', 'poet'), {}, seed), 'S6', 'S6', 'S1'),
      (strike) => strike > 5,
    )
    expect(defence(rung)).toMatchObject({ rang: true })
    expect(defence(rung).blow).toBe(defence(rung).strike - 5)
    expect(rung.heroes.anna.bell).toBe(false)
    expect(rung.heroes.oli.bell).toBe(true)
    const next = throwAll(rung, 'M', 'M', 'M')
    expect(defence(next).blow).toBe(Math.max(0, defence(next).strike - 5))
    expect(next.heroes.oli.bell).toBe(false)
    const silent = throwAll(facing(party('ringer')), 'S6', 'M', 'S6')
    expect(defence(silent).rang).toBe(false)
  })
})

describe('Losing courage', () => {
  /** Anna's courage runs out in this turn. */
  const annaLoses = (state: DraugarState) => {
    const fragile = { ...state, spell: 20 }
    return throwAll(withHero(fragile, 'anna', { courage: 1 }), 'M', 'M', 'M')
  }

  it('leaves two darts at half, with the same ways and no blow', () => {
    const lost = annaLoses(facing(party('sorcerer', 'poet', 'poet')))
    expect(lost.heroes.anna.courage).toBe(0)
    expect(lost.report?.turn?.fell).toBe(true)
    const again = { ...lost, current: 0 }
    expect(calmed(again, 'S20')).toBe(20)
    expect(calmed(again, 'S5')).toBe(12)
    const passed = throwAll(again, 'S20', 'M')
    expect(thrower(passed)).toBe('oli')
    expect(lastEffects(passed)).toHaveLength(2)
    expect(passed.heroes.anna.courage).toBe(0)
  })

  it('rests the craft, but the scholar still knows the hidden way', () => {
    const lost = (hero: HeroType) =>
      withHero(facing(party(hero, 'ringer')), 'anna', { courage: 0 })
    expect(calmed(lost('scholar'), 'S11')).toBe(20)
    expect(calmed(lost('outlaw'), 'S6')).toBe(3)
    expect(calmed(lost('poet'), 'S6', 'S6')).toBe(6)
    expect(calmed(lost('shepherd'), 'M', 'T17')).toBe(35)
  })

  it('brings courage back when the meeting ends', () => {
    const tired = withHero(
      withHero(
        facing(party('ringer', 'poet', 'poet'), { max: 30 }),
        ...(['oli', { courage: 0 }] as const),
      ),
      ...(['eva', { courage: 50 }] as const),
    )
    const rested = throwAll(tired, 'S20')
    expect(rested.heroes.oli.courage).toBe(30)
    expect(rested.heroes.eva.courage).toBe(60)
    expect(rested.heroes.anna.courage).toBe(100)
  })

  it('is lost when nobody has courage left', () => {
    const start = facing(party('sorcerer', 'poet'))
    const lost = annaLoses(withHero(start, 'oli', { courage: 0 }))
    expect(lost.outcome).toBe('lost')
    expect(draugar.isOver(lost)).toBe(true)
    expect(draugar.applyDart(lost, d('S20'))).toBe(lost)
  })
})

describe('The journey', () => {
  const slots = party('ringer', 'poet')

  /** Paths after the ghost was met for so many turns, calm or not. */
  const pathsAfter = (turns: number, dart: string, seed: number) => {
    const max = dart === 'S20' ? 30 : 1000
    const darts = dart === 'S20' ? ['S20'] : ['M', 'M', 'M']
    const state = facing(slots, { turns, max }, seed)
    const next = throwAll(state, ...darts)
    expect(next.met).toHaveLength(1)
    return next.fork?.paths.length ?? 1
  }

  it('earns three paths when quick, two when late or not calm', () => {
    const seeds = [1, 2, 3, 4, 5]
    // Two players have four turns; three of them are quick.
    expect(seeds.map((seed) => pathsAfter(2, 'S20', seed))).toEqual(
      seeds.map(() => 3),
    )
    expect(seeds.map((seed) => pathsAfter(3, 'S20', seed))).toEqual(
      seeds.map(() => 2),
    )
    expect(seeds.map((seed) => pathsAfter(3, 'M', seed))).toEqual(
      seeds.map(() => 2),
    )
  })

  it('stops at a crossroads after a ghost that was not calmed', () => {
    const gone = throwAll(facing(slots, { turns: 3 }), 'M', 'M', 'M')
    expect(gone.report?.parted).toEqual({ ghost: 'mori', calm: false })
    expect(gone.fight).toBeNull()
    expect(gone.fork?.paths).toHaveLength(2)
  })

  it('goes on from a way already taken, with the same quarter', () => {
    const once = throwAll(facing(slots), 'S20', 'M', 'M')
    expect(once.fight?.taken).toEqual({ first: 1, second: 0, hidden: 0 })
    expect(isNews(once.report as Report)).toBe(true)
    const again = throwAll(once, 'S20', 'M', 'M')
    expect(again.report?.turn?.effects[0]).toMatchObject({
      way: 'first',
      taken: 1,
    })
    expect(isNews(again.report as Report)).toBe(true)
    // The third time around it is no news.
    expect(isNews(throwAll(again, 'S20', 'M', 'M').report as Report)).toBe(
      false,
    )
    expect(throwAll(again, 'S20').fight?.taken.first).toBe(3)
  })

  it('takes the lines in turn', () => {
    let state = facing(slots)
    const lines: number[] = []
    for (let turn = 0; turn < 4; turn++) {
      state = throwAll(state, 'M', 'M', 'M')
      lines.push(state.report?.turn?.line ?? -1)
    }
    expect(lines).toEqual([0, 1, 2, 3].map((n) => lines[0] + n))
  })

  it('chooses a path with a dart, and throws again off the parts', () => {
    const paths = ['joka', 'boli', 'gunna'] as const
    const three = { paths: [...paths], again: false }
    expect(['S16', 'S20', 'S10'].map((n) => chosenPath(three, d(n)))).toEqual(
      paths,
    )
    for (const off of ['S3', 'S25', 'M']) {
      expect(chosenPath(three, d(off))).toBeNull()
    }
    const two = { paths: [paths[0], paths[1]], again: false }
    expect(['S5', 'S1'].map((n) => chosenPath(two, d(n)))).toEqual([
      'joka',
      'boli',
    ])
    for (const off of ['S20', 'S3', 'D25', 'M']) {
      expect(chosenPath(two, d(off))).toBeNull()
    }

    const start = draugar.init(options(), slots)
    expect(start.fork?.paths).toHaveLength(3)
    const again = throwAll(start, 'S3')
    expect(again.fork).toEqual({ ...start.fork, again: true })
    // The one who chose also throws the first turn.
    const met = throwAll(again, 'S20')
    expect(met.fight?.foe).toBe(start.fork?.paths[1])
    expect(thrower(met)).toBe('anna')
  })

  it('offers the child in about one game in four', () => {
    let games = 0
    for (let seed = 0; seed < 400; seed++) {
      if (draugar.init(options('medium', seed), slots).childLeg !== null) {
        games++
      }
    }
    expect(games).toBeGreaterThan(70)
    expect(games).toBeLessThan(130)
  })

  it('stays where it was on the map after meeting the child', () => {
    const start = draugar.init(options(), slots)
    const state = {
      ...start,
      fork: { paths: ['child' as const, 'gunnar' as const], again: false },
    }
    const met = throwAll(state, 'S11')
    expect(met.fight?.foe).toBe('child')
    expect(met.place).toBe('start')
  })
})

describe('Glámur', () => {
  const wrestling = (slots: PlayerSlot[], change: Partial<Fight> = {}) =>
    facing(slots, { foe: 'glamur', max: 1000, ...change })

  it('comes after the last ghost, stronger for each one met', () => {
    const met = [
      { ghost: 'gunnar' as const, calm: true },
      { ghost: 'joka' as const, calm: false },
      { ghost: 'boli' as const, calm: true },
    ]
    const slots = withLevel(party('ringer', 'poet'), 'medium')
    const last = { ...facing(slots, { max: 30 }), met }
    const glamur = throwAll(last, 'S20')
    expect(glamur.fight).toMatchObject({
      foe: 'glamur',
      max: 300 + 4 * 40,
      helpers: ['gunnar', 'boli', 'mori'],
    })
    const short = {
      ...last,
      options: options('short'),
      met: met.slice(0, 1),
    }
    expect(throwAll(short, 'S20').fight?.max).toBe(225 + 2 * 40)
  })

  it('is held by calm ghosts, each once, in the order they were met', () => {
    const helpers = ['gunnar', 'gunna', 'mori'] as Fight['helpers']
    const start = wrestling(party('ringer', 'poet'), { helpers })
    // Gunnar and Gunna both wait at the bottom.
    const first = throwAll(start, 'S3')
    expect(first.fight?.helpers).toEqual(['gunna', 'mori'])
    expect(calmed(start, 'S3')).toBe(43)
    expect(calmed(start, 'S3', 'S3')).toBe(86)
    expect(calmed(start, 'S6')).toBe(6)
    const help = (hero: HeroType, ...darts: string[]) =>
      calmed(wrestling(party(hero), { helpers }), ...darts)
    expect(help('scholar', 'S3')).toBe(53)
    expect(help('outlaw', 'S3')).toBe(23)
    expect(help('sailor', 'S3', 'S20')).toBe(43 + 20)
    const lost = withHero(start, 'anna', { courage: 0 })
    expect(calmed(lost, 'S3')).toBe(21)
    expect(throwAll(lost, 'S3').fight?.helpers).toHaveLength(2)
  })

  it('throws two darts once half his strength is gone', () => {
    const slots = party('ringer', 'poet')
    const start = wrestling(slots, { left: 505 })
    const raging = throwAll(start, 'S6')
    expect(raging.fight && isRaging(raging.fight)).toBe(true)
    expect(raging.turnEffects.at(-1)).toMatchObject({ raged: true })
    const mean = (state: number) => {
      let total = 0
      for (let seed = 1; seed <= 200; seed++) {
        const before = facing(slots, { foe: 'glamur', left: state }, seed)
        total += defence(throwAll(before, 'M', 'M', 'M')).strike
      }
      return total / 200
    }
    expect(mean(500)).toBeGreaterThan(mean(1000) * 1.6)
  })

  it('goes on for as many turns as it takes', () => {
    let state = wrestling(party('ringer', 'poet'))
    for (let turn = 0; turn < 12; turn++) {
      state = throwAll(withHero(state, thrower(state), { courage: 100 }), 'M')
      state = throwAll(state, 'M', 'M')
    }
    expect(state.fight).toMatchObject({ foe: 'glamur', turns: 12 })
  })
})

describe('Glámur’s eyes', () => {
  function atEyes(level: Level = 'easy', count = 2) {
    const heroes: HeroType[] = ['ringer', 'poet', 'outlaw', 'sailor']
    const slots = withLevel(party(...heroes.slice(0, count)), level)
    return throwAll(facing(slots, { foe: 'glamur', left: 5 }), 'S20')
  }
  const target = (state: DraugarState) =>
    `S${state.eyes?.targets[thrower(state)]}`

  it('opens once he is down, for everyone in turn', () => {
    const eyes = withHero(atEyes(), 'anna', { courage: 0 })
    expect(eyes.report?.eyes).toBe(true)
    expect(thrower(eyes)).toBe('oli')
    const oli = throwAll(eyes, target(eyes))
    expect(oli.eyes?.escaped).toEqual({ oli: true })
    expect(oli.outcome).toBeNull()
    // Those without courage throw too, with all three darts.
    expect(thrower(oli)).toBe('anna')
    const anna = throwAll(oli, 'M', 'M', 'M')
    expect(anna.outcome).toBe('won')
    expect(curseOf(anna, 'oli')).toBeNull()
    expect(curseOf(anna, 'anna')).toMatch(/^c\d$/)
  })

  it.each([
    ['easy', 1],
    ['medium', 2],
    ['hard', 3],
  ] as const)('needs more hits the harder it is: %s, %i', (level, hits) => {
    const eyes = atEyes(level)
    const hit = target(eyes)
    const before = throwAll(eyes, ...Array<string>(hits - 1).fill(hit))
    expect(before.eyes?.escaped).toEqual({})
    expect(throwAll(before, hit).eyes?.escaped).toEqual({ oli: true })
    // Over as soon as there are too few darts left.
    const misses = Array<string>(4 - hits).fill('M')
    expect(throwAll(eyes, ...misses).eyes?.escaped).toEqual({ oli: false })
    expect(throwAll(eyes, ...misses.slice(1)).eyes?.escaped).toEqual({})
  })

  it('has a curse of their own for each player', () => {
    const { eyes } = atEyes('easy', 4)
    expect(new Set(Object.values(eyes?.curses ?? {})).size).toBe(4)
  })
})

const names: Record<string, string> = {
  anna: 'Anna',
  oli: 'Óli',
  eva: 'Eva',
  jon: 'Jón',
  'computer-easy-1': 'Tölva (létt)',
}
const playerName = (id: string) => names[id]

function record(
  slots = party('outlaw', 'scholar'),
  darts: string[] = [],
  length: Length = 'short',
): GameRecord<DraugarOptions> {
  const runner = createGameRunner(
    draugar,
    createGameRecord(draugar, {
      options: options(length),
      slots,
      configVersion: 1,
    }),
  )
  for (const dart of darts) runner.throwDart(d(dart))
  return runner.getSnapshot().record
}

/** A whole game, thrown by computers of a level. */
function wholeGame(level: 'easy' | 'hard', seed: number, slots: PlayerSlot[]) {
  const random = seededRandom(seed)
  const runner = createGameRunner(
    draugar,
    createGameRecord(draugar, {
      options: options('medium', seed),
      slots,
      configVersion: 1,
    }),
  )
  const states = [runner.getSnapshot().state]
  while (!runner.getSnapshot().record.result) {
    const aim = draugarAim(runner.getSnapshot().state)
    // Poor throwers now and then miss the board altogether.
    runner.throwDart(random() < (level === 'easy' ? 0.4 : 0.05) ? d('M') : aim)
    states.push(runner.getSnapshot().state)
  }
  return { runner, states }
}

describe('Ghost game record', () => {
  it.each([1, 2, 3])('replays and undoes at every dart, seed %i', (seed) => {
    const slots = party('outlaw', 'sorcerer', 'shepherd', 'midwife')
    const { runner, states } = wholeGame('easy', seed, slots)
    // Saved as JSON and resumed.
    const saved = JSON.parse(
      JSON.stringify(runner.getSnapshot().record),
    ) as GameRecord<DraugarOptions>
    expect(replay(draugar, saved)).toEqual(states.at(-1))
    for (const step of [1, 2, 5, 17, 40]) {
      const count = states.length - 1 - step
      if (count < 0) continue
      const part = { ...saved, darts: saved.darts.slice(0, count) }
      expect(replay(draugar, part)).toEqual(states[count])
    }
    for (let index = states.length - 2; index >= states.length - 8; index--) {
      runner.undo()
      expect(runner.getSnapshot().state).toEqual(states[index])
    }
  })

  it('counts for everyone in the stats, but no match or win', () => {
    const { runner } = wholeGame('hard', 4, party('ringer', 'poet'))
    const finished = runner.getSnapshot().record
    expect(finished.result?.standings).toEqual(['anna', 'oli'])
    // The ghosts' own darts are in nobody's log.
    expect(new Set(finished.darts.map(({ playerId }) => playerId))).toEqual(
      new Set(['anna', 'oli']),
    )
    for (const row of contribution(finished)) {
      expect(row).toMatchObject({ games: 1, matches: 0, wins: 0 })
    }
  })
})

describe('Ghost game in the app', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  function show(game: GameRecord<DraugarOptions>) {
    const records: GameRecord<DraugarOptions>[] = []
    const view = render(
      <GameShell
        module={draugar}
        record={game}
        playerName={playerName}
        onPlayAgain={vi.fn<() => void>()}
        onExit={vi.fn<() => void>()}
        onRecord={(next) => records.push(next)}
        random={seededRandom(3)}
      />,
    )
    return { ...view, darts: () => records[records.length - 1].darts.length }
  }
  const press = (name: string) =>
    fireEvent.click(screen.getByRole('button', { name }))
  const wait = (ms: number) =>
    act(async () => {
      await vi.advanceTimersByTimeAsync(ms)
    })

  it('introduces the story and the heroes, one slide at a time', () => {
    show(record(undefined, [], 'medium'))
    const slides = screen.getByRole('dialog', { name: 'Kynning' })
    expect(slides).toHaveTextContent('Árið er 1784 og Ísland er í sárum.')
    expect(screen.getByText('Einfalt')).toBeDisabled()
    press('Áfram')
    expect(slides).toHaveTextContent('Hvaðan ber ykkur að?')
    // A tap anywhere will do.
    fireEvent.click(slides)
    expect(slides).toHaveTextContent('Fjalla-Anna (útlagi), kynntu þig.')
    expect(slides).toHaveTextContent('Hvað gerðirðu af þér?')
    press('Áfram')
    expect(slides).toHaveTextContent('Bóka-Óli (fræðaþulur), kynntu þig.')
    press('Sleppa hetjunum')
    expect(slides).toHaveTextContent('Um miðnætti er barið að dyrum.')
    press('Sleppa kynningu')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('Einfalt')).toBeEnabled()
    expect(screen.getByText(/Fjalla-Anna velur leið/)).toBeInTheDocument()
  })

  it('is short on a short journey, and gone once a dart is thrown', () => {
    const fresh = show(record())
    expect(screen.getByRole('dialog')).toHaveTextContent('Ágúst 1784')
    for (let slide = 0; slide < 2; slide++) press('Áfram')
    press('Af stað')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    fresh.unmount()

    show(record(undefined, ['S20']))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('stops for news, and sums up any other turn in a line', () => {
    const { darts } = show(record(undefined, ['S20']))
    const story = () => screen.queryByRole('button', { name: 'Áfram' })
    // The ghost has come.
    expect(story()).toBeInTheDocument()
    press('Áfram')
    expect(
      screen.getByRole('heading', { name: 'Draugaleikurinn · Draugur 1 af 3' }),
    ).toBeInTheDocument()

    for (let dart = 0; dart < 3; dart++) press('Framhjá')
    expect(story()).not.toBeInTheDocument()
    expect(
      screen.getByText(/^Fjalla-Anna: órói óbreyttur · /),
    ).toBeInTheDocument()
    press('Einfalt 1')
    expect(screen.queryByText(/^Fjalla-Anna: órói/)).not.toBeInTheDocument()

    // Choosing again after an undo tells of whoever comes then.
    for (let dart = 0; dart < 5; dart++) press('Afturkalla')
    expect(darts()).toBe(0)
    press('Einfalt 20')
    expect(story()).toBeInTheDocument()
  })

  it('shows the ways, and the hidden one only to the scholar', () => {
    const foes = (darts: string[]) => {
      const view = show(record(undefined, darts))
      const ways = screen
        .getAllByRole('list')
        .flatMap((list) => within(list).queryAllByText(/leið\)|umferð\)/))
      view.unmount()
      return ways.length
    }
    expect(foes(['S20'])).toBe(2)
    expect(foes(['S20', 'S6', 'S6', 'S6'])).toBe(3)
  })

  it('says at once when a way is hit, and shows what to do', () => {
    const game = record(undefined, ['S20'])
    const met = replay(draugar, game)
    expect(met.fight).not.toBeNull()
    const first = show(game)
    press('Áfram')
    expect(screen.getByTestId('remaining')).toHaveTextContent('Róa')
    for (const number of [20, 6, 3, 11]) {
      const next = draugar.applyDart(met, d(`S${number}`))
      const effect = next.turnEffects[0]
      if (effect.kind !== 'calm' || effect.way !== 'first') continue
      press(`Einfalt ${number}`)
      expect(
        screen.getByText(
          `${i18n.t(`ghosts.${next.fight?.foe as 'mori'}.ways.first`, {
            ns: 'draugar',
          })}!`,
        ),
      ).toBeInTheDocument()
    }
    press('Einfalt 1')
    expect(screen.getByTestId('remaining')).toHaveTextContent('Verja')
    first.unmount()
  })

  /** Everything until the state fits, thrown at the best target. */
  function dartsUntil(fits: (state: DraugarState) => boolean) {
    const slots = party('ringer', 'poet')
    const { runner, states } = wholeGame('hard', 4, slots)
    const count = states.findIndex(fits)
    expect(count).toBeGreaterThan(0)
    const { record: game } = runner.getSnapshot()
    return {
      ...game,
      darts: game.darts.slice(0, count),
      result: null,
      summary: undefined,
    }
  }

  it('gives a calmed ghost the whole screen, until a tap', () => {
    show(dartsUntil((state) => state.report?.parted?.calm === true))
    const moment = screen.getByRole('dialog', { name: 'Ró komin á!' })
    expect(moment).toHaveTextContent('Þið eigið bandamann gegn Glámi.')
    expect(screen.getByText('Einfalt')).toBeDisabled()
    fireEvent.click(moment)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('Einfalt')).toBeEnabled()
  })

  it('lets Glámur come on a page of his own', () => {
    show(dartsUntil(({ report }) => report?.met === 'glamur'))
    const appears = /þungt fótatak/
    expect(screen.queryByText(appears)).not.toBeInTheDocument()
    expect(screen.getByText('Einfalt')).toBeDisabled()
    press('Áfram')
    expect(screen.getByText(appears)).toBeInTheDocument()
    expect(screen.getByText('Einfalt')).toBeEnabled()
    press('Áfram')
    expect(screen.queryByRole('button', { name: 'Áfram' })).toBeNull()
  })

  it('celebrates when Glámur falls', () => {
    show(dartsUntil(({ eyes }) => eyes !== null))
    expect(
      screen.getByRole('dialog', { name: 'Glámur fellur!' }),
    ).toHaveTextContent('Lítið undan!')
  })

  it('says how it goes with Glámur, who has no ways to aim for', () => {
    const start = dartsUntil(
      ({ fight }) => fight?.foe === 'glamur' && fight.helpers.length > 0,
    )
    const met = replay(draugar, start)
    const board = (change: Partial<Fight>) => {
      const fight = { ...met.fight, ...change } as Fight
      const { container, unmount } = render(
        <draugar.Scoreboard
          state={{ ...met, fight }}
          playerName={playerName}
        />,
      )
      const text = container.textContent
      unmount()
      return text
    }
    const { max } = met.fight as Fight
    expect(board({})).toContain('Kallaðu á draugana sem bíða')
    expect(board({ helpers: [] })).toContain('Beittu öllu afli')
    expect(board({ helpers: [], left: max / 2 })).toContain(
      'Glámur er í ham og slær tvisvar',
    )
    for (const left of [max, max / 2]) {
      expect(board({ helpers: [], left })).not.toContain('Miðaðu á leiðirnar')
    }
  })

  it('lets the meters speak their values', () => {
    show(record(undefined, ['S20']))
    const unrest = screen.getByRole('meter', { name: 'Órói' })
    expect(unrest).toHaveAttribute('aria-valuenow')
    expect(unrest).not.toHaveAttribute('aria-valuetext')
    const [courage] = screen.getAllByRole('meter', { name: 'Kjarkur' })
    expect(courage).toHaveAttribute('aria-valuenow', '100')
  })

  it('makes a computer wait while there is something to read', async () => {
    const slots: PlayerSlot[] = [
      { playerId: 'computer-easy-1', options: { hero: 'poet' } },
      { playerId: 'anna' },
    ]
    const { darts } = show(record(slots))
    await wait(60_000)
    expect(darts()).toBe(0)
    press('Sleppa kynningu')
    // Time to read the paths at the crossroads.
    await wait(1000)
    expect(darts()).toBe(0)
    // It may miss the paths first; then the ghost's arrival waits for a tap.
    for (let tries = 0; tries < 30; tries++) {
      if (screen.queryByRole('button', { name: 'Áfram' })) break
      await wait(1000)
    }
    const chosen = darts()
    expect(chosen).toBeGreaterThan(0)
    await wait(60_000)
    expect(darts()).toBe(chosen)
    press('Áfram')
    await wait(900)
    expect(darts()).toBe(chosen + 1)
  })

  it('ends for the whole party, with what became of each hero', () => {
    const won = wholeGame('hard', 4, party('ringer', 'poet'))
    const game = won.runner.getSnapshot()
    expect(game.state.outcome).toBe('won')
    const view = show(game.record)
    expect(
      screen.getByRole('heading', { name: 'Glámur er fallinn' }),
    ).toHaveFocus()
    expect(screen.queryByText(/vann!/)).not.toBeInTheDocument()
    expect(screen.getByText(/klukkuna upp/)).toBeInTheDocument()
    expect(screen.getByText(/Yrkir rímur/)).toBeInTheDocument()
    view.unmount()

    let darts = ['S20']
    for (;;) {
      const lost = record(undefined, darts)
      if (lost.result) break
      // Somebody has to choose a path, but nothing else hits the board.
      const { fork } = replay(draugar, lost)
      const choice = ['S20', 'S5'].find((n) => fork && chosenPath(fork, d(n)))
      darts = [...darts, choice ?? 'M']
    }
    show(record(undefined, darts))
    expect(
      screen.getByRole('heading', { name: 'Þið leggið á flótta' }),
    ).toBeInTheDocument()
  })

  it('has every text in both languages for a whole game', async () => {
    for (const language of ['is', 'en']) {
      await i18n.changeLanguage(language)
      const slots = party('outlaw', 'sorcerer', 'ringer', 'sailor')
      const { runner } = wholeGame('easy', 5, slots)
      const { record: game } = runner.getSnapshot()
      for (let count = 1; count < game.darts.length; count += 3) {
        const view = show({
          ...game,
          darts: game.darts.slice(0, count),
          result: null,
          summary: undefined,
        })
        const text = view.container.textContent ?? ''
        expect(text).not.toMatch(/\{\{|undefined|null|NaN/)
        expect(text).not.toMatch(/(ghosts|turn|notices|crafts|curses)\.\w/)
        view.unmount()
      }
    }
  })
})

describe('Ghost game aim', () => {
  const easy = (hero: HeroType): PlayerSlot[] => [
    { playerId: 'computer-hard-1', options: { hero } },
  ]

  it('chooses a path, goes for open ways, and looks for its number', () => {
    const start = draugar.init(options(), easy('ringer'))
    expect(start.fork && chosenPath(start.fork, draugarAim(start))).toEqual(
      expect.any(String),
    )
    // Both 20 and 19 are ways: first the one, then the other.
    const met = facing(easy('ringer'))
    expect(draugarAim(met)).toEqual(d('T20'))
    expect(draugarAim(throwAll(met, 'T20'))).toEqual(d('T19'))
    const down = facing(easy('ringer'), { foe: 'glamur', left: 1 })
    const eyes = throwAll(down, 'S20')
    expect(draugarAim(eyes)).toEqual({
      segment: eyes.eyes?.targets['computer-hard-1'],
      multiplier: 1,
    })
  })

  it('goes for the sorcerer’s number', () => {
    const met = { ...facing(easy('sorcerer')), spell: 17 }
    expect(draugarAim(met)).toEqual(d('T17'))
  })
})

it('counts Glámur among the foes and names heroes without bending them', () => {
  expect(totalFoes(options('long'))).toBe(8)
  expect(heroName('outlaw', 'Anna')).toBe('Fjalla-Anna')
  expect(heroName('birthfather', 'Jón')).toBe('Ljósa-Jón')
})
