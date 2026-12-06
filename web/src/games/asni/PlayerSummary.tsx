import { useTranslation } from 'react-i18next'
import KeyNumbers from '../../components/Scoreboard/KeyNumbers'
import type { PlayerSummaryProps } from '../../engine/game'
import type { AsniState } from './asni'
import { spelt } from './rules'

/** A player's key numbers for the results screen. */
function PlayerSummary({ state, playerId }: PlayerSummaryProps<AsniState>) {
  const { t } = useTranslation()
  const stats = state.stats[playerId]
  const side = state.turns.sides.find((s) => s.members.includes(playerId))
  if (!stats || !side) return null

  return (
    <KeyNumbers
      items={[
        { label: t('game.darts'), value: stats.darts },
        { label: t('asni.bestTurn'), value: stats.bestTurn },
        {
          label: t('asni.lettersLabel'),
          value: spelt(state.turns.board[side.id].letters) || '–',
        },
      ]}
    />
  )
}

export default PlayerSummary
