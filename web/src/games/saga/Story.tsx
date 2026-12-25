import { useTranslation } from 'react-i18next'
import type { FoeId } from './foes'
import { thrower, type Fork, type SagaState } from './rules'
import styles from './Saga.module.css'

/** A dartboard with the half to aim at filled in. */
function HalfBoard({ side }: { side: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.half}>
      <circle cx="12" cy="12" r="10" />
      <path
        d={
          side === 'left'
            ? 'M12 2a10 10 0 0 0 0 20z'
            : 'M12 2a10 10 0 0 1 0 20z'
        }
      />
    </svg>
  )
}

function Paths({ fork }: { fork: Fork }) {
  const { t } = useTranslation()
  return (
    <ul className={styles.paths}>
      {(['left', 'right'] as const).map((side) => (
        <li key={side} className={styles.path}>
          <strong>
            <HalfBoard side={side} />
            {t(`saga.fork.${side}`)}
          </strong>
          <span>{t(`saga.foes.${fork[side]}.path`)}</span>
        </li>
      ))}
    </ul>
  )
}

type Props = {
  state: SagaState
  playerName(id: string): string
}

/**
 * The story over the thrower's card until the next dart: the paths at a
 * fork, or a foe making its entrance.
 */
function Story({ state, playerName }: Props) {
  const { t } = useTranslation()
  const { fork, fight, beaten } = state
  const name = playerName(thrower(state))
  const beatenText = (foe: FoeId) => t(`saga.foes.${foe}.beaten`)

  if (fork) {
    return (
      <div className={styles.story} role="status">
        <p>{beaten ? beatenText(beaten) : t('saga.fork.start')}</p>
        <Paths fork={fork} />
        <p className={styles.next} data-again={fork.again || undefined}>
          {t(fork.again ? 'saga.fork.again' : 'saga.fork.throw', { name })}
        </p>
      </div>
    )
  }
  return (
    <div className={styles.story} role="status">
      {beaten && <p className={styles.beaten}>{beatenText(beaten)}</p>}
      {fight && (
        <p className={styles.intro}>{t(`saga.foes.${fight.foe}.intro`)}</p>
      )}
      <p className={styles.next}>
        {t('game.throwing', { name })} · {t('saga.attack')}
      </p>
    </div>
  )
}

export default Story
