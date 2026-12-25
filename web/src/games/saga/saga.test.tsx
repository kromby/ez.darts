import { render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import GameShell from '../../components/GameShell/GameShell'
import { defaultValues, parseGameConfig } from '../../engine/config'
import type { GameRecord, PlayerSlot } from '../../engine/game'
import { createGameRecord, createGameRunner, replay } from '../../engine/runner'
import { contribution } from '../../stats/rows'
import { d } from '../../test/play'
import { seededRandom } from '../../test/seededRandom'
import config from './config.json'
import type { FoeId } from './foes'
import {
  hasStory,
  isDefending,
  pathSide,
  strengthOf,
  thrower,
  type Role,
  type SagaOptions,
  type SagaState,
} from './rules'
import { drawFoes, saga, toSagaOptions } from './saga'

const party = (...roles: Role[]): PlayerSlot[] =>
  roles.map((role, index) => ({
    playerId: ['anna', 'oli', 'eva', 'jon'][index],
    teamId: 'party',
    options: { role },
  }))

const options: SagaOptions = {
  minutes: 30,
  falling: 'draugur',
  foes: ['bull', 'worm', 'troll', 'glamur', 'vikings'],
}

const throwAll = (state: SagaState, ...darts: string[]) =>
  darts.reduce((next, dart) => saga.applyDart(next, d(dart)), state)

/** At the start of a fight with a foe, reached by the left path. */
function facing(
  foe: FoeId,
  slots = party('shield', 'berserker'),
  change: Partial<SagaOptions> = {},
): SagaState {
  const others = (['bull', 'worm', 'troll'] as FoeId[]).filter((f) => f !== foe)
  return throwAll(
    saga.init({ ...options, ...change, foes: [foe, ...others] }, slots),
    'S11',
  )
}

const withHero = (
  state: SagaState,
  id: string,
  change: Partial<SagaState['heroes'][string]>,
): SagaState => ({
  ...state,
  heroes: { ...state.heroes, [id]: { ...state.heroes[id], ...change } },
})

const withFight = (
  state: SagaState,
  change: Partial<NonNullable<SagaState['fight']>>,
): SagaState => ({
  ...state,
  fight: state.fight && { ...state.fight, ...change },
})

/** Anna's turn ending in a miss while on her last legs. */
const annaFalls = (state: SagaState) =>
  throwAll(withHero(state, 'anna', { health: 1 }), 'M', 'M', 'M')

const lost = (state: SagaState, id: string) => 12 - state.heroes[id].health

describe('Saga config', () => {
  it('parses as a party game with a role each', () => {
    const parsed = parseGameConfig(config)
    expect(parsed.id).toBe(saga.id)
    expect(parsed.party).toBe(true)
    expect(parsed.teams).toBe(false)
    expect(toSagaOptions(defaultValues(parsed.options))).toEqual({
      minutes: 15,
      falling: 'draugur',
      foes: null,
    })
    expect(defaultValues(parsed.playerOptions)).toEqual({ role: 'berserker' })
  })

  it('rejects unknown settings', () => {
    expect(() => toSagaOptions({ minutes: 7, falling: 'gone' })).toThrow(
      RangeError,
    )
    expect(() => toSagaOptions({ minutes: 5, falling: 'nap' })).toThrow(
      RangeError,
    )
    expect(() =>
      saga.init({ ...options, foes: null }, party('healer')),
    ).toThrow(RangeError)
  })
})

describe('Saga foes', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('has Grýla for the vikings at Christmas, always at the first fork', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const christmas = drawFoes(true, seededRandom(seed))
      expect(christmas).toHaveLength(5)
      expect(new Set(christmas).size).toBe(5)
      expect(christmas.slice(0, 2)).toContain('gryla')
      expect(christmas).not.toContain('vikings')
      const rest = drawFoes(false, seededRandom(seed))
      expect(rest).toContain('vikings')
      expect(rest).not.toContain('gryla')
    }
  })

  it('draws again for the day each game starts', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 24))
    const first = saga.prepare?.(options, [], seededRandom(1))
    expect(first?.foes).toContain('gryla')
    vi.setSystemTime(new Date(2027, 5, 17))
    const again = first && saga.prepare?.(first, [], seededRandom(1))
    expect(again?.foes).not.toContain('gryla')
  })
})

describe('Saga paths', () => {
  it('splits the board in halves, with 20, 3, bull and a miss in neither', () => {
    expect(['S5', 'D11', 'T19'].map((x) => pathSide(d(x)))).toEqual(
      Array(3).fill('left'),
    )
    expect(['S1', 'D6', 'T17'].map((x) => pathSide(d(x)))).toEqual(
      Array(3).fill('right'),
    )
    for (const neither of ['S20', 'T3', 'S25', 'D25', 'M']) {
      expect(pathSide(d(neither))).toBeNull()
    }
  })

  it('meets the chosen foe and offers the other one later', () => {
    const start = saga.init(options, party('shield', 'healer'))
    expect(start.fork).toEqual({ left: 'bull', right: 'worm', again: false })
    const right = throwAll(start, 'S6')
    expect(right.fight?.foe).toBe('worm')
    expect(right.queue).toEqual(['troll', 'glamur', 'vikings', 'bull'])
    // The same hero goes on to take a whole turn.
    expect(thrower(right)).toBe('anna')
    expect(right.turnDarts).toEqual([])
  })

  it('has the same hero throw again for a dart in neither half', () => {
    const again = throwAll(saga.init(options, party('shield', 'healer')), 'S20')
    expect(again.fork?.again).toBe(true)
    expect(thrower(again)).toBe('anna')
    expect(throwAll(again, 'S5').fight?.foe).toBe('bull')
  })

  it.each([
    [5, 1, 1],
    [15, 2, 2],
    [30, 4, 5],
  ] as const)(
    'has a %i minute journey of %i forks and %i foes before the dragon',
    (minutes, forks, foes) => {
      let state = saga.init({ ...options, minutes }, party('berserker'))
      const met: FoeId[] = []
      let forked = 0
      while (!saga.isOver(state)) {
        if (state.fork) {
          forked++
          state = throwAll(state, 'S11')
        }
        if (state.fight) met.push(state.fight.foe)
        state = throwAll(withFight(state, { health: 1, part: 2 }), 'S20')
      }
      expect(forked).toBe(forks)
      expect(met).toHaveLength(foes + 1)
      expect(new Set(met).size).toBe(foes + 1)
      expect(met.at(-1)).toBe('dragon')
      expect(state.outcome).toBe('won')
    },
  )
})

describe('Saga turns', () => {
  it('attacks with two darts, defends with the third, and passes on', () => {
    const start = facing('bull')
    expect(start.fight?.health).toBe(12)
    const attacked = throwAll(start, 'S16', 'D7')
    // A heavy wound of 3, then a scratch doubled.
    expect(attacked.fight?.health).toBe(7)
    expect(isDefending(attacked)).toBe(true)
    const done = throwAll(attacked, 'S15')
    // Half of the bull's 9, rounded up.
    expect(lost(done, 'anna')).toBe(5)
    expect(thrower(done)).toBe('oli')
    expect(done.stats.anna).toEqual({ darts: 4, damage: 5, healed: 0 })
  })

  it('blocks with 16 and up or the bull, and takes it all on a miss', () => {
    const ready = throwAll(facing('bull'), 'M', 'M')
    expect(lost(throwAll(ready, 'S16'), 'anna')).toBe(0)
    expect(lost(throwAll(ready, 'S25'), 'anna')).toBe(0)
    expect(lost(throwAll(ready, 'T15'), 'anna')).toBe(5)
    expect(lost(throwAll(ready, 'M'), 'anna')).toBe(9)
  })

  it('ends the turn when the foe falls, rests the party and moves on', () => {
    const tired = withHero(facing('bull'), 'oli', { health: 4 })
    const state = throwAll(withFight(tired, { health: 2 }), 'S20')
    expect(state.beaten).toBe('bull')
    expect(state.fork).not.toBeNull()
    expect(state.turnDarts).toEqual([])
    expect(thrower(state)).toBe('oli')
    expect(state.heroes.oli.health).toBe(7)
    expect(state.heroes.anna.health).toBe(12)
    expect(state.foeNumber).toBe(2)
    // Only what was left counts as damage.
    expect(state.stats.anna.damage).toBe(2)
  })
})

describe('Saga roles', () => {
  const dealt = (role: Role, dart: string) => {
    const start = facing('bull', party(role, 'shield', 'shield', 'shield'))
    return 24 - (throwAll(start, dart).fight?.health ?? 0)
  }

  it('has berserkers wound heavily from 11', () => {
    expect(dealt('berserker', 'S11')).toBe(3)
    expect(dealt('berserker', 'S10')).toBe(1)
    expect(dealt('shield', 'S11')).toBe(1)
  })

  it('has wizards cast spells with doubles, triples and bulls', () => {
    expect(dealt('wizard', 'D5')).toBe(5)
    expect(dealt('wizard', 'T20')).toBe(12)
    expect(dealt('wizard', 'S25')).toBe(6)
    expect(dealt('wizard', 'S20')).toBe(3)
  })

  it('has healers heal the most wounded with low numbers', () => {
    const start = facing('bull', party('healer', 'shield', 'shield'))
    const hurt = withHero(withHero(start, 'oli', { health: 9 }), 'eva', {
      health: 5,
    })
    const healed = throwAll(hurt, 'D10')
    expect(healed.heroes.eva.health).toBe(9)
    expect(healed.fight?.health).toBe(start.fight?.health)
    expect(healed.stats.anna.healed).toBe(4)
    // Never above full health, and a scratch when nobody is hurt.
    expect(
      throwAll(withHero(start, 'oli', { health: 11 }), 'T10').heroes.oli.health,
    ).toBe(12)
    expect(throwAll(start, 'S10').turnEffects[0]).toMatchObject({
      kind: 'wound',
      amount: 1,
    })
  })

  it('has a shield-bearer’s block halve the next blow to someone else', () => {
    const covered = throwAll(facing('bull'), 'M', 'M', 'S20')
    expect(covered.shield).toBe('anna')
    const struck = throwAll(covered, 'M', 'M', 'M')
    expect(lost(struck, 'oli')).toBe(5)
    expect(struck.shield).toBeNull()
  })
})

describe('Saga specials', () => {
  it('grows the worm each time round', () => {
    let state = facing('worm')
    const strengths = []
    for (let round = 0; round < 6; round++) {
      strengths.push(state.fight && strengthOf(state.fight))
      state = throwAll(state, ...['M', 'M', 'S20', 'M', 'M', 'S20'])
    }
    expect(strengths).toEqual([6, 7, 8, 9, 10, 10])
  })

  it('turns the night troll to stone on a bull, even with a friend down', () => {
    const state = annaFalls(facing('troll'))
    const stone = throwAll(state, 'S25')
    expect(stone.beaten).toBe('troll')
    expect(stone.heroes.anna.fallen).not.toBeNull()
  })

  it('needs 18 or a bull to block under Glámur’s stare', () => {
    const ready = throwAll(facing('glamur'), 'M', 'M')
    expect(lost(throwAll(ready, 'S17'), 'anna')).toBe(4)
    expect(lost(throwAll(ready, 'S18'), 'anna')).toBe(0)
    expect(lost(throwAll(ready, 'S25'), 'anna')).toBe(0)
  })

  it('brings the vikings on one by one, with nothing carried over', () => {
    const start = facing('vikings')
    expect(start.fight).toMatchObject({ health: 4, part: 0 })
    const second = throwAll(start, 'T20')
    expect(second.fight).toMatchObject({ health: 4, part: 1 })
    expect(throwAll(second, 'T15').fight?.health).toBe(4)
    expect(throwAll(second, 'D16').fight).toMatchObject({ health: 4, part: 2 })
  })

  it('puts a hero who misses in Grýla’s sack until a heavy wound', () => {
    const start = facing('gryla', party('shield', 'berserker', 'shield'))
    const sacked = throwAll(start, 'M', 'M', 'M')
    expect(sacked.heroes.anna).toMatchObject({ sacked: true, health: 12 })
    const round = throwAll(sacked, 'M', 'M', 'S20', 'M', 'M', 'S20')
    expect(thrower(round)).toBe('oli')
    const freed = throwAll(round, 'S11')
    expect(freed.heroes.anna.sacked).toBe(false)
    expect(freed.turnEffects[0]).toMatchObject({ freed: ['anna'] })
  })

  it('never takes the last free hero, and the sack tears if they fall', () => {
    const sacked = throwAll(facing('gryla'), 'M', 'M', 'M')
    const struck = throwAll(sacked, 'M', 'M', 'M')
    expect(struck.heroes.oli).toMatchObject({ sacked: false, health: 5 })
    const torn = throwAll(struck, 'M', 'M', 'M')
    expect(torn.heroes.oli.fallen).not.toBeNull()
    expect(torn.heroes.anna.sacked).toBe(false)
    expect(torn.outcome).toBeNull()
    expect(thrower(torn)).toBe('anna')
  })

  it('has the dragon breathe fire every second round', () => {
    const start = facing('dragon')
    const calm = throwAll(start, 'M', 'M')
    expect(lost(throwAll(calm, 'S20'), 'anna')).toBe(0)
    const fire = throwAll(withFight(start, { rounds: 1 }), 'M', 'M')
    expect(lost(throwAll(fire, 'S20'), 'anna')).toBe(4)
    expect(lost(throwAll(fire, 'S5'), 'anna')).toBe(8)
  })
})

describe('Saga falls', () => {
  it('raises a draugur that attacks with every dart', () => {
    const fallen = annaFalls(facing('bull'))
    expect(fallen.heroes.anna).toMatchObject({ health: 0, fallen: 0 })
    const again = throwAll(fallen, 'M', 'M', 'S20')
    expect(thrower(again)).toBe('anna')
    const struck = throwAll(again, 'S20', 'S5', 'S16')
    expect(struck.fight?.health).toBe((again.fight?.health ?? 0) - 5)
    expect(thrower(struck)).toBe('oli')
  })

  it.each(['revive', 'gone'] as const)(
    'skips the fallen with %s',
    (falling) => {
      const fallen = annaFalls(facing('bull', undefined, { falling }))
      expect(thrower(throwAll(fallen, 'M', 'M', 'S20'))).toBe('oli')
    },
  )

  it('revives the first to fall with a double or bull, without damage', () => {
    for (const falling of ['draugur', 'revive'] as const) {
      const fallen = annaFalls(facing('bull', undefined, { falling }))
      for (const dart of ['D3', 'S25']) {
        const state = throwAll(fallen, dart)
        expect(state.heroes.anna).toMatchObject({ health: 6, fallen: null })
        expect(state.fight?.health).toBe(fallen.fight?.health)
      }
      expect(throwAll(fallen, 'T3').heroes.anna.fallen).not.toBeNull()
    }
  })

  it('revives nobody when they are out for good', () => {
    const fallen = annaFalls(facing('bull', undefined, { falling: 'gone' }))
    const state = throwAll(fallen, 'D25')
    expect(state.heroes.anna.fallen).not.toBeNull()
    expect(state.fight?.health).toBe((fallen.fight?.health ?? 0) - 6)
  })

  it.each(['draugur', 'revive', 'gone'] as const)(
    'is lost when nobody stands, alone too, with %s',
    (falling) => {
      const alone = annaFalls(facing('bull', party('healer'), { falling }))
      expect(alone.outcome).toBe('lost')
      const first = annaFalls(facing('bull', undefined, { falling }))
      const both = throwAll(
        withHero(first, 'oli', { health: 1 }),
        ...['M', 'M', 'M'],
      )
      expect(both.outcome).toBe('lost')
      expect(saga.applyDart(both, d('S20'))).toBe(both)
    },
  )
})

const names: Record<string, string> = { anna: 'Anna', oli: 'Óli', eva: 'Eva' }
const playerName = (id: string) => names[id]

describe('Saga in the app', () => {
  function record(darts: string[] = []): GameRecord<SagaOptions> {
    const runner = createGameRunner(
      saga,
      createGameRecord(saga, {
        options: { ...options, minutes: 5 },
        slots: party('wizard', 'berserker'),
        configVersion: 1,
      }),
    )
    for (const dart of darts) runner.throwDart(d(dart))
    return runner.getSnapshot().record
  }

  // The bull has 7 health and the quick dragon 6.
  const win = ['S20', 'S11', 'T20', 'T20']

  it('replays and undoes across forks, falls and foes', () => {
    const darts = ['M', 'S11', 'S1', 'S5', 'M', 'S20', 'D20', 'M', 'S5', 'M']
    const runner = createGameRunner(saga, record())
    const states = [runner.getSnapshot().state]
    for (const dart of darts) {
      runner.throwDart(d(dart))
      states.push(runner.getSnapshot().state)
      expect(replay(saga, runner.getSnapshot().record)).toEqual(states.at(-1))
    }
    for (let index = darts.length - 1; index >= 0; index--) {
      runner.undo()
      expect(runner.getSnapshot().state).toEqual(states[index])
    }
  })

  it('counts as a game for everyone in the stats, but no match or win', () => {
    const finished = record(win)
    expect(finished.result).not.toBeNull()
    for (const row of contribution(finished)) {
      expect(row).toMatchObject({ games: 1, matches: 0, wins: 0 })
    }
  })

  const show = (game: GameRecord<SagaOptions>) =>
    render(
      <GameShell
        module={saga}
        record={game}
        playerName={playerName}
        onPlayAgain={vi.fn<() => void>()}
        onExit={vi.fn<() => void>()}
      />,
    )

  it('offers two paths, then tells the story of the foe', () => {
    const fork = show(record(['S20']))
    expect(
      screen.getByRole('heading', { name: 'Vættur 1 af 2 · Vegamót' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Niður að dimmu vatninu')).toBeInTheDocument()
    expect(screen.getByText(/Anna kastar aftur!/)).toBeInTheDocument()
    fork.unmount()

    show(record(['S11']))
    expect(screen.getByText(/Jörðin skelfur/)).toBeInTheDocument()
  })

  it('shows attack, defence and how the turn went', () => {
    const attacking = show(record(['S11', 'S20']))
    expect(screen.getByTestId('remaining')).toHaveTextContent('Sókn')
    expect(screen.queryByText(/Jörðin skelfur/)).not.toBeInTheDocument()
    const slots = within(
      screen.getByRole('list', { name: 'Pílur í umferðinni' }),
    ).getAllByRole('listitem')
    expect(slots.map((slot) => slot.textContent)).toEqual([
      'S20⚔ 3',
      'Sókn',
      'Vörn',
    ])
    attacking.unmount()

    const defending = show(record(['S11', 'S20', 'M']))
    expect(screen.getByTestId('remaining')).toHaveTextContent('Vörn')
    defending.unmount()

    show(record(['S11', 'S20', 'M', 'S5']))
    expect(screen.getByRole('status')).toHaveTextContent(
      'Þorgeirsboli hittir: Anna −5 ♥',
    )
    expect(screen.getByText('Kastar: Óli')).toBeInTheDocument()
  })

  it('ends for the whole party, with no winner or places', () => {
    const won = show(record(win))
    expect(
      screen.getByRole('heading', { name: 'Þið stóðust prófið!' }),
    ).toHaveFocus()
    expect(screen.queryByText(/vann!/)).not.toBeInTheDocument()
    expect(screen.queryByText('1.')).not.toBeInTheDocument()
    expect(screen.getByText('Anna')).toBeInTheDocument()
    expect(screen.getByText('Óli')).toBeInTheDocument()
    won.unmount()

    // Both miss everything against the bull until they fall.
    show(record(['S11', ...Array<string>(12).fill('M')]))
    expect(
      screen.getByRole('heading', { name: 'Hetjurnar eru fallnar' }),
    ).toBeInTheDocument()
  })

  it('gives time to read before a computer throws', () => {
    const start = saga.init(options, party('healer'))
    expect(hasStory(start)).toBe(true)
    expect(saga.readingTime?.(start)).toBeGreaterThan(3000)
    const fighting = throwAll(start, 'S11', 'S20')
    expect(saga.readingTime?.(fighting)).toBe(0)
  })
})

describe('Saga aim', () => {
  const aim = (state: SagaState) => saga.aim?.(state, options)

  it('picks a path, attacks and defends', () => {
    expect(pathSide(aim(saga.init(options, party('healer'))) ?? d('M'))).toBe(
      'left',
    )
    expect(aim(facing('bull'))).toEqual(d('T20'))
    expect(aim(throwAll(facing('bull'), 'M', 'M'))).toEqual(d('S20'))
  })

  it('goes for the sun, a fallen friend, and healing', () => {
    expect(aim(facing('troll'))).toEqual(d('S25'))
    expect(aim(annaFalls(facing('bull')))).toEqual(d('S25'))
    const hurt = withHero(facing('bull', party('healer', 'shield')), 'oli', {
      health: 3,
    })
    expect(aim(hurt)).toEqual(d('S10'))
  })
})
