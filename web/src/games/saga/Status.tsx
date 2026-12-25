import { useTranslation } from 'react-i18next'
import type { ScoreboardProps } from '../../engine/game'
import { totalFoes, type SagaState } from './rules'

/** "Foe 2 of 3 · Þorgeirsboli", or "Foe 2 of 3 · Crossroads". */
function Status({ state }: ScoreboardProps<SagaState>) {
  const { t } = useTranslation()
  const { fight, foeNumber, options } = state
  const progress = t('saga.status', {
    number: foeNumber,
    total: totalFoes(options),
  })
  const where = fight ? t(`saga.foes.${fight.foe}.name`) : t('saga.crossroads')
  return (
    <>
      {progress} · {where}
    </>
  )
}

export default Status
