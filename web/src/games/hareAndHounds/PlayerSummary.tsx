import { useTranslation } from 'react-i18next'
import KeyNumbers from '../../components/Scoreboard/KeyNumbers'
import type { PlayerSummaryProps } from '../../engine/game'
import type { HoundsState } from './hareAndHounds'

/** A player's role and key numbers for the results screen. */
function PlayerSummary({ state, playerId }: PlayerSummaryProps<HoundsState>) {
  const { t } = useTranslation()
  const stats = state.stats[playerId]
  if (!stats) return null
  const rate =
    stats.darts > 0 ? `${Math.round((stats.hits / stats.darts) * 100)}%` : '–'

  return (
    <KeyNumbers
      items={[
        {
          label: t('hounds.role'),
          value: playerId === state.hare ? t('hounds.hare') : t('hounds.hound'),
        },
        { label: t('game.darts'), value: stats.darts },
        { label: t('hounds.hitRate'), value: rate },
      ]}
    />
  )
}

export default PlayerSummary
