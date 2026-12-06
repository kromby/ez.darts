import type { CSSProperties } from 'react'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { sideColor } from '../../components/Scoreboard/helpers'
import { BULL } from '../../engine/dart'
import type { PlayerId, ScoreboardProps } from '../../engine/game'
import styles from './HareAndHounds.module.css'
import type { HoundsState } from './hareAndHounds'
import { finishLine, numberAt } from './rules'

/**
 * The course as a strip, from where the hounds start to the hare's finish,
 * with a dot in each runner's colour on the number they are on. Each
 * number is a step; only the ones that matter are written out.
 */
function Course({
  state,
  playerName,
  playerColor,
}: ScoreboardProps<HoundsState>) {
  const { t } = useTranslation()
  const id = useId()
  const { options, turns, hare } = state
  const first = -options.headStart
  const last = finishLine(options)
  const positions = Array.from(
    { length: last - first + 1 },
    (_, index) => first + index,
  )
  const colors: Record<PlayerId, string> = Object.fromEntries(
    turns.sides.map((side, index) => [
      side.id,
      sideColor(side, index, playerColor),
    ]),
  )
  /** Runners on a step; anyone past the end shows on the last one. */
  const runnersAt = (position: number) =>
    turns.sides
      .map((side) => side.id)
      .filter(
        (playerId) =>
          Math.min(turns.board[playerId].position, last) === position,
      )
  const hareAt = turns.board[hare].position

  return (
    <div className={styles.course}>
      <h3 id={id} className="sr-only">
        {t('hounds.course')}
      </h3>
      <ol aria-labelledby={id} className={styles.steps}>
        {positions.map((position) => {
          const number = numberAt(options, position)
          const label = number === BULL ? t('hounds.bullShort') : number
          const runners = runnersAt(position)
          // Only numbers someone is on, and 20 at the start and finish,
          // are shown; the rest are ticks, so a phone has room for them.
          const shown =
            runners.length > 0 || position === 0 || position === last
          return (
            <li
              key={position}
              className={styles.step}
              data-landmark={position === 0 || position === last || undefined}
              data-behind={position < hareAt || undefined}
            >
              <span className={shown ? styles.number : 'sr-only'}>{label}</span>
              {!shown && <span className={styles.tick} aria-hidden="true" />}
              <span className={styles.dots} aria-hidden="true">
                {runners.map((playerId) => (
                  <span
                    key={playerId}
                    className={styles.dot}
                    data-hare={playerId === hare || undefined}
                    style={{ '--dot': colors[playerId] } as CSSProperties}
                  />
                ))}
              </span>
              {runners.length > 0 && (
                <span className="sr-only">
                  {runners.map(playerName).join(', ')}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export default Course
