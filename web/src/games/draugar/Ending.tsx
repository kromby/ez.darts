import { useTranslation } from 'react-i18next'
import type { DraugarState } from './rules'
import styles from './Draugar.module.css'

/** How the journey ended, for the whole party. */
function Ending({ state }: { state: DraugarState }) {
  const { t } = useTranslation('draugar')
  const won = state.outcome === 'won'
  return (
    <div className={styles.ending} data-won={won || undefined}>
      <h2 tabIndex={-1}>{t(won ? 'ending.won' : 'ending.lost')}</h2>
      <p>{t(won ? 'ending.wonStory' : 'ending.lostStory')}</p>
    </div>
  )
}

export default Ending
