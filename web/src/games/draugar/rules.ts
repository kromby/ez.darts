// Kept apart from draugar.ts so its components can use these without an
// import cycle. Everything here is pure.
import { isMiss, points, type Dart } from '../../engine/dart'
import type { PlayerId } from '../../engine/game'
import {
  ghosts,
  quarterOf,
  wayNames,
  type FoeId,
  type GhostId,
  type Quarter,
  type Way,
} from './ghosts'
import { craftOf, type Craft, type HeroType } from './heroes'
import type { Place } from './journey'
import {
  FULL_COURAGE,
  GHOSTS,
  GUARD,
  HELP,
  HIDDEN_WAY_BONUS,
  OUTLAW_GRIT,
  OUTLAW_HELP,
  RHYME,
  SAILOR_GUARD,
  SCHOLAR_HELP,
  SHAKEN,
  SHEPHERD_BONUS,
  SHEPHERD_CAP,
  SMALL_WAY_BONUS,
  WAY_BONUS,
  type Length,
  type Level,
} from './tuning'

/** What becomes of a hero with no courage: hides from this foe, or flees. */
export type Zero = 'hide' | 'flee'

export type DraugarOptions = {
  length: Length
  zero: Zero
  /** All the chance in the game comes from this number, set in `prepare`. */
  seed: number | null
}

export type Hero = {
  type: HeroType
  level: Level
  /** 0 when the hero has hidden or fled, and throws no more for now. */
  courage: number
  /** The bell softens the next blow. */
  bell: boolean
  /** The shepherd's last dart gave little, so the next one gets more. */
  low: boolean
}

export type HeroStats = {
  darts: number
  /** Unrest and strength taken away. */
  calmed: number
  /** Ways hit and ghosts called to help. */
  ways: number
}

export type Meeting = { ghost: GhostId; calm: boolean }

/** A ghost to calm, or Glámur to wrestle. */
export type Fight = {
  foe: FoeId
  /** Unrest, or Glámur's strength, left. */
  left: number
  max: number
  /** Turns finished with this foe. */
  turns: number
  /** Turns before a ghost loses its patience. Glámur has plenty. */
  limit: number
  /** Ghosts waiting to help against Glámur, in the order they were met. */
  helpers: GhostId[]
  /** How often each way has been taken with this ghost, by anyone. */
  taken: Record<Way, number>
}

/**
 * A way is a thing done once, such as letting the boy in; whoever comes next
 * goes on from there, such as warming him by the fire.
 */
export type Step = 'ways' | 'then'
export const stepOf = (taken: number): Step => (taken === 0 ? 'ways' : 'then')

export type Fork = {
  /** Two or three. */
  paths: GhostId[]
  /** The last dart chose none of them. */
  again: boolean
}

/** The lines of the curse; enough that a party gets one each. */
export const curseLines = [
  ...(['c0', 'c1', 'c2', 'c3', 'c4'] as const),
  ...(['c5', 'c6', 'c7', 'c8', 'c9'] as const),
]
export type Curse = (typeof curseLines)[number]

/** Everyone's last throw, to look away from Glámur's eyes. */
export type Eyes = {
  targets: Record<PlayerId, number>
  /** The line each player gets if they fail. */
  curses: Record<PlayerId, Curse>
  /** Who has thrown, and whether they looked away in time. */
  escaped: Record<PlayerId, boolean>
}

/** What one dart did. */
export type Effect =
  | {
      kind: 'calm'
      amount: number
      way: Way | null
      /** How often the way had been taken before. */
      taken: number
      helper: GhostId | null
      rhyme: boolean
      /** Glámur lost half his strength with this dart. */
      raged: boolean
    }
  | {
      kind: 'defend'
      /** Unrest taken by a rhyme with the defence dart. */
      amount: number
      rhyme: boolean
      raged: boolean
      /** What the dart takes off the threat. */
      guard: number
    }
  | { kind: 'look'; hit: boolean }

/** What came back at the hero when the turn was over. */
export type Answer = {
  /** The hero's last dart was a defence. */
  defended: boolean
  /** What there was to be afraid of, before the last dart. */
  threat: number
  /** Courage lost to it. */
  fright: number
  rang: boolean
  /** The sailor's cover for the next hero. */
  cover: boolean
  backfired: boolean
  comforted: PlayerId | null
}

export type Turn = {
  playerId: PlayerId
  foe: FoeId
  darts: Dart[]
  effects: Effect[]
  /** `null` when the foe was done for, and at Glámur's eyes. */
  answer: Answer | null
  /** Courage ran out in this turn. */
  fell: boolean
  /** Set at Glámur's eyes. */
  escaped: boolean | null
  /** Counts the turns, so lines that say the same take turns too. */
  line: number
}

/** What there is to tell once a turn or a meeting ends. */
export type Report = {
  turn: Turn | null
  /** The ghost who has just been calmed, or has gone. */
  parted: Meeting | null
  /** Heroes who come out of hiding. */
  back: PlayerId[]
  /** Who now stands before the party. */
  met: FoeId | null
  /** Glámur is down and his eyes are on the party. */
  eyes: boolean
}

export const emptyReport: Report = {
  turn: null,
  parted: null,
  back: [],
  met: null,
  eyes: false,
}

/** A way nobody has heard the story of yet with this ghost. */
export const isNewDeed = (effect: Effect) =>
  effect.kind === 'calm' && effect.way !== null && effect.taken < 2

/**
 * Whether there is a story to stop for. Most turns only move the bars, and
 * a line on the card says enough about those.
 */
export function isNews({ turn, parted, met, eyes }: Report): boolean {
  if (parted || met || eyes) return true
  if (!turn) return false
  return (
    turn.fell ||
    turn.escaped !== null ||
    turn.effects.some(
      (effect) =>
        isNewDeed(effect) ||
        (effect.kind !== 'look' && effect.raged) ||
        (effect.kind === 'calm' && effect.helper !== null),
    )
  )
}

/** One thing to read, and then the next. */
export type Page = {
  /** A ghost is calm or Glámur is down, which deserves the whole screen. */
  moment: boolean
  report: Report
}

/** The story so far, with whoever comes next on a page of their own. */
export function storyPages(report: Report): Page[] {
  if (!isNews(report)) return []
  const { parted, met, eyes } = report
  const moment = eyes || parted?.calm === true
  if (!parted || !met) return [{ moment, report }]
  return [
    { moment, report: { ...report, met: null } },
    { moment: false, report: { ...emptyReport, met } },
  ]
}

export type DraugarState = {
  options: DraugarOptions
  seed: number
  /** In throwing order. */
  players: PlayerId[]
  heroes: Record<PlayerId, Hero>
  /** Index into `players` of who throws next. */
  current: number
  /** Darts thrown so far; with the seed it settles all chance. */
  thrown: number
  /** Turns finished so far, at every foe. */
  turns: number
  place: Place
  met: Meeting[]
  /** The leg the child waits on, from 0; `null` in most games. */
  childLeg: number | null
  /** Exactly one of these three is set while the game is on. */
  fork: Fork | null
  fight: Fight | null
  eyes: Eyes | null
  turnDarts: Dart[]
  turnEffects: Effect[]
  /** The sorcerer's number this turn. */
  spell: number | null
  /**
   * How much courage the foe would take from the thrower as things are. Known
   * once a turn is down to its last dart.
   */
  threat: number | null
  /** The sailor's cover for the next hero. */
  cover: number
  report: Report | null
  outcome: 'won' | 'lost' | null
  stats: Record<PlayerId, HeroStats>
}

/** The parts of the board that choose a path, clockwise from the top. */
export type Zone = 'left' | 'right' | 'top' | 'lowerRight' | 'lowerLeft'

const zones: Record<Zone, readonly number[]> = {
  left: [5, 12, 9, 14, 11, 8, 16, 7, 19],
  right: [1, 18, 4, 13, 6, 10, 15, 2, 17],
  top: [9, 12, 5, 20, 1, 18, 4],
  lowerRight: [13, 6, 10, 15, 2, 17],
  lowerLeft: [19, 7, 16, 8, 11, 14],
}

/** Where to throw for each path. */
export function pathZones({ paths }: Fork): readonly Zone[] {
  return paths.length === 2
    ? ['left', 'right']
    : ['lowerLeft', 'top', 'lowerRight']
}

/** The path a dart chooses; `null` when it is thrown again. */
export function chosenPath(fork: Fork, dart: Dart): GhostId | null {
  const index = pathZones(fork).findIndex((zone) =>
    zones[zone].includes(dart.segment),
  )
  return fork.paths[index] ?? null
}

export const thrower = (state: DraugarState): PlayerId =>
  state.players[state.current]

/** Still here: at 0 courage the hero has hidden or fled. */
export const isBrave = (hero: Hero) => hero.courage > 0

/** The hero's craft while they are here to use it. */
export const activeCraft = (hero: Hero): Craft | null =>
  isBrave(hero) ? craftOf(hero.type) : null

/** Darts in the thrower's turn: a shaken hero has one fewer. */
export function turnLength(state: DraugarState): number {
  if (state.eyes) return 3
  return state.heroes[thrower(state)].courage < SHAKEN ? 2 : 3
}

/** The turn is down to the dart that can calm or defend. */
export const isLastDart = (state: DraugarState): boolean =>
  state.fight !== null && state.turnDarts.length === turnLength(state) - 1

/** Whether the next dart is a choice: with no threat there is none. */
export const isChoosing = (state: DraugarState): boolean =>
  isLastDart(state) && (state.threat ?? 0) > 0

/** Whether a dart defends; with `alt` the hero goes on calming instead. */
export const isDefending = (state: DraugarState, { alt }: Pick<Dart, 'alt'>) =>
  isChoosing(state) && !alt

export const totalFoes = ({ length }: DraugarOptions) => GHOSTS[length] + 1

/** Half of Glámur's strength is gone, so he throws two darts. */
export const isRaging = ({ foe, left, max }: Fight) =>
  foe === 'glamur' && left <= max / 2

/** The ways this hero knows. */
export function knownWays(type: HeroType): readonly Way[] {
  switch (craftOf(type)) {
    case 'scholar':
      return wayNames
    case 'sailor':
      return ['first']
    default:
      return ['first', 'second']
  }
}

/** Ways already used in this turn; each works once. */
export const usedWays = (state: DraugarState): Way[] =>
  state.turnEffects.flatMap((effect) =>
    effect.kind === 'calm' && effect.way ? [effect.way] : [],
  )

function wayBonus(way: Way, craft: Craft): number {
  if (way === 'hidden') return HIDDEN_WAY_BONUS
  return craft === 'midwife' || craft === 'poet' ? SMALL_WAY_BONUS : WAY_BONUS
}

function helpBonus(craft: Craft): number {
  switch (craft) {
    case 'scholar':
      return SCHOLAR_HELP
    case 'outlaw':
      return OUTLAW_HELP
    default:
      return HELP
  }
}

/** The quarter a ghost helps from: that of its first way. */
export const helperQuarter = (ghost: GhostId): Quarter =>
  ghosts[ghost].ways.first

/** The way the dart opens, or the ghost it calls, and what that adds. */
function findHelp(state: DraugarState, fight: Fight, dart: Dart) {
  const none = { way: null, helper: null, bonus: 0 }
  const quarter = quarterOf(dart)
  if (quarter === null) return none
  const { type } = state.heroes[thrower(state)]
  const craft = craftOf(type)

  if (fight.foe === 'glamur') {
    const called = state.turnEffects.some(
      (effect) => effect.kind === 'calm' && effect.helper !== null,
    )
    // The sailor calls one ghost a turn.
    if (craft === 'sailor' && called) return none
    const helper = fight.helpers.find(
      (ghost) => helperQuarter(ghost) === quarter,
    )
    return helper ? { way: null, helper, bonus: helpBonus(craft) } : none
  }

  const { ways } = ghosts[fight.foe]
  const used = usedWays(state)
  const way = knownWays(type).find(
    (name) => ways[name] === quarter && !used.includes(name),
  )
  return way ? { way, helper: null, bonus: wayBonus(way, craft) } : none
}

/** The board's points; the shepherd evens out good darts and poor ones. */
function basePoints(hero: Hero, dart: Dart): number {
  if (activeCraft(hero) !== 'shepherd') return points(dart)
  return Math.min(SHEPHERD_CAP, points(dart)) + (hero.low ? SHEPHERD_BONUS : 0)
}

/** Whether the dart makes the poet's turn rhyme: once a turn. */
export function rhymes(state: DraugarState, dart: Dart): boolean {
  return (
    activeCraft(state.heroes[thrower(state)]) === 'poet' &&
    !isMiss(dart) &&
    state.turnDarts.some(({ segment }) => segment === dart.segment) &&
    !state.turnEffects.some((effect) => effect.kind === 'calm' && effect.rhyme)
  )
}

const hitsSpell = (state: DraugarState, dart: Dart) =>
  state.spell !== null && dart.segment === state.spell

/** What a calming dart takes from the foe, and what it sets off. */
export function calming(state: DraugarState, fight: Fight, dart: Dart) {
  const hero = state.heroes[thrower(state)]
  const { way, helper, bonus } = findHelp(state, fight, dart)
  let amount = basePoints(hero, dart) + bonus
  if (activeCraft(hero) === 'outlaw' && !isMiss(dart)) {
    amount += OUTLAW_GRIT * Math.floor((FULL_COURAGE - hero.courage) / 10)
  }
  if (hitsSpell(state, dart)) amount *= 2
  const rhyme = rhymes(state, dart)
  if (rhyme) amount += RHYME
  return { amount, way, helper, rhyme }
}

/** What a defence dart takes off the threat. */
export function guardOf(state: DraugarState, dart: Dart): number {
  const hero = state.heroes[thrower(state)]
  let amount = basePoints(hero, dart)
  const craft = activeCraft(hero)
  if (craft === 'scholar') amount = Math.floor(amount / 2)
  if (craft === 'sailor') amount = Math.floor(amount * SAILOR_GUARD)
  if (hitsSpell(state, dart)) amount *= 2
  return Math.floor(amount * GUARD)
}

/** Hits so far at Glámur's eyes. */
export const looks = (state: DraugarState): number =>
  state.turnEffects.filter((effect) => effect.kind === 'look' && effect.hit)
    .length

/** The curse a player carries home; `null` when they got away. */
export function curseOf(state: DraugarState, id: PlayerId): Curse | null {
  const { eyes } = state
  return eyes && eyes.escaped[id] === false ? eyes.curses[id] : null
}
