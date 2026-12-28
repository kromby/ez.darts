import { useTranslation } from 'react-i18next'
import type { ScoreboardProps } from '../../engine/game'
import { totalFoes, type DraugarState } from './rules'

/** "Draugaleikurinn · Draugur 2 af 5", then Glámur. */
function Status({ state }: ScoreboardProps<DraugarState>) {
  const { t } = useTranslation('draugar')
  const { eyes, fight, met, options } = state
  const last = eyes !== null || fight?.foe === 'glamur'
  return (
    <>
      {t('title')} ·{' '}
      {last
        ? t('glamur.name')
        : t('status', { number: met.length + 1, total: totalFoes(options) })}
    </>
  )
}

export default Status
