import type { OptionValues } from '../../engine/config'
import { isBull, isMiss, isValidDart, type Dart } from '../../engine/dart'
import type { GameModule, PlayerId, PlayerSlot } from '../../engine/game'
import { isChristmasSeason } from '../../theme/theme'
import { shuffle } from '../../components/PlayerSelection/selection'
import { sagaAim } from './aim'
import Ending from './Ending'
import { BOSS, foePool, type FoeId } from './foes'
import PlayerSummary from './PlayerSummary'
import {
  blowFor,
  canThrow,
  firstFallen,
  hasStory,
  ignoresScratches,
  isDefending,
  isDraugur,
  isFree,
  isHeavy,
  isSpecial,
  isStanding,
  partHealth,
  pathSide,
  thrower,
  totalFoes,
  type Blow,
  type Effect,
  type Falling,
  type Fight,
  type Hero,
  type HeroStats,
  type Role,
  type SagaOptions,
  type SagaState,
} from './rules'
import Scoreboard from './Scoreboard'
import Status from './Status'
import {
  DRAUGUR_HEAVY,
  FOE_NUMBERS,
  HEAL,
  HEAL_UP_TO,
  HEAVY,
  HERO_HEALTH,
  REST,
  REVIVED_HEALTH,
  SCRATCH,
  SPELL,
  type Minutes,
} from './tuning'

const DARTS_PER_TURN = 3
/** Time to read a few sentences before a computer throws. */
const READING_MS = 7000

function readMinutes(value: unknown): Minutes {
  if (value !== 5 && value !== 15 && value !== 30) {
    throw new RangeError('The journey must be 5, 15 or 30 minutes')
  }
  return value
}

function readFalling(value: unknown): Falling {
  if (value !== 'draugur' && value !== 'revive' && value !== 'gone') {
    throw new RangeError('Unknown setting for fallen heroes')
  }
  return value
}

function readRole(value: unknown): Role {
  switch (value) {
    case undefined:
      return 'berserker'
    case 'berserker':
    case 'healer':
    case 'shield':
    case 'wizard':
      return value
    default:
      throw new RangeError('Unknown role')
  }
}

/** Reads the options from the setup screen's values. */
export function toSagaOptions(values: OptionValues): SagaOptions {
  return {
    minutes: readMinutes(values.minutes),
    falling: readFalling(values.falling),
    foes: null,
  }
}

/** The foes in the order they are offered; Grýla at the first fork. */
export function drawFoes(christmas: boolean, random: () => number): FoeId[] {
  const foes = shuffle(foePool(christmas), random)
  const gryla = foes.indexOf('gryla')
  if (gryla > 1) {
    const place = Math.floor(random() * 2)
    ;[foes[place], foes[gryla]] = [foes[gryla], foes[place]]
  }
  return foes
}

function startFight(state: SagaState, foe: FoeId): SagaState {
  const health = partHealth(foe, 0, state.players.length, state.options.minutes)
  const fight: Fight = {
    foe,
    health,
    maxHealth: health,
    part: 0,
    rounds: 0,
    starter: state.current,
  }
  return { ...state, fork: null, fight }
}

/** On to a fork, a lone road to the next foe, or the dragon. */
function nextFoe(state: SagaState): SagaState {
  const { queue, foeNumber, options } = state
  if (foeNumber === totalFoes(options)) return startFight(state, BOSS)
  const [left, right] = queue
  if (right === undefined) return startFight({ ...state, queue: [] }, left)
  return { ...state, fight: null, fork: { left, right, again: false } }
}

function init(options: SagaOptions, slots: readonly PlayerSlot[]): SagaState {
  if (slots.length === 0) throw new RangeError('A saga needs a hero')
  if (!options.foes) throw new RangeError('Draw the foes with prepare() first')
  // The party is one team in the record; here everyone takes their own turn.
  const players = slots.map(({ playerId }) => playerId)
  return nextFoe({
    options,
    players,
    heroes: Object.fromEntries(
      slots.map((slot): [PlayerId, Hero] => [
        slot.playerId,
        {
          role: readRole(slot.options?.role),
          health: HERO_HEALTH[options.minutes],
          fallen: null,
          sacked: false,
        },
      ]),
    ),
    current: 0,
    queue: options.foes,
    foeNumber: 1,
    fork: null,
    fight: null,
    beaten: null,
    turnDarts: [],
    turnEffects: [],
    lastTurn: null,
    shield: null,
    falls: 0,
    outcome: null,
    stats: Object.fromEntries(
      players.map((id): [PlayerId, HeroStats] => [
        id,
        { darts: 0, damage: 0, healed: 0 },
      ]),
    ),
  })
}

const setHero = (
  state: SagaState,
  id: PlayerId,
  change: Partial<Hero>,
): SagaState => ({
  ...state,
  heroes: { ...state.heroes, [id]: { ...state.heroes[id], ...change } },
})

/** Changes every hero at once. */
const mapHeroes = (
  state: SagaState,
  change: (hero: Hero) => Hero,
): SagaState => ({
  ...state,
  heroes: Object.fromEntries(
    Object.entries(state.heroes).map(([id, hero]) => [id, change(hero)]),
  ),
})

const release = (hero: Hero): Hero =>
  hero.sacked ? { ...hero, sacked: false } : hero

function count(
  state: SagaState,
  id: PlayerId,
  add: Partial<HeroStats>,
): SagaState {
  const stats = state.stats[id]
  return {
    ...state,
    stats: {
      ...state.stats,
      [id]: {
        darts: stats.darts + (add.darts ?? 0),
        damage: stats.damage + (add.damage ?? 0),
        healed: stats.healed + (add.healed ?? 0),
      },
    },
  }
}

/** Passes the turn to the next hero who can throw, counting rounds. */
function passTurn(state: SagaState): SagaState {
  const { players, fight } = state
  // Everyone after the thrower, in throwing order, and the thrower last.
  const seats = players.map((_, i) => (state.current + 1 + i) % players.length)
  let current = state.current
  let rounds = fight?.rounds ?? 0
  for (const seat of seats) {
    current = seat
    if (current === fight?.starter) rounds++
    if (canThrow(state, players[current])) break
  }
  return { ...state, current, fight: fight && { ...fight, rounds } }
}

/** The next of a crew steps up when one falls; nothing carries over. */
function wound(state: SagaState, fight: Fight, amount: number): SagaState {
  const health = fight.health - amount
  const part = fight.part + 1
  if (health > 0 || part >= FOE_NUMBERS[fight.foe].health.length) {
    return { ...state, fight: { ...fight, health: Math.max(0, health) } }
  }
  const next = partHealth(
    fight.foe,
    part,
    state.players.length,
    state.options.minutes,
  )
  return {
    ...state,
    fight: { ...fight, part, health: next, maxHealth: next },
  }
}

const fullHealth = (state: SagaState) => HERO_HEALTH[state.options.minutes]

/** The standing hero hurt the most; `null` when nobody is hurt. */
function mostWounded(state: SagaState): PlayerId | null {
  const [worst] = state.players
    .filter(
      (id) =>
        isStanding(state.heroes[id]) &&
        state.heroes[id].health < fullHealth(state),
    )
    .sort((a, b) => state.heroes[a].health - state.heroes[b].health)
  return worst ?? null
}

type Step = { state: SagaState; effect: Effect }

function attack(state: SagaState, fight: Fight, dart: Dart): Step {
  const id = thrower(state)
  if (isMiss(dart)) return { state, effect: { kind: 'nothing' } }

  if (fight.foe === 'troll' && isBull(dart)) {
    const amount = fight.health
    return {
      state: count(wound(state, fight, amount), id, { damage: amount }),
      effect: { kind: 'sunrise', amount },
    }
  }

  const draugur = isDraugur(state, id)
  const role = draugur ? null : state.heroes[id].role
  const fallen = draugur ? null : firstFallen(state)
  if (fallen !== null && isSpecial(dart)) {
    return {
      state: setHero(state, fallen, {
        health: REVIVED_HEALTH,
        fallen: null,
        sacked: false,
      }),
      effect: { kind: 'revive', target: fallen },
    }
  }

  const hurt =
    role === 'healer' && dart.segment <= HEAL_UP_TO ? mostWounded(state) : null
  if (hurt !== null) {
    const { health } = state.heroes[hurt]
    const amount = Math.min(HEAL * dart.multiplier, fullHealth(state) - health)
    return {
      state: count(setHero(state, hurt, { health: health + amount }), id, {
        healed: amount,
      }),
      effect: { kind: 'heal', amount, target: hurt },
    }
  }

  const heavy = isHeavy(dart, role)
  const base = heavy
    ? draugur
      ? DRAUGUR_HEAVY
      : HEAVY
    : ignoresScratches(fight)
      ? 0
      : SCRATCH
  const spell =
    role === 'wizard' && (isSpecial(dart) || dart.multiplier === 3) ? SPELL : 0
  const amount = Math.min(fight.health, base * dart.multiplier + spell)
  const freed =
    fight.foe === 'gryla' && heavy
      ? state.players.filter((player) => state.heroes[player].sacked)
      : []
  const opened = freed.length > 0 ? mapHeroes(state, release) : state
  return {
    state: count(wound(opened, fight, amount), id, { damage: amount }),
    effect: { kind: 'wound', amount, heavy, freed },
  }
}

function defend(state: SagaState, fight: Fight, dart: Dart): Step {
  const id = thrower(state)
  const hero = state.heroes[id]
  const blow: Blow = {
    amount: 0,
    shielded: false,
    sacked: false,
    fell: false,
    torn: false,
  }
  const done = (next: SagaState, change: Partial<Blow> = {}): Step => ({
    state: next,
    effect: { kind: 'defend', blow: { ...blow, ...change } },
  })

  const othersFree = state.players.some(
    (other) => other !== id && isFree(state.heroes[other]),
  )
  if (fight.foe === 'gryla' && isMiss(dart) && othersFree) {
    return done(setHero(state, id, { sacked: true }), { sacked: true })
  }

  const full = blowFor(fight, dart)
  if (full === 0) {
    // Someone else's shield stays up for whoever is struck next.
    return done(hero.role === 'shield' ? { ...state, shield: id } : state)
  }

  const shielded = state.shield !== null && state.shield !== id
  const amount = shielded ? Math.ceil(full / 2) : full
  const after = shielded ? { ...state, shield: null } : state
  const health = Math.max(0, hero.health - amount)
  if (health > 0) {
    return done(setHero(after, id, { health }), { amount, shielded })
  }

  const fallen = setHero(
    {
      ...after,
      falls: after.falls + 1,
      // A shield falls with its bearer.
      shield: after.shield === id ? null : after.shield,
    },
    id,
    { health: 0, fallen: after.falls },
  )
  const heroes = Object.values(fallen.heroes)
  const torn = heroes.some(isStanding) && !heroes.some(isFree)
  return done(torn ? mapHeroes(fallen, release) : fallen, {
    amount,
    shielded,
    fell: true,
    torn,
  })
}

/** The foe is down: rest, then on to the next one, or the end. */
function foeFalls(state: SagaState, foe: FoeId): SagaState {
  if (foe === BOSS) return { ...state, outcome: 'won' }
  const rested = mapHeroes(state, (hero) => ({
    ...hero,
    sacked: false,
    health: isStanding(hero)
      ? Math.min(fullHealth(state), hero.health + REST)
      : hero.health,
  }))
  const passed = passTurn({ ...rested, fight: null })
  return nextFoe({
    ...passed,
    beaten: foe,
    shield: null,
    foeNumber: passed.foeNumber + 1,
  })
}

/** Takes the left or right path; any other dart is thrown again. */
function choosePath(state: SagaState, dart: Dart): SagaState {
  const { fork, queue } = state
  if (!fork) return state
  const side = pathSide(dart)
  if (side === null) return { ...state, fork: { ...fork, again: true } }
  const chosen = fork[side]
  const other = fork[side === 'left' ? 'right' : 'left']
  return startFight(
    {
      ...state,
      beaten: null,
      lastTurn: null,
      queue: [...queue.slice(2), other],
    },
    chosen,
  )
}

/**
 * A dart at a fork chooses the path. In a fight a hero attacks with two
 * darts and defends with the third; a draugur attacks with all three. The
 * turn ends early when the foe falls.
 */
function applyDart(state: SagaState, dart: Dart): SagaState {
  if (!isValidDart(dart)) throw new RangeError('Invalid dart')
  if (isOver(state)) return state

  const id = thrower(state)
  const counted = count(state, id, { darts: 1 })
  const { fight } = counted
  if (!fight) return choosePath(counted, dart)

  const { state: next, effect } = (isDefending(state) ? defend : attack)(
    { ...counted, beaten: null },
    fight,
    dart,
  )
  const darts = [...state.turnDarts, dart]
  const effects = [...state.turnEffects, effect]
  const beaten = next.fight?.health === 0
  const lost = !Object.values(next.heroes).some(isStanding)
  if (!beaten && !lost && darts.length < DARTS_PER_TURN) {
    return { ...next, turnDarts: darts, turnEffects: effects }
  }

  const ended: SagaState = {
    ...next,
    turnDarts: [],
    turnEffects: [],
    lastTurn: { playerId: id, foe: fight.foe, darts, effects },
  }
  if (lost) return { ...ended, outcome: 'lost' }
  return beaten ? foeFalls(ended, fight.foe) : passTurn(ended)
}

function isOver(state: SagaState): boolean {
  return state.outcome !== null
}

export const saga: GameModule<SagaOptions, SagaState> = {
  id: 'saga',
  toOptions: toSagaOptions,
  prepare: (options, _slots, random) => ({
    ...options,
    foes: drawFoes(isChristmasSeason(), random),
  }),
  init,
  applyDart,
  isOver,
  currentThrower: thrower,
  // Nobody is ahead of anyone: the app records the party as one team.
  standings: (state) => state.players,
  Scoreboard,
  Status,
  PlayerSummary,
  Ending,
  aim: sagaAim,
  readingTime: (state) => (hasStory(state) ? READING_MS : 0),
}
