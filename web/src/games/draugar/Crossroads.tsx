import { useTranslation } from 'react-i18next'
import BoardMap from './BoardMap'
import { pathZones, type Fork } from './rules'
import styles from './Draugar.module.css'

type Props = {
  fork: Fork
  /** Before the first ghost. */
  start: boolean
  /** The hero who throws. */
  name: string
}

/** The paths to choose between, each with the part of the board to hit. */
function Crossroads({ fork, start, name }: Props) {
  const { t } = useTranslation('draugar')
  return (
    <div className={styles.crossroads} role="status">
      <p data-again={fork.again || undefined}>
        {!fork.again && t(start ? 'fork.start' : 'fork.onward')}{' '}
        <strong>{t(fork.again ? 'fork.again' : 'fork.throw', { name })}</strong>
      </p>
      <ul className={styles.paths}>
        {pathZones(fork).map((zone, index) => (
          <li key={zone}>
            <BoardMap fork parts={[{ name: zone, state: 'open' }]} />
            <span>
              <strong>{t(`fork.zones.${zone}`)}:</strong>{' '}
              {t(`ghosts.${fork.paths[index]}.path`)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Crossroads
