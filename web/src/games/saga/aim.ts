import { BULL, dart, type Dart } from '../../engine/dart'
import {
  firstFallen,
  isDefending,
  isDraugur,
  isStanding,
  thrower,
  type SagaState,
} from './rules'
import { HERO_HEALTH } from './tuning'

/**
 * Where a computer companion aims: the middle of the left half at a fork,
 * the bull when that turns a troll to stone or brings a friend back, a
 * healer's low numbers when someone is badly hurt, and otherwise 20.
 */
export function sagaAim(state: SagaState): Dart {
  if (state.fork) return dart(11, 1)
  if (isDefending(state)) return dart(20, 1)

  const id = thrower(state)
  const draugur = isDraugur(state, id)
  if (state.fight?.foe === 'troll') return dart(BULL, 1)
  if (!draugur && firstFallen(state) !== null) return dart(BULL, 1)
  const badlyHurt = Object.values(state.heroes).some(
    (hero) =>
      isStanding(hero) && hero.health <= HERO_HEALTH[state.options.minutes] / 2,
  )
  if (!draugur && state.heroes[id].role === 'healer' && badlyHurt) {
    return dart(10, 1)
  }
  return dart(20, 3)
}
