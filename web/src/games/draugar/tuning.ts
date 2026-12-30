/*
 * Every number that sets how hard and how long the game is.
 * `balance.test.ts` plays seeded games with computer players to check them.
 */

export type Length = 'short' | 'medium' | 'long'
/** How hard the game is on one player, chosen in the setup. */
export type Level = 'easy' | 'medium' | 'hard'

/** Ghosts met before Glámur. */
export const GHOSTS: Record<Length, number> = { short: 2, medium: 4, long: 7 }
/** The most roads travelled between two ghosts. */
export const ROADS_PER_LEG: Record<Length, number> = {
  short: 3,
  medium: 2,
  long: 2,
}
/** Paths at the first crossroads. */
export const FIRST_PATHS = 3
/**
 * Paths after a ghost was calmed quickly, calmed late, or not calmed. Never
 * only one, so there is always something to choose between two ghosts.
 */
export const PATHS = { quick: 3, late: 2, never: 2 }
/** The share of the turns that still counts as quick. */
export const QUICK_SHARE = 0.75
/** Turns each player gets with a ghost. */
export const TURNS_PER_PLAYER = 2
/** How often the child with the rhyme is on one of the paths. */
export const CHILD_CHANCE = 0.25

export const FULL_COURAGE = 100
/** With less than this a hero has one dart fewer. */
export const SHAKEN = 20
/** What a hero who hid comes back with after a ghost. */
export const COURAGE_BACK = 30
/** What every other hero gets after a ghost. */
export const REST = 10

/** Unrest a player adds to every ghost. */
export const UNREST: Record<Level, number> = {
  easy: 95,
  medium: 115,
  hard: 150,
}
/** How far a ghost's dart lands from its aim at a player, in millimetres. */
export const GHOST_SPREAD: Record<Level, number> = {
  easy: 26,
  medium: 20,
  hard: 14,
}

/** Strength a player adds to Glámur. */
export const GLAMUR_STRENGTH: Record<Level, number> = {
  easy: 120,
  medium: 150,
  hard: 240,
}
/** Strength Glámur gets for every ghost met, calmed or not. */
export const GLAMUR_PER_GHOST = 40
/** Multiplies the players' part of Glámur's strength. */
export const GLAMUR_SCALE: Record<Length, number> = {
  short: 0.75,
  medium: 1,
  long: 1,
}
/** Glámur's darts once half his strength is gone. */
export const RAGE_DARTS = 2

/** Added to a dart that hits a way to calm a ghost. */
export const WAY_BONUS = 20
export const SMALL_WAY_BONUS = 10
export const HIDDEN_WAY_BONUS = 30
/** Added to the dart that calls a ghost to help against Glámur. */
export const HELP = 40
export const SCHOLAR_HELP = 50
export const OUTLAW_HELP = 20

/** How much of a defence dart comes off the threat. */
export const GUARD = 1
/** What the midwife gives the hero with the least courage. */
export const COMFORT = 8
export const OUTLAW_COMFORT = 4
/** Multiplies the sailor's defence dart. */
export const SAILOR_GUARD = 1.5
/** The most the board gives the shepherd for one dart. */
export const SHEPHERD_CAP = 40
/** A shepherd's dart below this adds to the next one. */
export const SHEPHERD_LOW = 10
export const SHEPHERD_BONUS = 10
export const RHYME = 30
/** Added to the outlaw's darts for every full 10 of courage gone. */
export const OUTLAW_GRIT = 2
/** The sorcerer's number, drawn every turn. */
export const SPELL_FROM = 10
export const SPELL_TO = 20
export const BACKFIRE = 5
/** What the bell takes off the next blow to every hero. */
export const BELL = 5

/** Hits needed to look away from Glámur's eyes. */
export const LOOK_AWAY: Record<Level, number> = { easy: 1, medium: 2, hard: 3 }

/** For the story only: a fright, or a turn's work, that counts as big. */
export const BIG_FRIGHT = 20
export const GOOD_TURN = 40
