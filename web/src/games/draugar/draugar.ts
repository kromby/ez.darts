import type { OptionValues } from '../../engine/config'
import { scatter } from '../../engine/computer'
import {
  dart as makeDart,
  isMiss,
  isValidDart,
  points,
} from '../../engine/dart'
import type { Dart } from '../../engine/dart'
import type { GameModule, PlayerId, PlayerSlot } from '../../engine/game'
import { mixSeed, seededRandom, shuffle } from '../../engine/random'
import { draugarAim } from './aim'
import Ending from './Ending'
import { ghosts, type FoeId, type GhostId } from './ghosts'
import { heroTypes, type HeroType } from './heroes'
import { drawPaths } from './journey'
import PlayerSummary from './PlayerSummary'
import {
  activeCraft,
  calming,
  chosenPath,
  curseLines,
  emptyReport,
  guardOf,
  isBrave,
  isDefending,
  isLastDart,
  isRaging,
  looks,
  rhymes,
  thrower,
  type Answer,
  type DraugarOptions,
  type DraugarState,
  type Effect,
  type Fight,
  type Hero,
  type HeroStats,
  type Meeting,
  type Report,
  type Turn,
} from './rules'
import Scoreboard from './Scoreboard'
import Status from './Status'
import {
  BACKFIRE,
  BELL,
  CHILD_CHANCE,
  COMFORT,
  COURAGE_BACK,
  FIRST_PATHS,
  FULL_COURAGE,
  GHOSTS,
  GHOST_SPREAD,
  GLAMUR_PER_GHOST,
  GLAMUR_SCALE,
  GLAMUR_STRENGTH,
  LOOK_AWAY,
  OUTLAW_COMFORT,
  PATHS,
  QUICK_SHARE,
  RAGE_DARTS,
  REST,
  RHYME,
  ROADS_PER_LEG,
  SHEPHERD_LOW,
  SPELL_FROM,
  SPELL_TO,
  TURNS_PER_PLAYER,
  UNREST,
  type Length,
  type Level,
} from './tuning'

const DARTS_AT_EYES = 3
/** Time to read the paths before a computer chooses one. */
const READING_MS = 6000
/** Time to see how the last turn went before a computer throws. */
const RECAP_MS = 1500

function readLength(value: unknown): Length {
  if (value !== 'short' && value !== 'medium' && value !== 'long') {
    throw new RangeError('The journey must be short, medium or long')
  }
  return value
}

function readLevel(value: unknown): Level {
  if (value === undefined) return 'easy'
  if (value !== 'easy' && value !== 'medium' && value !== 'hard') {
    throw new RangeError('Unknown level')
  }
  return value
}

function readHero(value: unknown): HeroType {
  if (value === undefined) return 'scholar'
  const type = heroTypes.find((name) => name === value)
  if (!type) throw new RangeError('Unknown hero')
  return type
}

/** Reads the options from the setup screen's values. */
export function toDraugarOptions(values: OptionValues): DraugarOptions {
  const { length, zero } = values
  if (zero !== undefined && zero !== 'hide' && zero !== 'flee') {
    throw new RangeError('Heroes without courage hide or flee')
  }
  return { length: readLength(length), zero: zero ?? 'hide', seed: null }
}

/** What each roll of chance is for, so no two share their numbers. */
const purposes = {
  child: 1,
  paths: 2,
  spell: 3,
  strike: 4,
  eyes: 5,
} as const

/** Chance at this point of the game: the same every time it is replayed. */
const chance = (
  { seed, thrown }: Pick<DraugarState, 'seed' | 'thrown'>,
  purpose: keyof typeof purposes,
) => seededRandom(mixSeed(seed, thrown, purposes[purpose]))

const setHero = (
  state: DraugarState,
  id: PlayerId,
  change: Partial<Hero>,
): DraugarState => ({
  ...state,
  heroes: { ...state.heroes, [id]: { ...state.heroes[id], ...change } },
})

/** Changes every hero at once. */
const mapHeroes = (
  state: DraugarState,
  change: (hero: Hero) => Hero,
): DraugarState => ({
  ...state,
  heroes: Object.fromEntries(
    Object.entries(state.heroes).map(([id, hero]) => [id, change(hero)]),
  ),
})

function count(
  state: DraugarState,
  id: PlayerId,
  add: Partial<HeroStats>,
): DraugarState {
  const stats = state.stats[id]
  return {
    ...state,
    stats: {
      ...state.stats,
      [id]: {
        darts: stats.darts + (add.darts ?? 0),
        calmed: stats.calmed + (add.calmed ?? 0),
        ways: stats.ways + (add.ways ?? 0),
      },
    },
  }
}

/** Those still here; everyone, unless somebody has hidden or fled. */
const party = ({ heroes, players }: DraugarState) =>
  players.filter((id) => isBrave(heroes[id]))

const sumOver = (state: DraugarState, table: Record<Level, number>) =>
  party(state).reduce((sum, id) => sum + table[state.heroes[id].level], 0)

/** A fresh turn for whoever is up; the sorcerer gets a new number. */
function beginTurn(state: DraugarState): DraugarState {
  const sorcerer = activeCraft(state.heroes[thrower(state)]) === 'sorcerer'
  return {
    ...state,
    turnDarts: [],
    turnEffects: [],
    threat: null,
    spell:
      state.fight && sorcerer
        ? SPELL_FROM +
          Math.floor(chance(state, 'spell')() * (SPELL_TO - SPELL_FROM + 1))
        : null,
  }
}

/** On to the next hero who is still here. */
function passTurn(state: DraugarState): DraugarState {
  const { current, heroes, players } = state
  const order = players.map(
    (_, index) => (current + 1 + index) % players.length,
  )
  const next = order.find((index) => isBrave(heroes[players[index]]))
  return { ...state, current: next ?? current }
}

const tell = (state: DraugarState, news: Partial<Report>): DraugarState => ({
  ...state,
  report: { ...(state.report ?? emptyReport), ...news },
})

function meet(state: DraugarState, foe: FoeId): DraugarState {
  const glamur = foe === 'glamur'
  const strength = glamur
    ? Math.floor(
        sumOver(state, GLAMUR_STRENGTH) * GLAMUR_SCALE[state.options.length],
      ) +
      GLAMUR_PER_GHOST * state.met.length
    : sumOver(state, UNREST)
  const fight: Fight = {
    foe,
    left: strength,
    max: strength,
    turns: 0,
    limit: glamur ? Infinity : TURNS_PER_PLAYER * party(state).length,
    helpers: glamur
      ? state.met.filter(({ calm }) => calm).map(({ ghost }) => ghost)
      : [],
    taken: { first: 0, second: 0, hidden: 0 },
  }
  // The child is on no map, so the party stays where it was.
  const place = glamur || foe === 'child' ? state.place : foe
  return beginTurn(tell({ ...state, place, fork: null, fight }, { met: foe }))
}

/** On to a crossroads, or to Glámur. */
function travel(state: DraugarState, earned: number): DraugarState {
  const { met, options, place, childLeg } = state
  const left = GHOSTS[options.length] - met.length
  if (left === 0) return meet(state, 'glamur')
  const paths = drawPaths(
    {
      from: place,
      met: met.map(({ ghost }) => ghost),
      left,
      limit: ROADS_PER_LEG[options.length],
      paths: earned,
      child: childLeg === met.length,
    },
    chance(state, 'paths'),
  )
  return beginTurn({ ...state, fight: null, fork: { paths, again: false } })
}

function init(
  options: DraugarOptions,
  slots: readonly PlayerSlot[],
): DraugarState {
  const { seed } = options
  if (slots.length === 0) throw new RangeError('The journey needs a hero')
  if (seed === null) throw new RangeError('Set the seed with prepare() first')
  // The party is one team in the record; here everyone takes their own turn.
  const players = slots.map(({ playerId }) => playerId)
  const child = chance({ seed, thrown: 0 }, 'child')
  return travel(
    {
      options,
      seed,
      players,
      heroes: Object.fromEntries(
        slots.map((slot): [PlayerId, Hero] => [
          slot.playerId,
          {
            type: readHero(slot.options?.hero),
            level: readLevel(slot.options?.level),
            courage: FULL_COURAGE,
            bell: false,
            low: false,
          },
        ]),
      ),
      current: 0,
      thrown: 0,
      // The seed only settles which lines a game starts on.
      turns: seed % 1000,
      place: 'start',
      met: [],
      childLeg:
        child() < CHILD_CHANCE
          ? Math.floor(child() * GHOSTS[options.length])
          : null,
      fork: null,
      fight: null,
      eyes: null,
      turnDarts: [],
      turnEffects: [],
      spell: null,
      threat: null,
      cover: 0,
      report: null,
      outcome: null,
      stats: Object.fromEntries(
        players.map((id): [PlayerId, HeroStats] => [
          id,
          { darts: 0, calmed: 0, ways: 0 },
        ]),
      ),
    },
    FIRST_PATHS,
  )
}

type Thrown = { state: DraugarState; effect: Effect }

/** Takes unrest or strength from the foe. */
function lower(state: DraugarState, fight: Fight, amount: number) {
  const taken = Math.min(fight.left, amount)
  const next: Fight = { ...fight, left: fight.left - taken }
  return {
    state: count({ ...state, fight: next }, thrower(state), { calmed: taken }),
    raged: isRaging(next) && !isRaging(fight) && next.left > 0,
  }
}

/** Notes a poor dart of the shepherd's, for the next one. */
function noteLow(state: DraugarState, dart: Dart): DraugarState {
  const id = thrower(state)
  return activeCraft(state.heroes[id]) === 'shepherd'
    ? setHero(state, id, { low: points(dart) < SHEPHERD_LOW })
    : state
}

function calm(state: DraugarState, fight: Fight, dart: Dart): Thrown {
  const { amount, way, helper, rhyme } = calming(state, fight, dart)
  const { state: lowered, raged } = lower(state, fight, amount)
  const now = lowered.fight ?? fight
  const helped = {
    ...lowered,
    fight: {
      ...now,
      helpers: now.helpers.filter((ghost) => ghost !== helper),
      taken: way ? { ...now.taken, [way]: now.taken[way] + 1 } : now.taken,
    },
  }
  return {
    state: noteLow(
      count(helped, thrower(state), { ways: way || helper ? 1 : 0 }),
      dart,
    ),
    effect: {
      kind: 'calm',
      amount,
      way,
      taken: way ? fight.taken[way] : 0,
      helper,
      rhyme,
      raged,
    },
  }
}

/** The points of the ghost's own throw at a hero. */
function strikeAt(state: DraugarState, fight: Fight): number {
  const random = chance(state, 'strike')
  const { level } = state.heroes[thrower(state)]
  const mild = fight.foe !== 'glamur' && ghosts[fight.foe].mild
  const target = mild ? makeDart(10, 1) : makeDart(20, 3)
  const darts = isRaging(fight) ? RAGE_DARTS : 1
  let total = 0
  for (let index = 0; index < darts; index++) {
    total += points(scatter(target, GHOST_SPREAD[level], random))
  }
  return total
}

/**
 * Before the last dart the foe shows what it is up to, so the hero can choose
 * between defending and going on. An outlaw stands outside the sailor's
 * cover.
 */
function threaten(state: DraugarState, fight: Fight): DraugarState {
  if (!isLastDart(state)) return state
  const hero = state.heroes[thrower(state)]
  const cover = activeCraft(hero) === 'outlaw' ? 0 : state.cover
  const bell = hero.bell ? BELL : 0
  const threat = Math.max(0, strikeAt(state, fight) - cover - bell)
  return { ...state, threat }
}

/** The hero with the least courage, among those who still have some. */
function mostShaken(state: DraugarState): PlayerId | null {
  const [least] = state.players
    .filter((id) => isBrave(state.heroes[id]))
    .sort((a, b) => state.heroes[a].courage - state.heroes[b].courage)
  return least !== undefined && state.heroes[least].courage < FULL_COURAGE
    ? least
    : null
}

/** A dart to defend with. A rhyme can still calm the ghost with it. */
function defend(state: DraugarState, fight: Fight, dart: Dart): Thrown {
  const rhyme = rhymes(state, dart)
  const amount = rhyme ? RHYME : 0
  const guard = guardOf(state, dart)
  const { state: lowered, raged } = lower(state, fight, amount)
  return {
    state: noteLow(lowered, dart),
    effect: { kind: 'defend', amount, rhyme, raged, guard },
  }
}

/**
 * The end of a turn the foe is still standing after. The bell rings first,
 * then the hero faces the threat, and last come the sorcerer's price and the
 * midwife's comfort.
 */
function answer(before: DraugarState, darts: Dart[], effect: Effect) {
  const id = thrower(before)
  const { bell, courage } = before.heroes[id]
  const craft = activeCraft(before.heroes[id])
  const threat = before.threat ?? 0
  const guard = effect.kind === 'defend' ? effect.guard : 0
  const rang = craft === 'ringer' && !darts.some(isMiss)
  // A bell from before is in the threat already.
  const ringing = rang && !bell ? BELL : 0
  const fright = Math.max(0, threat - guard - ringing)
  const cover = craft === 'sailor' ? Math.max(0, guard - threat) : 0
  const backfired =
    before.spell !== null &&
    !darts.some(({ segment }) => segment === before.spell)
  const lost = fright + (backfired ? BACKFIRE : 0)

  const rung = rang
    ? mapHeroes(before, (hero) => ({ ...hero, bell: true }))
    : before
  let state = setHero({ ...rung, cover }, id, {
    courage: Math.max(0, courage - lost),
    bell: false,
  })
  const comforted =
    activeCraft(state.heroes[id]) === 'midwife' ? mostShaken(state) : null
  if (comforted !== null) {
    const hero = state.heroes[comforted]
    const comfort = activeCraft(hero) === 'outlaw' ? OUTLAW_COMFORT : COMFORT
    state = setHero(state, comforted, {
      courage: Math.min(FULL_COURAGE, hero.courage + comfort),
    })
  }
  const told: Answer = {
    defended: effect.kind === 'defend',
    threat,
    fright,
    rang,
    cover: cover > 0,
    backfired,
    comforted,
  }
  return { state, told }
}

/** Whoever hid comes out again; whoever fled is gone. */
function comeBack(state: DraugarState): DraugarState {
  if (state.options.zero === 'flee') return state
  const back = state.players.filter((id) => !isBrave(state.heroes[id]))
  const found = mapHeroes(state, (hero) =>
    isBrave(hero) ? hero : { ...hero, courage: COURAGE_BACK },
  )
  return tell(found, { back })
}

/** The ghost is calm, or has gone: gather courage and travel on. */
function part(state: DraugarState, fight: Fight, ghost: GhostId): DraugarState {
  const calmed = fight.left === 0
  const meeting: Meeting = { ghost, calm: calmed }
  const quick = fight.turns <= fight.limit * QUICK_SHARE
  const late = quick ? PATHS.quick : PATHS.late
  const rested = mapHeroes(state, (hero) =>
    isBrave(hero)
      ? { ...hero, courage: Math.min(FULL_COURAGE, hero.courage + REST) }
      : hero,
  )
  return travel(
    tell(
      {
        ...passTurn(comeBack(rested)),
        fight: null,
        met: [...state.met, meeting],
      },
      { parted: meeting },
    ),
    calmed ? late : PATHS.never,
  )
}

/** Glámur is down, and everyone must look away from his eyes. */
function openEyes(state: DraugarState): DraugarState {
  const random = chance(state, 'eyes')
  const { players } = state
  const lines = shuffle(curseLines, random)
  return beginTurn(
    tell(
      {
        ...passTurn(comeBack(state)),
        fight: null,
        eyes: {
          targets: Object.fromEntries(
            players.map((id) => [id, 1 + Math.floor(random() * 20)]),
          ),
          curses: Object.fromEntries(
            players.map((id, index) => [id, lines[index % lines.length]]),
          ),
          escaped: {},
        },
      },
      { eyes: true },
    ),
  )
}

const endedTurn = (
  state: DraugarState,
  foe: FoeId,
  darts: Dart[],
  effects: Effect[],
  change: Partial<Turn> = {},
): DraugarState =>
  tell(
    { ...state, turns: state.turns + 1 },
    {
      turn: {
        playerId: thrower(state),
        foe,
        darts,
        effects,
        answer: null,
        fell: false,
        escaped: null,
        line: state.turns,
        ...change,
      },
    },
  )

function throwInFight(
  state: DraugarState,
  fight: Fight,
  dart: Dart,
): DraugarState {
  const id = thrower(state)
  const last = isLastDart(state)
  const step = isDefending(state, dart)
    ? defend(state, fight, dart)
    : calm(state, fight, dart)
  const darts = [...state.turnDarts, dart]
  const effects = [...state.turnEffects, step.effect]
  const now = step.state.fight ?? fight
  const next = { ...step.state, turnDarts: darts, turnEffects: effects }
  if (now.left > 0 && !last) return threaten(next, now)

  const done: Fight = { ...now, turns: now.turns + 1 }
  const { state: answered, told } =
    now.left > 0
      ? answer(step.state, darts, step.effect)
      : { state: step.state, told: null }
  const ended = endedTurn(
    { ...answered, fight: done },
    done.foe,
    darts,
    effects,
    { answer: told, fell: !isBrave(answered.heroes[id]) },
  )
  const alone = party(ended).length === 0
  if (alone && (done.foe === 'glamur' || state.options.zero === 'flee')) {
    return { ...ended, outcome: 'lost' }
  }
  if (done.foe === 'glamur') {
    return done.left === 0 ? openEyes(ended) : beginTurn(passTurn(ended))
  }
  // With everyone hiding, the ghost has nobody to stay for.
  return done.left === 0 || done.turns >= done.limit || alone
    ? part(ended, done, done.foe)
    : beginTurn(passTurn(ended))
}

/** Three darts at a number; the turn ends once it can only go one way. */
function throwAtEyes(state: DraugarState, dart: Dart): DraugarState {
  const { eyes } = state
  if (!eyes) return state
  const id = thrower(state)
  const hit = dart.segment === eyes.targets[id]
  const next: DraugarState = {
    ...state,
    turnDarts: [...state.turnDarts, dart],
    turnEffects: [...state.turnEffects, { kind: 'look', hit }],
  }
  const missing = LOOK_AWAY[state.heroes[id].level] - looks(next)
  const dartsLeft = DARTS_AT_EYES - next.turnDarts.length
  if (missing > 0 && missing <= dartsLeft) return next

  const escaped = { ...eyes.escaped, [id]: missing <= 0 }
  const ended = endedTurn(
    { ...next, eyes: { ...eyes, escaped } },
    'glamur',
    next.turnDarts,
    next.turnEffects,
    { escaped: missing <= 0 },
  )
  return Object.keys(escaped).length === party(state).length
    ? { ...ended, turnDarts: [], turnEffects: [], outcome: 'won' }
    : beginTurn(passTurn(ended))
}

/** Takes a path; a dart in no part of the board is thrown again. */
function throwAtFork(state: DraugarState, dart: Dart): DraugarState {
  const { fork } = state
  if (!fork) return state
  const path = chosenPath(fork, dart)
  return path === null
    ? { ...state, fork: { ...fork, again: true } }
    : meet(state, path)
}

/**
 * A dart at a crossroads chooses the path. With a ghost, the darts calm it,
 * and before the last one it throws a dart of its own, which is not in the
 * log. The hero then defends, or goes on calming (`alt`) and takes what
 * comes. Last is a throw each at Glámur's eyes.
 */
function applyDart(before: DraugarState, dart: Dart): DraugarState {
  if (!isValidDart(dart)) throw new RangeError('Invalid dart')
  if (isOver(before)) return before
  const state = count(
    { ...before, report: null, thrown: before.thrown + 1 },
    thrower(before),
    { darts: 1 },
  )
  if (state.fight) return throwInFight(state, state.fight, dart)
  return state.eyes ? throwAtEyes(state, dart) : throwAtFork(state, dart)
}

function isOver(state: DraugarState): boolean {
  return state.outcome !== null
}

export const draugar: GameModule<DraugarOptions, DraugarState> = {
  id: 'draugar',
  toOptions: toDraugarOptions,
  prepare: (options, _slots, random) => ({
    ...options,
    seed: Math.floor(random() * 2 ** 32),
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
  aim: draugarAim,
  readingTime: ({ fork, report }) =>
    fork ? READING_MS : report?.turn ? RECAP_MS : 0,
}
