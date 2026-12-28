/** The kinds of people on the journey; midwives are women or men. */
export type HeroType =
  | 'scholar'
  | 'midwife'
  | 'birthfather'
  | 'sailor'
  | 'shepherd'
  | 'poet'
  | 'outlaw'
  | 'sorcerer'
  | 'ringer'

export const heroTypes: readonly HeroType[] = [
  'scholar',
  'midwife',
  'birthfather',
  'sailor',
  'shepherd',
  'poet',
  'outlaw',
  'sorcerer',
  'ringer',
]

/** What sets the rules for a hero: both midwives have the same. */
export type Craft = Exclude<HeroType, 'birthfather'>

export const craftOf = (type: HeroType): Craft =>
  type === 'birthfather' ? 'midwife' : type

/**
 * Goes before the player's name, which so never has to change its form.
 * The same in every language.
 */
const nicknames: Record<Craft, string> = {
  scholar: 'Bóka',
  midwife: 'Ljósa',
  sailor: 'Brim',
  shepherd: 'Kinda',
  poet: 'Rímna',
  outlaw: 'Fjalla',
  sorcerer: 'Galdra',
  ringer: 'Klukku',
}

/** "Fjalla-Anna" */
export const heroName = (type: HeroType, name: string) =>
  `${nicknames[craftOf(type)]}-${name}`
