import type { Dart } from '../../engine/dart'

/** The quarters of the board: five numbers side by side. */
export type Quarter = 'top' | 'right' | 'bottom' | 'left'

const quarters: Record<Quarter, readonly number[]> = {
  top: [12, 5, 20, 1, 18],
  right: [4, 13, 6, 10, 15],
  bottom: [2, 17, 3, 19, 7],
  left: [16, 8, 11, 14, 9],
}

export const quarterNames: readonly Quarter[] = [
  'top',
  'right',
  'bottom',
  'left',
]

/** The quarter a dart is in; `null` for the bull and a miss. */
export function quarterOf({ segment }: Dart): Quarter | null {
  return quarterNames.find((name) => quarters[name].includes(segment)) ?? null
}

export type GhostId =
  | 'mori'
  | 'gunnar'
  | 'joka'
  | 'gunna'
  | 'appolonia'
  | 'hvitarskotta'
  | 'hrappur'
  | 'thorolfur'
  | 'thorgunna'
  | 'selkolla'
  | 'solveig'
  | 'abaejarskotta'
  | 'boli'
  | 'djakninn'
  | 'braedur'
  | 'child'

/** A ghost, or the one nobody can calm. */
export type FoeId = GhostId | 'glamur'

/** Which way to calm a ghost: the third is hidden from most heroes. */
export type Way = 'first' | 'second' | 'hidden'
export const wayNames: readonly Way[] = ['first', 'second', 'hidden']

type Ghost = {
  icon: string
  ways: Record<Way, Quarter>
  /** Aims at a single 10 rather than the treble 20. */
  mild?: true
}

const ways = (first: Quarter, second: Quarter, hidden: Quarter) => ({
  first,
  second,
  hidden,
})

export const ghosts: Record<GhostId, Ghost> = {
  mori: { icon: '🧒', ways: ways('top', 'bottom', 'left') },
  gunnar: { icon: '🌕', ways: ways('bottom', 'top', 'right'), mild: true },
  joka: { icon: '🎶', ways: ways('left', 'right', 'top') },
  gunna: { icon: '♨️', ways: ways('bottom', 'right', 'left') },
  appolonia: { icon: '🕯️', ways: ways('top', 'left', 'right'), mild: true },
  hvitarskotta: {
    icon: '🐴',
    ways: ways('right', 'bottom', 'top'),
    mild: true,
  },
  hrappur: { icon: '🚪', ways: ways('top', 'left', 'bottom') },
  thorolfur: { icon: '🐄', ways: ways('bottom', 'left', 'right') },
  thorgunna: { icon: '🔥', ways: ways('left', 'top', 'bottom') },
  selkolla: { icon: '🪨', ways: ways('right', 'left', 'top') },
  solveig: { icon: '⛪', ways: ways('bottom', 'top', 'left'), mild: true },
  abaejarskotta: { icon: '🦴', ways: ways('right', 'left', 'bottom') },
  boli: { icon: '🐂', ways: ways('bottom', 'right', 'top') },
  djakninn: { icon: '🏇', ways: ways('top', 'right', 'left') },
  braedur: { icon: '🐑', ways: ways('left', 'bottom', 'right'), mild: true },
  child: { icon: '👶', ways: ways('right', 'top', 'bottom'), mild: true },
}

export const GLAMUR_ICON = '👁️'
