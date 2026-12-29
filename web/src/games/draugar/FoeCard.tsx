import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import BoardMap, { type Part } from './BoardMap'
import {
  GLAMUR_ICON,
  ghosts,
  quarterNames,
  type GhostId,
  type Quarter,
} from './ghosts'
import { craftOf } from './heroes'
import Meter from './Meter'
import {
  helperQuarter,
  isRaging,
  knownWays,
  stepOf,
  thrower,
  totalFoes,
  usedWays,
  type DraugarState,
  type Fight,
} from './rules'
import styles from './Draugar.module.css'

const arrows: Record<Quarter, string> = {
  top: '↑',
  right: '→',
  bottom: '↓',
  left: '←',
}

type CardProps = {
  name: string
  icon: string
  parts?: Part[]
  raging?: boolean
  children: ReactNode
}

function Card({ name, icon, parts, raging, children }: CardProps) {
  return (
    <section
      className={styles.foe}
      aria-label={name}
      data-raging={raging || undefined}
    >
      {parts ? (
        <BoardMap parts={parts} />
      ) : (
        <span className={styles.bigIcon} aria-hidden="true">
          {icon}
        </span>
      )}
      <div className={styles.about}>
        <p className={styles.foeName}>
          {parts && <span aria-hidden="true">{icon} </span>}
          {name}
        </p>
        {children}
      </div>
    </section>
  )
}

function Direction({ quarter }: { quarter: Quarter }) {
  const { t } = useTranslation('draugar')
  return (
    <>
      <b aria-hidden="true">{arrows[quarter]}</b>
      <span className="sr-only">{t(`quarters.${quarter}`)}: </span>
    </>
  )
}

/** A ghost, its unrest, and the ways to calm it with where they are. */
function Ghost({
  state,
  fight,
  ghost,
}: {
  state: DraugarState
  fight: Fight
  ghost: GhostId
}) {
  const { t } = useTranslation('draugar')
  const { type } = state.heroes[thrower(state)]
  const known = knownWays(type)
  const used = usedWays(state)
  // A way taken in this turn keeps its name until the next one.
  const taken = { ...fight.taken }
  for (const way of used) taken[way]--
  // Only the scholar sees the hidden way.
  const shown = (['first', 'second', 'hidden'] as const).filter(
    (way) => way !== 'hidden' || craftOf(type) === 'scholar',
  )
  const ways = shown.map((way) => ({
    way,
    quarter: ghosts[ghost].ways[way],
    state: !known.includes(way)
      ? ('unknown' as const)
      : used.includes(way)
        ? ('used' as const)
        : ('open' as const),
  }))
  return (
    <Card
      name={t(`ghosts.${ghost}.name`)}
      icon={ghosts[ghost].icon}
      parts={ways.map(({ way, quarter, state: open }) => ({
        name: quarter,
        state: open !== 'open' ? 'used' : way === 'hidden' ? 'hidden' : 'open',
      }))}
    >
      <Meter
        kind="unrest"
        value={fight.left}
        max={fight.max}
        label={t('unrest')}
      />
      <ul className={styles.ways}>
        {ways.map(({ way, quarter, state: open }) => (
          <li key={way} data-state={open} data-hidden={way === 'hidden'}>
            <Direction quarter={quarter} />
            <span>{t(`ghosts.${ghost}.${stepOf(taken[way])}.${way}`)}</span>
            <span className="sr-only"> ({t(`wayStates.${open}`)})</span>
          </li>
        ))}
      </ul>
    </Card>
  )
}

/** Glámur, his strength, and the ghosts waiting to help. */
function Glamur({ fight }: { fight: Fight }) {
  const { t } = useTranslation('draugar')
  const waiting = quarterNames
    .map((quarter) => ({
      quarter,
      helpers: fight.helpers.filter((g) => helperQuarter(g) === quarter),
    }))
    .filter(({ helpers }) => helpers.length > 0)
  return (
    <Card
      name={t('glamur.name')}
      icon={GLAMUR_ICON}
      raging={isRaging(fight)}
      parts={waiting.map(({ quarter }) => ({ name: quarter, state: 'open' }))}
    >
      <Meter
        kind="unrest"
        value={fight.left}
        max={fight.max}
        label={t('strength')}
      />
      {isRaging(fight) && (
        <span className="sr-only">{t('notices.raging')}</span>
      )}
      {waiting.length === 0 ? (
        <p className={styles.note}>{t('nobodyWaits')}</p>
      ) : (
        <ul className={styles.helpers} aria-label={t('waiting')}>
          {waiting.map(({ quarter, helpers }) => (
            <li key={quarter}>
              <Direction quarter={quarter} />
              <span aria-hidden="true">
                {t(`ghosts.${helpers[0]}.name`)}
                {helpers.length > 1 && ` +${helpers.length - 1}`}
              </span>
              <span className="sr-only">
                {helpers.map((ghost) => t(`ghosts.${ghost}.name`)).join(', ')}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

/** Who the party faces, or how far it has come. */
function FoeCard({ state }: { state: DraugarState }) {
  const { t } = useTranslation('draugar')
  const { fight, eyes, met, options } = state
  if (fight) {
    return fight.foe === 'glamur' ? (
      <Glamur fight={fight} />
    ) : (
      <Ghost state={state} fight={fight} ghost={fight.foe} />
    )
  }
  if (eyes) {
    return (
      <Card name={t('glamur.eyes')} icon={GLAMUR_ICON} raging>
        <p className={styles.note}>{t('glamur.eyesHint')}</p>
      </Card>
    )
  }
  const total = totalFoes(options)
  const journey = t('journey', { number: met.length, total })
  return (
    <Card name={t('crossroads')} icon="🧭">
      <Meter kind="journey" value={met.length} max={total} label={journey} />
      <p className={styles.note}>{journey}</p>
      {met.length > 0 && (
        <p className={styles.trail} aria-hidden="true">
          {met.map(({ ghost, calm }) => (
            <span key={ghost} data-calm={calm}>
              {ghosts[ghost].icon}
            </span>
          ))}
        </p>
      )}
    </Card>
  )
}

export default FoeCard
