import { useTranslation } from 'react-i18next'
import KeyNumbers from '../../components/Scoreboard/KeyNumbers'
import type { PlayerSummaryProps } from '../../engine/game'
import type { SagaState } from './rules'

/** A hero's role and deeds for the results screen. */
function PlayerSummary({ state, playerId }: PlayerSummaryProps<SagaState>) {
  const { t } = useTranslation()
  const hero = state.heroes[playerId]
  const stats = state.stats[playerId]
  if (!hero || !stats) return null
  const healed = hero.role === 'healer' || stats.healed > 0

  return (
    <KeyNumbers
      items={[
        { label: t('saga.role'), value: t(`saga.roles.${hero.role}`) },
        { label: t('game.darts'), value: stats.darts },
        { label: t('saga.damage'), value: stats.damage },
        ...(healed ? [{ label: t('saga.healed'), value: stats.healed }] : []),
      ]}
    />
  )
}

export default PlayerSummary
