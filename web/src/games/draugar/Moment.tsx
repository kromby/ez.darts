import { useEffect, useRef, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import type { PlayerId } from '../../engine/game'
import { GLAMUR_ICON, ghosts } from './ghosts'
import { curseOf, type DraugarState, type Report } from './rules'
import { useTelling } from './useTelling'
import styles from './Draugar.module.css'

const SPARKS = Array.from({ length: 14 }, (_, index) => index)

type Props = {
  state: DraugarState
  report: Report
  heroName(id: PlayerId): string
  onClose(): void
}

/**
 * A ghost is calm, or Glámur is down. It fills the screen until someone taps
 * it, so the party can enjoy it before the journey goes on.
 */
function Moment({ state, report, heroName, onClose }: Props) {
  const { t } = useTranslation('draugar')
  const tell = useTelling(
    heroName,
    (id) => curseOf(state, id),
    state.options.zero,
  )
  const dialog = useRef<HTMLDialogElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const { turn, parted } = report

  useEffect(() => {
    const element = dialog.current
    if (!element?.open) element?.showModal()
    next.current?.focus()
    return () => element?.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      className={styles.moment}
      aria-label={t(parted ? 'moment.calmed' : 'moment.fallen')}
      onClick={onClose}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <div className={styles.momentArt} aria-hidden="true">
        {SPARKS.map((spark) => (
          <i
            key={spark}
            style={
              { '--turn': `${spark / SPARKS.length}turn` } as CSSProperties
            }
          />
        ))}
        <span>{parted ? ghosts[parted.ghost].icon : GLAMUR_ICON}</span>
      </div>
      <h2>{t(parted ? 'moment.calmed' : 'moment.fallen')}</h2>
      {parted && (
        <p className={styles.momentName}>{t(`ghosts.${parted.ghost}.name`)}</p>
      )}
      <div className={styles.momentStory}>
        {tell(report).map(({ key, about, text }, index) => (
          <p key={key} data-part={key}>
            {index === 0 && turn && <b>{heroName(turn.playerId)}: </b>}
            {about && <b>{about}. </b>}
            {text}
          </p>
        ))}
      </div>
      {parted && (
        <p className={styles.momentGains}>
          {t('moment.helps')} {t('moment.rest')}
        </p>
      )}
      <button
        ref={next}
        type="button"
        onClick={(event) => {
          event.stopPropagation()
          onClose()
        }}
      >
        {t('next')}
      </button>
    </dialog>
  )
}

export default Moment
