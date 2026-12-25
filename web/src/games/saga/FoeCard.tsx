import { useTranslation } from 'react-i18next'
import { foeIcon } from './foes'
import {
  breathesFire,
  strengthOf,
  totalFoes,
  type Fight,
  type SagaState,
} from './rules'
import styles from './Saga.module.css'

/** The viking crew, in the order they fight. */
const crew = ['leader', 'shieldman', 'axeman'] as const

/** What to know about the foe right now. */
function useSpecial() {
  const { t } = useTranslation()
  return (fight: Fight): string => {
    if (breathesFire(fight)) return t('saga.foes.dragon.fire')
    if (fight.foe === 'vikings') {
      return t(`saga.foes.vikings.parts.${crew[fight.part]}`)
    }
    return t(`saga.foes.${fight.foe}.special`)
  }
}

function Bar({
  value,
  max,
  label,
  kind,
}: {
  value: number
  max: number
  label: string
  kind: 'health' | 'journey'
}) {
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={label}
      className={styles.bar}
      data-kind={kind}
    >
      <span style={{ width: `${(value / max) * 100}%` }} />
    </div>
  )
}

/** The foe with its health, or how far the journey has come at a fork. */
function FoeCard({ state }: { state: SagaState }) {
  const { t } = useTranslation()
  const special = useSpecial()
  const { fight, foeNumber, options } = state

  if (!fight) {
    const total = totalFoes(options)
    const done = foeNumber - 1
    return (
      <section className={styles.foe} aria-label={t('saga.crossroads')}>
        <span className={styles.icon} aria-hidden="true">
          🧭
        </span>
        <div className={styles.about}>
          <p className={styles.foeName}>{t('saga.crossroads')}</p>
          <Bar
            kind="journey"
            value={done}
            max={total}
            label={t('saga.journey', { number: done, total })}
          />
          <p className={styles.special}>
            {t('saga.journey', { number: done, total })}
          </p>
        </div>
      </section>
    )
  }

  const name = t(`saga.foes.${fight.foe}.name`)
  return (
    <section
      className={styles.foe}
      aria-label={name}
      data-fire={breathesFire(fight) || undefined}
    >
      <span className={styles.icon} aria-hidden="true">
        {foeIcon[fight.foe]}
      </span>
      <div className={styles.about}>
        <p className={styles.foeName}>
          <span>{name}</span>
          <small>
            {t('saga.strength')} {strengthOf(fight)} · {fight.health}/
            {fight.maxHealth}
          </small>
        </p>
        <Bar
          kind="health"
          value={fight.health}
          max={fight.maxHealth}
          label={t('saga.foeHealth', {
            health: fight.health,
            max: fight.maxHealth,
          })}
        />
        <p className={styles.special}>{special(fight)}</p>
      </div>
    </section>
  )
}

export default FoeCard
