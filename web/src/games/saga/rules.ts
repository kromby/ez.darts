// Kept apart from saga.ts so its components can use these without an
// import cycle. Everything here is pure.
import { BULL, isBull, isMiss, type Dart } from '../../engine/dart'
import type { PlayerId } from '../../engine/game'
import type { FoeId } from './foes'
import {
  BERSERKER_HEAVY_FROM,
  FOES_BEFORE_DRAGON,
  FOE_NUMBERS,
  GLAMUR_BLOCK_FROM,
  HEALTH_SCALE,
  HEAVY_FROM,
  QUICK_DRAGON_HEALTH,
  WORM_MAX_STRENGTH,
  type Minutes,
} from './tuning'

export type Role = 'berserker' | 'healer' | 'shield' | 'wizard'
export type Falling = 'draugur' | 'revive' | 'gone'

export type SagaOptions = {
  minutes: Minutes
  falling: Falling
  /** The foes on the way in the order they are offered, from `prepare`. */
  foes: FoeId[] | null
}

export type Hero = {
  role: Role
  health: number
  /** When they fell: 0 for the first to fall. `null` while standing. */
  fallen: number | null
  /** Held in Grýla's sack. */
  sacked: boolean
}

export type HeroStats = { darts: number; damage: number; healed: number }

export type Fight = {
  foe: FoeId
  health: number
  maxHealth: number
  /** Which of a crew is up; 0 for a foe on its own. */
  part: number
  /** Times the turn has come back round to who started the fight. */
  rounds: number
  /** Index of the player who started the fight. */
  starter: number
}

export type Fork = {
  left: FoeId
  right: FoeId
  /** The last dart chose neither path. */
  again: boolean
}

/** What one dart did. */
export type Effect =
  | { kind: 'nothing' }
  | { kind: 'wound'; amount: number; heavy: boolean; freed: PlayerId[] }
  | { kind: 'heal'; amount: number; target: PlayerId }
  | { kind: 'revive'; target: PlayerId }
  /** The night troll turned to stone. */
  | { kind: 'sunrise'; amount: number }
  | { kind: 'defend'; blow: Blow }

export type Blow = {
  /** Health lost; 0 for a block. */
  amount: number
  /** A friend's shield took half. */
  shielded: boolean
  sacked: boolean
  fell: boolean
  /** Grýla's sack tore, as nobody free was left. */
  torn: boolean
}

export type SagaTurn = {
  playerId: PlayerId
  foe: FoeId
  darts: Dart[]
  effects: Effect[]
}

export type SagaState = {
  options: SagaOptions
  /** In throwing order. */
  players: PlayerId[]
  heroes: Record<PlayerId, Hero>
  /** Index into `players` of who throws next. */
  current: number
  /** Foes on the way not met yet. */
  queue: FoeId[]
  /** The fight on now, or the next one while at a fork; from 1. */
  foeNumber: number
  /** Exactly one of `fork` and `fight` is set while the game is on. */
  fork: Fork | null
  fight: Fight | null
  /** The foe that has just fallen, until the next dart. */
  beaten: FoeId | null
  turnDarts: Dart[]
  turnEffects: Effect[]
  lastTurn: SagaTurn | null
  /** The shield-bearer covering the next hero to be struck. */
  shield: PlayerId | null
  /** Falls so far, to tell who fell first. */
  falls: number
  outcome: 'won' | 'lost' | null
  stats: Record<PlayerId, HeroStats>
}

const LEFT = new Set([5, 12, 9, 14, 11, 8, 16, 7, 19])
const RIGHT = new Set([1, 18, 4, 13, 6, 10, 15, 2, 17])

/** The path a dart chooses; `null` for 20, 3, bull and a miss. */
export function pathSide(dart: Dart): 'left' | 'right' | null {
  if (isMiss(dart)) return null
  if (LEFT.has(dart.segment)) return 'left'
  return RIGHT.has(dart.segment) ? 'right' : null
}

export function totalFoes(options: SagaOptions): number {
  return FOES_BEFORE_DRAGON[options.minutes] + 1
}

export function partHealth(
  foe: FoeId,
  part: number,
  heroes: number,
  minutes: Minutes,
): number {
  const perHero =
    foe === 'dragon' && minutes === 5
      ? QUICK_DRAGON_HEALTH
      : FOE_NUMBERS[foe].health[part]
  return Math.max(1, Math.round(perHero * heroes * HEALTH_SCALE[minutes]))
}

/** How hard the foe strikes now. */
export function strengthOf({ foe, part, rounds }: Fight): number {
  const strength = FOE_NUMBERS[foe].strength[part]
  return foe === 'worm'
    ? Math.min(WORM_MAX_STRENGTH, strength + rounds)
    : strength
}

/** The dragon breathes fire every second round. */
export function breathesFire({ foe, rounds }: Fight): boolean {
  return foe === 'dragon' && rounds % 2 === 1
}

/** The lowest number that blocks the foe. */
export function blockFrom({ foe }: Fight): number {
  return foe === 'glamur' ? GLAMUR_BLOCK_FROM : HEAVY_FROM
}

/** The second of the viking crew shrugs off scratches. */
export function ignoresScratches({ foe, part }: Fight): boolean {
  return foe === 'vikings' && part === 1
}

/** The bull counts as a high number. */
function atLeast(dart: Dart, lowest: number): boolean {
  return !isMiss(dart) && (dart.segment === BULL || dart.segment >= lowest)
}

/** Whether an attack dart wounds heavily. */
export function isHeavy(dart: Dart, role: Role | null): boolean {
  return atLeast(dart, role === 'berserker' ? BERSERKER_HEAVY_FROM : HEAVY_FROM)
}

/** A dart that brings a fallen friend back, or casts a wizard's spell. */
export function isSpecial(dart: Dart): boolean {
  return isBull(dart) || dart.multiplier === 2
}

/** Health lost to a blow, before any shield. */
export function blowFor(fight: Fight, dart: Dart): number {
  const strength = strengthOf(fight)
  const half = Math.ceil(strength / 2)
  if (isMiss(dart)) return strength
  const high = atLeast(dart, blockFrom(fight))
  if (breathesFire(fight)) return high ? half : strength
  return high ? 0 : half
}

export const isStanding = (hero: Hero) => hero.fallen === null
/** Standing and not in the sack. */
export const isFree = (hero: Hero) => isStanding(hero) && !hero.sacked

/** Whether a hero takes turns: free, or back as a draugur. */
export function canThrow(state: SagaState, id: PlayerId): boolean {
  const hero = state.heroes[id]
  return (
    isFree(hero) || (!isStanding(hero) && state.options.falling === 'draugur')
  )
}

export function thrower(state: SagaState): PlayerId {
  return state.players[state.current]
}

export function isDraugur(state: SagaState, id: PlayerId): boolean {
  return state.options.falling === 'draugur' && !isStanding(state.heroes[id])
}

/** Whether the next dart is a defence rather than an attack. */
export function isDefending(state: SagaState): boolean {
  return (
    state.fight !== null &&
    state.turnDarts.length === 2 &&
    !isDraugur(state, thrower(state))
  )
}

/** The hero who fell first, if fallen heroes can come back. */
export function firstFallen(state: SagaState): PlayerId | null {
  if (state.options.falling === 'gone') return null
  const [first] = state.players
    .filter((id) => !isStanding(state.heroes[id]))
    .sort(
      (a, b) => (state.heroes[a].fallen ?? 0) - (state.heroes[b].fallen ?? 0),
    )
  return first ?? null
}

/** A fight no dart has been thrown in yet. */
function isFresh({ fight, current, turnDarts }: SagaState): boolean {
  return (
    fight !== null &&
    fight.rounds === 0 &&
    current === fight.starter &&
    turnDarts.length === 0
  )
}

/** Whether there is story to read: at a fork, or when a foe appears. */
export function hasStory(state: SagaState): boolean {
  return state.fork !== null || isFresh(state)
}
