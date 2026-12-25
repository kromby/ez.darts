import { useTranslation } from 'react-i18next'
import {
  Board,
  CurrentCard,
  SideList,
  type Feedback,
  type SideView,
  type Slot,
} from '../../components/Scoreboard/Scoreboard'
import {
  sideAvatar,
  sideColor,
  useDartName,
} from '../../components/Scoreboard/helpers'
import type { PlayerId, ScoreboardProps } from '../../engine/game'
import FoeCard from './FoeCard'
import {
  blockFrom,
  breathesFire,
  firstFallen,
  hasStory,
  isDefending,
  isDraugur,
  isStanding,
  thrower,
  type Effect,
  type SagaState,
  type SagaTurn,
} from './rules'
import styles from './Saga.module.css'
import Story from './Story'

function Mark({ icon, spoken }: { icon: string; spoken: string }) {
  return (
    <>
      <span aria-hidden="true">{icon}</span>
      <span className="sr-only">{spoken}</span>
    </>
  )
}

type Name = (id: PlayerId) => string

/** What a dart did, short enough for its slot. */
function useEffectText(playerName: Name) {
  const { t } = useTranslation()
  return (effect: Effect): string => {
    switch (effect.kind) {
      case 'nothing':
        return t('saga.effects.nothing')
      case 'wound':
        return t(
          effect.freed.length > 0 ? 'saga.effects.freed' : 'saga.effects.wound',
          { amount: effect.amount },
        )
      case 'heal':
        return t('saga.effects.heal', {
          name: playerName(effect.target),
          amount: effect.amount,
        })
      case 'revive':
        return t('saga.effects.revive', { name: playerName(effect.target) })
      case 'sunrise':
        return t('saga.effects.sunrise')
      case 'defend':
        if (effect.blow.sacked) return t('saga.effects.sacked')
        return effect.blow.amount === 0
          ? t('saga.effects.block')
          : t('saga.effects.hit', { amount: effect.blow.amount })
    }
  }
}

/** One line on how the turn went. */
function useTurnText(playerName: Name) {
  const { t } = useTranslation()
  return (turn: SagaTurn, draugar: boolean): string => {
    const name = playerName(turn.playerId)
    const last = turn.effects.at(-1)
    if (last?.kind !== 'defend') return t('saga.turn.draugur', { name })
    const { amount, shielded, sacked, fell, torn } = last.blow
    if (sacked) return t('saga.turn.sacked', { name })
    if (torn) return t('saga.turn.torn', { name })
    if (fell) return t(draugar ? 'saga.turn.rises' : 'saga.turn.fell', { name })
    if (amount === 0) return t('saga.turn.blocked', { name })
    if (shielded) return t('saga.turn.shielded', { name, amount })
    const foe = t(`saga.foes.${turn.foe}.name`)
    return t('saga.turn.hit', { foe, name, amount })
  }
}

/**
 * Big Keys Saga: the party, the foe, and the thrower's card with whether
 * to attack or defend. The story takes the card's place, at the same size,
 * until the next dart.
 */
function Scoreboard({
  state,
  playerName,
  playerColor,
}: ScoreboardProps<SagaState>) {
  const { t } = useTranslation()
  const dartName = useDartName()
  const effectText = useEffectText(playerName)
  const turnText = useTurnText(playerName)
  const { fight, heroes, players, turnDarts, turnEffects, lastTurn, options } =
    state
  const id = thrower(state)
  const hero = heroes[id]
  const draugur = isDraugur(state, id)
  const defending = isDefending(state)
  const story = hasStory(state)

  /** What to throw for now. */
  function tip(): string {
    if (defending && fight) {
      return breathesFire(fight)
        ? t('saga.tips.fire')
        : t('saga.tips.defend', { from: blockFrom(fight) })
    }
    if (draugur) return t('saga.tips.draugur')
    const fallen = firstFallen(state)
    return fallen === null
      ? t(`saga.tips.${hero.role}`)
      : t('saga.tips.revive', { name: playerName(fallen) })
  }

  const slots: Slot[] = [0, 1, 2].map((index) => {
    const thrown = turnDarts.at(index)
    const effect = turnEffects.at(index)
    if (thrown && effect) {
      return {
        number: index + 1,
        label: dartName(thrown),
        detail: effectText(effect),
        state: 'thrown',
      }
    }
    return {
      number: index + 1,
      label: t(index === 2 && !draugur ? 'saga.defend' : 'saga.attack'),
      state: index === turnDarts.length ? 'next' : 'empty',
    }
  })

  const last = turnDarts.length === 0 && !story ? lastTurn : null
  const feedback: Feedback | null = last && {
    result: heroes[last.playerId].fallen !== null ? 'bust' : 'plain',
    text: turnText(last, options.falling === 'draugur'),
    detail: last.darts
      .map((dart, index) => {
        const effect = last.effects[index]
        // The line above already tells how the defence went.
        return effect.kind === 'defend'
          ? dartName(dart)
          : `${dartName(dart)} ${effectText(effect)}`
      })
      .join(' · '),
  }

  const sides: SideView[] = players.map((player, index) => {
    const side = { id: player, members: [player] }
    const { role, health, sacked } = heroes[player]
    const standing = isStanding(heroes[player])
    const risen = isDraugur(state, player)
    return {
      id: player,
      name: playerName(player),
      avatar: sideAvatar(side, playerName),
      color: sideColor(side, index, playerColor),
      line: t('saga.heroLine', {
        role: t(`saga.roles.${role}`),
        darts: t('game.dartCount', { count: state.stats[player].darts }),
      }),
      // Icons rather than tags: every chip keeps its height, so the pad
      // never moves.
      value: sacked ? (
        <Mark icon="🎒" spoken={t('saga.sacked')} />
      ) : standing ? (
        `♥ ${health}`
      ) : risen ? (
        <Mark icon="💀" spoken={t('saga.draugur')} />
      ) : (
        <Mark icon="🪦" spoken={t('saga.fallen')} />
      ),
      current: state.outcome === null && player === id,
      done: false,
    }
  })

  return (
    <Board>
      <FoeCard state={state} />
      <div className={styles.stage}>
        <div className={styles.card} data-hidden={story || undefined}>
          <CurrentCard
            title={t('game.throwing', { name: playerName(id) })}
            value={t(defending ? 'saga.defend' : 'saga.attack')}
            stats={[
              ...(draugur
                ? []
                : [{ label: t('saga.health'), value: hero.health }]),
              {
                label: t('saga.role'),
                value: t(draugur ? 'saga.draugur' : `saga.roles.${hero.role}`),
              },
            ]}
            notice={tip()}
            slots={slots}
            slotsLabel={t('game.turnDarts')}
            feedback={feedback}
          />
        </div>
        {story && <Story state={state} playerName={playerName} />}
      </div>
      <div className={styles.party}>
        <SideList heading={t('game.party')} sides={sides} />
      </div>
    </Board>
  )
}

export default Scoreboard
