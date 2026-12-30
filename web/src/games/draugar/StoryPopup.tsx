import { useTranslation } from 'react-i18next'
import { useDartName } from '../../components/Scoreboard/helpers'
import type { PlayerId } from '../../engine/game'
import { curseOf, type DraugarState, type Report } from './rules'
import { useTelling } from './useTelling'
import styles from './Draugar.module.css'

type Props = {
  state: DraugarState
  report: Report
  heroName(id: PlayerId): string
  onClose(): void
}

/** The turn as a story, over the card until it is closed. */
function StoryPopup({ state, report, heroName, onClose }: Props) {
  const { t } = useTranslation('draugar')
  const dartName = useDartName()
  const tell = useTelling(
    heroName,
    (id) => curseOf(state, id),
    state.options.zero,
  )
  const { turn } = report
  const told = tell(report)
  // A ghost that comes with no turn before it has the heading to itself.
  const heading = turn ? heroName(turn.playerId) : told[0]?.about
  return (
    <div className={styles.popup} onClick={onClose}>
      <div className={styles.who}>
        <p>
          <strong>{heading}</strong>
          {turn && <small>{turn.darts.map(dartName).join(' · ')}</small>}
        </p>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            onClose()
          }}
        >
          {t('next')}
        </button>
      </div>
      <div className={styles.told} role="status">
        {told.map(({ key, about, text }) => (
          <p key={key} data-part={key}>
            {about && about !== heading && <strong>{about}. </strong>}
            {text}
          </p>
        ))}
      </div>
    </div>
  )
}

export default StoryPopup
