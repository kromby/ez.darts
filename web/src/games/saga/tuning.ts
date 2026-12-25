import type { FoeId } from './foes'

/** The journey lengths offered, in minutes for a party of four. */
export type Minutes = 5 | 15 | 30

/*
 * Every number that sets how hard and how long the game is.
 * `balance.test.ts` plays seeded games with computer players to check them.
 */

/** What a hero starts with, by length: longer journeys wear them down. */
export const HERO_HEALTH: Record<Minutes, number> = { 5: 10, 15: 10, 30: 12 }
/** What every standing hero gets back when a foe falls. */
export const REST = 3
/** The health a fallen hero returns with. */
export const REVIVED_HEALTH = 6

/** The lowest number that wounds heavily, or blocks a blow. */
export const HEAVY_FROM = 16
export const BERSERKER_HEAVY_FROM = 11
/** The highest number a healer heals with. */
export const HEAL_UP_TO = 10
export const HEAL = 2
export const HEAVY = 3
export const SCRATCH = 1
export const DRAUGUR_HEAVY = 2
/** Added to a wizard's doubles, triples and bulls. */
export const SPELL = 3

/** Foes met before the dragon. */
export const FOES_BEFORE_DRAGON: Record<Minutes, number> = {
  5: 1,
  15: 2,
  30: 5,
}

/** Multiplies every foe's health, to keep each length fair and on time. */
export const HEALTH_SCALE: Record<Minutes, number> = { 5: 0.6, 15: 0.95, 30: 1 }

export type FoeNumbers = {
  /** Health per hero in the party; one entry per part of a crew. */
  health: readonly number[]
  /** How hard it strikes, per part. */
  strength: readonly number[]
}

export const FOE_NUMBERS: Record<FoeId, FoeNumbers> = {
  bull: { health: [6], strength: [9] },
  worm: { health: [6], strength: [6] },
  troll: { health: [8], strength: [7] },
  glamur: { health: [6], strength: [7] },
  vikings: { health: [2, 2, 2], strength: [7, 7, 8] },
  gryla: { health: [6], strength: [7] },
  dragon: { health: [9], strength: [8] },
}

/** The dragon's health per hero in the shortest game. */
export const QUICK_DRAGON_HEALTH = 5
export const WORM_MAX_STRENGTH = 10
/** The lowest number that blocks under Glámur's stare. */
export const GLAMUR_BLOCK_FROM = 18
