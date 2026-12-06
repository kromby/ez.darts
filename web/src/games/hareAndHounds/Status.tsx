import { useTranslation } from 'react-i18next'
import type { ScoreboardProps } from '../../engine/game'
import type { HoundsState } from './hareAndHounds'

/** "5 numbers head start · Doubles and triples move further · Round 3". */
function Status({ state }: ScoreboardProps<HoundsState>) {
  const { t } = useTranslation()
  const { options, turns } = state
  const parts = [
    t('hounds.headStart', { count: options.headStart }),
    options.multiplierMoves && t('hounds.multiplierRule'),
    options.bull && t('hounds.bullRule'),
    t('game.round', { round: turns.turnsTaken[turns.current] + 1 }),
  ]
  return <>{parts.filter(Boolean).join(' · ')}</>
}

export default Status
