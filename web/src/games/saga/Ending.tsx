import { useTranslation } from 'react-i18next'
import type { SagaState } from './rules'
import styles from './Saga.module.css'

/** How the saga ended, for the whole party. */
function Ending({ state }: { state: SagaState }) {
  const { t } = useTranslation()
  const won = state.outcome === 'won'
  const foe = state.lastTurn?.foe ?? 'dragon'
  return (
    <div className={styles.ending} data-won={won || undefined}>
      <h2 tabIndex={-1}>{t(won ? 'saga.ending.won' : 'saga.ending.lost')}</h2>
      <p>
        {won
          ? t('saga.ending.wonStory')
          : t('saga.ending.lostStory', { foe: t(`saga.foes.${foe}.name`) })}
      </p>
    </div>
  )
}

export default Ending
