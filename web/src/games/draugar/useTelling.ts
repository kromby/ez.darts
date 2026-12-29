import { useTranslation } from 'react-i18next'
import type { PlayerId } from '../../engine/game'
import {
  isNewDeed,
  stepOf,
  type Answer,
  type Curse,
  type Report,
  type Turn,
  type Zero,
} from './rules'
import { GOOD_TURN, BIG_FRIGHT } from './tuning'

/** A bit of story, sometimes about someone named first. */
export type Telling = { key: string; about?: string; text: string }

/** Lines that say the same, taken in turn so none comes back too soon. */
const three = ['a', 'b', 'c'] as const
const five = [...three, 'd', 'e'] as const
const six = [...five, 'f'] as const
const eight = [...six, 'g', 'h'] as const

function pick<T>(lines: readonly T[], line: number): T {
  return lines[line % lines.length]
}

function frightKind({ threat, fright }: Answer) {
  if (fright === 0) return 'none'
  if (fright >= BIG_FRIGHT) return 'heavy'
  return threat >= BIG_FRIGHT ? 'softened' : 'light'
}

/**
 * The turn just over as a story: what the hero did, how it was answered,
 * and who has gone or come. No numbers, as the bars show those.
 */
export function useTelling(
  heroName: (id: PlayerId) => string,
  curseOf: (id: PlayerId) => Curse | null,
  zero: Zero,
) {
  const { t } = useTranslation('draugar')

  /** What the hero did with the calming darts. */
  function deeds({ foe, effects, line }: Turn): Telling[] {
    const calming = effects.filter((effect) => effect.kind === 'calm')
    const found = calming.flatMap((effect): Telling[] => {
      const { way, helper, taken } = effect
      if (way && foe !== 'glamur') {
        // Told once: after that it is old news.
        if (!isNewDeed(effect)) return []
        const hits = stepOf(taken) === 'ways' ? 'hits' : 'thenHits'
        return [{ key: way, text: t(`ghosts.${foe}.${hits}.${way}`) }]
      }
      if (!helper) return []
      const about = t(`ghosts.${helper}.name`)
      return [{ key: helper, about, text: t(`ghosts.${helper}.helps`) }]
    })
    if (found.length > 0) return found
    const total = calming.reduce((sum, { amount }) => sum + amount, 0)
    const how = total === 0 ? 'nothing' : total < GOOD_TURN ? 'little' : 'much'
    const what = foe === 'glamur' ? 'wrestle' : 'calm'
    return [{ key: 'deed', text: t(`turn.${what}.${how}.${pick(five, line)}`) }]
  }

  function fright(answer: Answer, line: number): string {
    const kind = frightKind(answer)
    switch (kind) {
      case 'none':
        return t(`turn.fright.none.${pick(eight, line)}`)
      case 'heavy':
        return t(`turn.fright.heavy.${pick(five, line)}`)
      default:
        return t(`turn.fright.${kind}.${pick(six, line)}`)
    }
  }

  /** What else came of the turn, and how it was answered. */
  function aftermath(turn: Turn, over: boolean): Telling[] {
    const { answer, effects, fell, foe, line } = turn
    const said: Telling[] = []
    const say = (key: string, text: string) => said.push({ key, text })
    if (effects.some((e) => e.kind !== 'look' && e.rhyme)) {
      say('rhyme', t('turn.rhyme'))
    }
    if (over) return said
    if (effects.some((e) => e.kind !== 'look' && e.raged)) {
      say('raged', t('turn.raged'))
    }
    if (!answer) return said
    if (answer.rang) say('rang', t('turn.rang'))
    if (!answer.defended && answer.fright > 0) {
      const what = foe === 'glamur' ? 'wrestle' : 'calm'
      say('open', t(`turn.open.${what}.${pick(three, line)}`))
    }
    if (answer.threat > 0) say('fright', fright(answer, line))
    if (answer.cover) say('cover', t('turn.cover'))
    if (answer.backfired) say('backfired', t('turn.backfired'))
    if (fell) say('fell', t(`turn.${zero}s.${pick(three, line)}`))
    if (answer.comforted === turn.playerId) {
      say('comforted', t('turn.comfortedSelf'))
    } else if (answer.comforted !== null) {
      const name = heroName(answer.comforted)
      say('comforted', t(`turn.comforted.${pick(three, line)}`, { name }))
    }
    return said
  }

  function atEyes(turn: Turn): Telling[] {
    if (turn.escaped) {
      return [{ key: 'eyes', text: t(`turn.escaped.${pick(five, turn.line)}`) }]
    }
    const curse = curseOf(turn.playerId) ?? 'c0'
    return [
      { key: 'eyes', text: t('turn.cursed') },
      { key: 'curse', text: t(`curses.${curse}`) },
    ]
  }

  return ({ turn, parted, back, met, eyes }: Report): Telling[] => {
    const told: Telling[] = []
    if (turn && turn.escaped !== null) told.push(...atEyes(turn))
    else if (turn) {
      const over = eyes || parted?.calm === true
      told.push(...deeds(turn), ...aftermath(turn, over))
    }
    if (parted) {
      const { ghost, calm } = parted
      const how = calm ? 'calmed' : 'gone'
      told.push({ key: 'parted', text: t(`ghosts.${ghost}.${how}`) })
    }
    if (eyes) told.push({ key: 'falls', text: t('glamur.falls') })
    for (const id of back) {
      const name = heroName(id)
      told.push({ key: `back-${id}`, text: t('turn.back', { name }) })
    }
    if (met === 'glamur') {
      told.push({ key: 'met', text: t('glamur.appears') })
    } else if (met) {
      const about = t(`ghosts.${met}.name`)
      told.push({ key: 'met', about, text: t(`ghosts.${met}.appears`) })
    }
    return told
  }
}
