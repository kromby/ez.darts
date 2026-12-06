import { useTranslation } from 'react-i18next'
import {
  Board,
  CurrentCard,
  SideList,
  Tag,
  type Feedback,
  type SideView,
  type Slot,
} from '../../components/Scoreboard/Scoreboard'
import {
  sideAvatar,
  sideColor,
  sideName,
  useDartName,
} from '../../components/Scoreboard/helpers'
import { BULL } from '../../engine/dart'
import type { PlayerId, ScoreboardProps } from '../../engine/game'
import { currentThrower } from '../../engine/turns'
import Course from './Course'
import type { HoundsState, HoundsTurn } from './hareAndHounds'
import { finishLine, lead, moveTo, numberAt, target } from './rules'

const stepLabel = (steps: number) => (steps > 0 ? `+${steps}` : '–')

/** How far each dart of the turn so far moved the thrower. */
function turnSteps(state: HoundsState, playerId: PlayerId): number[] {
  const { options, turns, hare, turnDarts } = state
  let position = turns.turnStart[playerId].position
  return turnDarts.map((dart) => {
    const next = moveTo(options, { position }, playerId === hare, dart)
    const steps = next - position
    position = next
    return steps
  })
}

function feedbackStyle(turn: HoundsTurn): string {
  if (turn.result === 'caught' || turn.result === 'escaped') return 'finished'
  return turn.result
}

/**
 * Big Keys Hare and Hounds: the thrower's next number as the largest thing
 * on screen with their role under it, the gap between hare and hounds, the
 * course with everyone on it, and every player.
 */
function Scoreboard(props: ScoreboardProps<HoundsState>) {
  const { state, playerName, playerColor } = props
  const { t } = useTranslation()
  const dartName = useDartName()
  const { options, turns, hare, turnDarts, lastTurn } = state
  const { board } = turns
  const thrower = currentThrower(turns)
  const isHare = thrower === hare
  const label = (number: number) =>
    number === BULL ? t('pad.bull') : String(number)
  const at = (position: number) => label(numberAt(options, position))
  const gap = lead(board, hare)
  const toHare = (playerId: PlayerId) =>
    board[hare].position - board[playerId].position

  const steps = turnSteps(state, thrower)
  const slots: Slot[] = Array.from(
    { length: turns.dartsPerTurn },
    (_, index) => {
      const thrown = turnDarts.at(index)
      if (thrown) {
        return {
          number: index + 1,
          label: dartName(thrown),
          detail: stepLabel(steps[index] ?? 0),
          state: 'thrown',
        }
      }
      return {
        number: index + 1,
        label: t('game.dartSlot', { number: index + 1 }),
        state: index === turnDarts.length ? 'next' : 'empty',
      }
    },
  )

  const last = turnDarts.length === 0 ? lastTurn : null
  const feedback: Feedback | null = last && {
    result: feedbackStyle(last),
    text: t(`hounds.feedback.${last.result}`, {
      name: playerName(last.playerId),
      from: at(last.from),
      to: at(last.to),
    }),
    detail: last.darts.map(dartName).join(' '),
  }

  const over = state.caughtBy !== null || state.escaped
  const sides: SideView[] = turns.sides.map((side, index) => {
    const id = side.id
    const playerStats = state.stats[id]
    const won = id === state.caughtBy || (id === hare && state.escaped)
    return {
      id,
      name: sideName(side, playerName),
      avatar: sideAvatar(side, playerName),
      color: sideColor(side, index, playerColor),
      tags: id === hare && <Tag text={t('hounds.hare')} />,
      line: t(id === hare ? 'hounds.hareLine' : 'hounds.houndLine', {
        steps: id === hare ? (gap ?? 0) : toHare(id),
        darts: t('game.dartCount', { count: playerStats?.darts ?? 0 }),
      }),
      value: won ? t('hounds.won') : label(target(options, board[id])),
      current: !over && id === thrower,
      done: over,
    }
  })

  const roleStats = isHare
    ? [
        { label: t('hounds.lead'), value: gap ?? '–' },
        {
          label: t('hounds.left'),
          value: finishLine(options) - board[hare].position,
        },
      ]
    : [{ label: t('hounds.toHare'), value: toHare(thrower) }]

  return (
    <Board>
      <CurrentCard
        title={t('game.throwing', { name: playerName(thrower) })}
        value={label(target(options, board[thrower]))}
        notice={isHare ? t('hounds.hare') : t('hounds.hound')}
        stats={[
          ...roleStats,
          { label: t('game.darts'), value: state.stats[thrower]?.darts ?? 0 },
        ]}
        slots={slots}
        slotsLabel={t('game.turnDarts')}
        feedback={feedback}
      />
      <Course {...props} />
      <SideList heading={t('game.scores')} sides={sides} />
    </Board>
  )
}

export default Scoreboard
