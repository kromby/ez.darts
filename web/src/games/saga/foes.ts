export type FoeId =
  'bull' | 'worm' | 'troll' | 'glamur' | 'vikings' | 'gryla' | 'dragon'

/** Always the last foe. */
export const BOSS: FoeId = 'dragon'

/** The foes met on the way; at Christmas Grýla comes for the vikings. */
export function foePool(christmas: boolean): FoeId[] {
  return ['bull', 'worm', 'troll', 'glamur', christmas ? 'gryla' : 'vikings']
}

/** A small picture of each foe. */
export const foeIcon: Record<FoeId, string> = {
  bull: '🐂',
  worm: '🐍',
  troll: '🧌',
  glamur: '👻',
  vikings: '🪓',
  gryla: '👹',
  dragon: '🐉',
}
