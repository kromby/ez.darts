import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Board,
  CurrentCard,
  SideList,
  type SideView,
  type Slot,
  type Stat,
} from '../../components/Scoreboard/Scoreboard'
import {
  sideAvatar,
  sideColor,
  useDartName,
} from '../../components/Scoreboard/helpers'
import type { PlayerId, ScoreboardProps } from '../../engine/game'
import Crossroads from './Crossroads'
import FoeCard from './FoeCard'
import { heroName as nameHero } from './heroes'
import Intro from './Intro'
import Meter from './Meter'
import {
  activeCraft,
  isBrave,
  isDefending,
  isRaging,
  looks,
  thrower,
  turnLength,
  type DraugarState,
  type Effect,
} from './rules'
import StoryPopup from './StoryPopup'
import { FULL_COURAGE, LOOK_AWAY } from './tuning'
import styles from './Draugar.module.css'

/** What the card says to do, dart by dart. */
function usePhase(state: DraugarState) {
  const { t } = useTranslation('draugar')
  const { eyes, fight } = state
  const calming = t(fight?.foe === 'glamur' ? 'wrestle' : 'calm')
  return {
    now: isDefending(state) ? t('defend') : calming,
    slot(index: number): string {
      if (eyes) return t('look')
      return index === 2 ? t('defend') : calming
    },
  }
}

/** A short line on what the last dart set off, or on what to do now. */
function useNotice(state: DraugarState, id: PlayerId): string {
  const { t } = useTranslation('draugar')
  const { eyes, fight, heroes, turnDarts, turnEffects } = state
  if (eyes) return t('notices.look', { target: eyes.targets[id] })
  const last = turnEffects.at(-1)
  if (last?.kind === 'calm') {
    if (last.raged) return t('notices.raged')
    if (last.helper) {
      const ghost = t(`ghosts.${last.helper}.name`)
      return t('notices.helper', { ghost })
    }
    if (last.way && fight && fight.foe !== 'glamur') {
      const way = t(`ghosts.${fight.foe}.ways.${last.way}`)
      return t('notices.way', { way })
    }
    if (last.rhyme) return t('notices.rhyme')
  }
  if (!isBrave(heroes[id])) return t('notices.lost')
  if (isDefending(state)) {
    const ringing =
      activeCraft(heroes[id]) === 'ringer' &&
      turnDarts.every(({ segment }) => segment !== 0)
    return t(ringing ? 'notices.bell' : 'notices.defend')
  }
  if (fight?.foe !== 'glamur') return t('notices.calm')
  // He has no ways, only the ghosts who help.
  if (fight.helpers.length > 0) return t('notices.wrestle')
  return t(isRaging(fight) ? 'notices.raging' : 'notices.alone')
}

function effectText(effect: Effect): string {
  if (effect.kind === 'look') return effect.hit ? '✓' : '–'
  return effect.amount === 0 ? '–' : `−${effect.amount}`
}

type CardProps = { state: DraugarState; name: string }

/** The thrower's card in a fight, or at Glámur's eyes. */
function HeroTurn({ state, name }: CardProps) {
  const { t } = useTranslation('draugar')
  const { t: shared } = useTranslation()
  const dartName = useDartName()
  const phase = usePhase(state)
  const id = thrower(state)
  const notice = useNotice(state, id)
  const { eyes, heroes, spell, turnDarts, turnEffects } = state
  const hero = heroes[id]

  const slots = Array.from({ length: turnLength(state) }, (_, index): Slot => {
    const thrown = turnDarts.at(index)
    const effect = turnEffects.at(index)
    return thrown && effect
      ? {
          number: index + 1,
          label: dartName(thrown),
          detail: effectText(effect),
          state: 'thrown',
        }
      : {
          number: index + 1,
          label: phase.slot(index),
          state: index === turnDarts.length ? 'next' : 'empty',
        }
  })

  const stats: Stat[] = eyes
    ? [
        {
          label: t('hits'),
          value: t('hitsOf', {
            hits: looks(state),
            needed: LOOK_AWAY[hero.level],
          }),
        },
      ]
    : [
        { label: t('courage'), value: hero.courage },
        spell === null
          ? { label: t('hero'), value: t(`heroes.${hero.type}`) }
          : { label: t('spell'), value: spell },
      ]

  return (
    <div className={styles.card}>
      <CurrentCard
        title={shared('game.throwing', { name })}
        value={eyes ? eyes.targets[id] : phase.now}
        stats={stats}
        notice={notice}
        slots={slots}
        slotsLabel={shared('game.turnDarts')}
        feedback={null}
      />
    </div>
  )
}

/**
 * Big Keys ghosts: the party, the ghost with its ways, and the thrower's
 * card. A crossroads takes the card's place, and the story of each turn is
 * laid over it until a tap or the next dart; at a crossroads only a tap
 * will do. All at one height, so the pad never moves.
 */
function Scoreboard({
  state,
  playerName,
  playerColor,
  onHold,
}: ScoreboardProps<DraugarState>) {
  const { t } = useTranslation('draugar')
  const { t: shared } = useTranslation()
  const { fork, heroes, met, outcome, players, report, stats, thrown } = state
  // Only before the first dart, so a resumed game goes straight on.
  const [intro, setIntro] = useState(thrown === 0)
  // How many darts were thrown when the story was last closed. After an
  // undo past that, another dart gets a story of its own.
  const [closedAt, setClosedAt] = useState(-1)
  if (closedAt > thrown) setClosedAt(-1)
  const atFork = fork !== null
  const popup = !intro && report !== null && closedAt !== thrown

  useEffect(() => {
    // A story over the crossroads hides the paths, so nobody can choose yet.
    if (intro || (popup && atFork)) onHold?.('everyone')
    else onHold?.(popup ? 'computer' : null)
    return () => onHold?.(null)
  }, [intro, popup, atFork, onHold])

  const id = thrower(state)
  const heroName = (player: PlayerId) =>
    nameHero(heroes[player].type, playerName(player))

  const sides: SideView[] = players.map((player, index) => {
    const side = { id: player, members: [player] }
    const { type, courage } = heroes[player]
    return {
      id: player,
      name: heroName(player),
      avatar: sideAvatar(side, playerName),
      color: sideColor(side, index, playerColor),
      line: t('heroLine', {
        hero: t(`heroes.${type}`),
        darts: shared('game.dartCount', { count: stats[player].darts }),
      }),
      value: (
        <span className={styles.courage} data-lost={courage === 0 || undefined}>
          {courage}
          <Meter
            kind="courage"
            value={courage}
            max={FULL_COURAGE}
            label={t('courage')}
            valueText={courage === 0 ? t('courageLost') : undefined}
          />
        </span>
      ),
      current: outcome === null && player === id,
      done: false,
    }
  })

  return (
    <Board>
      <FoeCard state={state} />
      <div className={styles.stage}>
        {fork ? (
          <Crossroads
            fork={fork}
            start={met.length === 0}
            name={heroName(id)}
          />
        ) : (
          <HeroTurn state={state} name={heroName(id)} />
        )}
        {popup && (
          <StoryPopup
            state={state}
            report={report}
            heroName={heroName}
            onClose={() => setClosedAt(thrown)}
          />
        )}
      </div>
      <div className={styles.party}>
        <SideList heading={shared('game.party')} sides={sides} />
      </div>
      {intro && (
        <Intro
          state={state}
          heroName={heroName}
          onDone={() => setIntro(false)}
        />
      )}
    </Board>
  )
}

export default Scoreboard
