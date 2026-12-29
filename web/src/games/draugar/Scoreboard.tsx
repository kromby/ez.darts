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
import { isComputer } from '../../engine/computer'
import type { PlayerId, ScoreboardProps } from '../../engine/game'
import Crossroads from './Crossroads'
import FoeCard from './FoeCard'
import { heroName as nameHero } from './heroes'
import Intro from './Intro'
import Meter from './Meter'
import Moment from './Moment'
import {
  activeCraft,
  isChoosing,
  isDefending,
  isLastDart,
  isRaging,
  looks,
  stepOf,
  storyPages,
  thrower,
  turnLength,
  type DraugarState,
  type Effect,
} from './rules'
import StoryPopup from './StoryPopup'
import { BACKFIRE, FULL_COURAGE, LOOK_AWAY } from './tuning'
import styles from './Draugar.module.css'

/** What the card says to do, dart by dart. */
function usePhase(state: DraugarState, alt: boolean) {
  const { t } = useTranslation('draugar')
  const { eyes, fight, turnDarts } = state
  const calming = t(fight?.foe === 'glamur' ? 'wrestle' : 'calm')
  const now = isDefending(state, { alt: alt || undefined })
    ? t('defend')
    : calming
  return {
    now,
    calming,
    slot(index: number): string {
      if (eyes) return t('look')
      if (index === turnDarts.length) return now
      return index === turnLength(state) - 1 ? t('choose') : calming
    },
  }
}

/** The turn before this one in a line: what it did, and what it cost. */
function useRecap(heroName: (id: PlayerId) => string) {
  const { t } = useTranslation('draugar')
  return ({ report, fight }: DraugarState): string | null => {
    const turn = report?.turn
    // Only while the same foe is there; otherwise that story is over.
    if (!turn || !fight || report.met) return null
    const name = heroName(turn.playerId)
    let amount = 0
    const parts: string[] = []
    for (const effect of turn.effects) {
      if (effect.kind !== 'look') amount += effect.amount
    }
    const { answer } = turn
    if (answer) {
      const lost = answer.fright + (answer.backfired ? BACKFIRE : 0)
      parts.push(
        lost > 0 ? t('recap.blow', { amount: lost }) : t('recap.dodged'),
      )
      if (answer.comforted !== null) {
        const comforted = heroName(answer.comforted)
        parts.push(t('recap.comforted', { name: comforted }))
      }
    }
    const what = turn.foe === 'glamur' ? 'strength' : 'unrest'
    const done =
      amount > 0
        ? t(`recap.${what}`, { name, amount })
        : t(`recap.${what}Same`, { name })
    return [done, ...parts].join(' · ')
  }
}

/** A short line on what the last dart set off, or on what to do now. */
function useNotice(
  state: DraugarState,
  id: PlayerId,
  heroName: (id: PlayerId) => string,
  alt: boolean,
): string {
  const { t } = useTranslation('draugar')
  const lastTurn = useRecap(heroName)
  const { eyes, fight, heroes, threat, turnDarts, turnEffects } = state
  if (eyes) return t('notices.look', { target: eyes.targets[id] })
  const last = turnEffects.at(-1)
  if (!last) {
    const recap = lastTurn(state)
    if (recap) return recap
  }
  // The choice matters more than what the dart before it did.
  if (last?.kind === 'calm' && !isChoosing(state)) {
    if (last.raged) return t('notices.raged')
    if (last.helper) {
      const ghost = t(`ghosts.${last.helper}.name`)
      return t('notices.helper', { ghost })
    }
    if (last.way && fight && fight.foe !== 'glamur') {
      const step = stepOf(last.taken)
      const way = t(`ghosts.${fight.foe}.${step}.${last.way}`)
      return t('notices.way', { way })
    }
    if (last.rhyme) return t('notices.rhyme')
  }
  if (isChoosing(state)) {
    if (alt) return t('notices.open', { amount: threat ?? 0 })
    const ringing =
      activeCraft(heroes[id]) === 'ringer' &&
      turnDarts.every(({ segment }) => segment !== 0)
    return t(ringing ? 'notices.bell' : 'notices.defend')
  }
  if (isLastDart(state)) return t('notices.safe')
  if (turnLength(state) < 3) return t('notices.shaken')
  if (fight?.foe !== 'glamur') return t('notices.calm')
  // He has no ways, only the ghosts who help.
  if (fight.helpers.length > 0) return t('notices.wrestle')
  return t(isRaging(fight) ? 'notices.raging' : 'notices.alone')
}

function effectText(effect: Effect): string {
  if (effect.kind === 'look') return effect.hit ? '✓' : '–'
  return effect.amount === 0 ? '–' : `−${effect.amount}`
}

/** Defend with the last dart, or go on and take what comes. */
function Choice({
  calming,
  alt,
  onAlt,
}: {
  calming: string
  alt: boolean
  onAlt?(alt: boolean): void
}) {
  const { t } = useTranslation('draugar')
  return (
    <fieldset className={styles.choice}>
      <legend className="sr-only">{t('choice')}</legend>
      <button type="button" aria-pressed={!alt} onClick={() => onAlt?.(false)}>
        {t('defend')}
      </button>
      <button type="button" aria-pressed={alt} onClick={() => onAlt?.(true)}>
        {calming}
      </button>
    </fieldset>
  )
}

type CardProps = {
  state: DraugarState
  heroName(id: PlayerId): string
  alt: boolean
  onAlt?(alt: boolean): void
}

/** The thrower's card in a fight, or at Glámur's eyes. */
function HeroTurn({ state, heroName, alt, onAlt }: CardProps) {
  const { t } = useTranslation('draugar')
  const { t: shared } = useTranslation()
  const dartName = useDartName()
  const phase = usePhase(state, alt)
  const id = thrower(state)
  const notice = useNotice(state, id, heroName, alt)
  const { eyes, heroes, spell, threat, turnDarts, turnEffects } = state
  const choosing = isChoosing(state)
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
        choosing
          ? { label: t('threat'), value: threat }
          : spell === null
            ? { label: t('hero'), value: t(`heroes.${hero.type}`) }
            : { label: t('spell'), value: spell },
      ]

  return (
    <div className={styles.card}>
      <CurrentCard
        title={shared('game.throwing', { name: heroName(id) })}
        value={
          choosing && !isComputer(id) ? (
            <Choice calming={phase.calming} alt={alt} onAlt={onAlt} />
          ) : eyes ? (
            eyes.targets[id]
          ) : (
            phase.now
          )
        }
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
 * card. A crossroads takes the card's place, and when there is a story to
 * tell it is laid over it until a tap or the next dart; at a crossroads only
 * a tap will do. All at one height, so the pad never moves. A calmed ghost
 * gets the whole screen for a moment.
 */
function Scoreboard({
  state,
  playerName,
  playerColor,
  onHold,
  alt = false,
  onAlt,
}: ScoreboardProps<DraugarState>) {
  const { t } = useTranslation('draugar')
  const { t: shared } = useTranslation()
  const { fork, heroes, met, outcome, players, report, stats, thrown } = state
  const pages = report ? storyPages(report) : []
  // Only before the first dart, so a resumed game goes straight on.
  const [intro, setIntro] = useState(thrown === 0)
  // How many pages have been read, and how many darts were thrown then.
  // After an undo past that, another dart gets a story of its own.
  const [read, setRead] = useState({ at: -1, pages: 0 })
  if (read.at > thrown) setRead({ at: -1, pages: 0 })
  const turned = read.at === thrown ? read.pages : 0
  const page = intro ? undefined : pages.at(turned)
  const close = () => setRead({ at: thrown, pages: turned + 1 })
  const popup = page !== undefined
  // A story over the crossroads hides the paths, and one with more to come
  // would lose the rest to a dart, so nobody can throw past those. Nor past
  // someone leaving the game.
  const mustRead =
    popup &&
    (page.moment ||
      fork !== null ||
      page.report.turn?.fell === true ||
      turned < pages.length - 1)

  useEffect(() => {
    if (intro || mustRead) onHold?.('everyone')
    else onHold?.(popup ? 'computer' : null)
    return () => onHold?.(null)
  }, [intro, popup, mustRead, onHold])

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
          {courage === 0 ? (
            <small>
              {t(state.options.zero === 'flee' ? 'fled' : 'hiding')}
            </small>
          ) : (
            courage
          )}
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
      done: courage === 0,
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
          <HeroTurn state={state} heroName={heroName} alt={alt} onAlt={onAlt} />
        )}
        {page && !page.moment && (
          <StoryPopup
            key={turned}
            state={state}
            report={page.report}
            heroName={heroName}
            onClose={close}
          />
        )}
      </div>
      <div className={styles.party}>
        <SideList heading={shared('game.party')} sides={sides} />
      </div>
      {page?.moment && (
        <Moment
          state={state}
          report={page.report}
          heroName={heroName}
          onClose={close}
        />
      )}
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
