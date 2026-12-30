import { useTranslation } from 'react-i18next'
import KeyNumbers from '../../components/Scoreboard/KeyNumbers'
import type { PlayerSummaryProps } from '../../engine/game'
import { craftOf } from './heroes'
import { curseOf, isBrave, type DraugarState } from './rules'
import styles from './Draugar.module.css'

/** What became of a hero, and what they did, for the results screen. */
function PlayerSummary({ state, playerId }: PlayerSummaryProps<DraugarState>) {
  const { t } = useTranslation('draugar')
  const { t: shared } = useTranslation()
  const hero = state.heroes[playerId]
  const stats = state.stats[playerId]
  if (!hero || !stats) return null
  const curse = curseOf(state, playerId)
  const fled = state.options.zero === 'flee' && !isBrave(hero)
  const fate = curse === null ? 'free' : 'cursed'

  return (
    <>
      {fled && <p className={styles.fate}>{t('fledFor')}</p>}
      {state.outcome === 'won' && !fled && (
        <p className={styles.fate}>
          {curse !== null && <em>{t(`curses.${curse}`)} </em>}
          {t(`crafts.${craftOf(hero.type)}.${fate}`)}
        </p>
      )}
      <KeyNumbers
        items={[
          { label: t('hero'), value: t(`heroes.${hero.type}`) },
          { label: shared('game.darts'), value: stats.darts },
          { label: t('calmed'), value: stats.calmed },
          { label: t('waysFound'), value: stats.ways },
        ]}
      />
    </>
  )
}

export default PlayerSummary
