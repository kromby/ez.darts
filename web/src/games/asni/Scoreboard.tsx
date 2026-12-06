import { useTranslation } from 'react-i18next'
import {
  Board,
  CurrentCard,
  HintBar,
  SideList,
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
import { points } from '../../engine/dart'
import type { ScoreboardProps } from '../../engine/game'
import {
  currentSide,
  currentThrower,
  dartsLeft,
  isActive,
  type Side,
} from '../../engine/turns'
import type { AsniState, AsniStats } from './asni'
import { WORD, needed, turnTotal, type AsniTurn } from './rules'
import Word from './Word'

/** The most points one dart can score: T20. */
const MAX_DART = 60

/** A team's numbers are its members' together. */
function sideStats(state: AsniState, side: Side): AsniStats {
  return side.members
    .map((id) => state.stats[id])
    .filter(Boolean)
    .reduce(
      (total, stats) => ({
        darts: total.darts + stats.darts,
        bestTurn: Math.max(total.bestTurn, stats.bestTurn),
      }),
      { darts: 0, bestTurn: 0 },
    )
}

/** Letters and outs in red; a new score or a beaten one stays plain. */
function feedbackStyle(turn: AsniTurn): string {
  return turn.result === 'letter' || turn.result === 'out' ? 'bust' : 'scored'
}

/**
 * Big Keys Asni: the score to beat as the largest thing on screen, the
 * turn's darts and what they add up to, the points still needed, and
 * every side with the letters of ASNI it has.
 */
function Scoreboard({
  state,
  playerName,
  playerColor,
  hint,
}: ScoreboardProps<AsniState>) {
  const { t } = useTranslation()
  const dartName = useDartName()
  const { turns, turnDarts, lastTurn, toBeat } = state
  const side = currentSide(turns)
  const thrower = currentThrower(turns)
  const total = turnTotal(turnDarts)
  const left = needed(toBeat, total)
  const beaten = left === 0
  const outOfReach = left !== null && left > MAX_DART * dartsLeft(turns)

  const slots: Slot[] = Array.from(
    { length: turns.dartsPerTurn },
    (_, index) => {
      const thrown = turnDarts.at(index)
      if (thrown) {
        return {
          number: index + 1,
          label: dartName(thrown),
          detail: points(thrown),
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
    text: t(`asni.feedback.${last.result}`, {
      name: playerName(last.playerId),
      score: last.total,
      target: last.target,
      letter: WORD[turns.board[last.sideId].letters - 1],
    }),
    detail: last.darts.map(dartName).join(' '),
  }

  let notice = t('asni.toBeat')
  if (toBeat === null) notice = t('asni.newScore')
  else if (outOfReach) notice = t('asni.outOfReach')

  const sides: SideView[] = turns.sides.map((s, index) => {
    const totals = sideStats(state, s)
    const active = isActive(turns, s.id)
    return {
      id: s.id,
      name: sideName(s, playerName),
      avatar: sideAvatar(s, playerName),
      color: sideColor(s, index, playerColor),
      line: t('asni.playerLine', {
        best: totals.bestTurn,
        darts: t('game.dartCount', { count: totals.darts }),
      }),
      value: <Word letters={turns.board[s.id].letters} />,
      current: s.id === side.id,
      done: !active,
    }
  })

  return (
    <Board>
      <CurrentCard
        title={t('game.throwing', { name: playerName(thrower) })}
        value={toBeat ?? '–'}
        notice={notice}
        stats={[
          { label: t('asni.turnTotal'), value: total },
          {
            label: t('asni.lettersLabel'),
            value: <Word letters={turns.board[side.id].letters} />,
          },
          { label: t('game.darts'), value: sideStats(state, side).darts },
        ]}
        slots={slots}
        slotsLabel={t('game.turnDarts')}
        feedback={feedback}
      />
      <HintBar
        label={beaten ? t('asni.beaten') : t('asni.needs')}
        hint={beaten ? '✓' : (hint ?? null)}
      />
      <SideList heading={t('game.scores')} sides={sides} />
    </Board>
  )
}

export default Scoreboard
