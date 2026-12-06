import { useTranslation } from 'react-i18next'
import type { ScoreboardProps } from '../../engine/game'
import { activeSides } from '../../engine/turns'
import type { AsniState } from './asni'

/** "Round 4 · 3 left". */
function Status({ state }: ScoreboardProps<AsniState>) {
  const { t } = useTranslation()
  const { turns } = state
  return (
    <>
      {[
        t('game.round', { round: turns.turnsTaken[turns.current] + 1 }),
        t('asni.left', { count: activeSides(turns).length }),
      ].join(' · ')}
    </>
  )
}

export default Status
