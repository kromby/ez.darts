import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { parseGameConfig } from '../../engine/config'
import { BULL } from '../../engine/dart'
import type { PlayerSlot } from '../../engine/game'
import { createGameRecord, createGameRunner } from '../../engine/runner'
import { currentThrower } from '../../engine/turns'
import { d, stateAfter } from '../../test/play'
import config from './config.json'
import {
  COURSE,
  hareAndHounds,
  lead,
  moveTo,
  numberAt,
  target,
  toHoundsOptions,
  type HoundsOptions,
  type HoundsState,
} from './hareAndHounds'

const defaults: HoundsOptions = {
  headStart: 5,
  multiplierMoves: false,
  bull: false,
}
const duo: PlayerSlot[] = [{ playerId: 'anna' }, { playerId: 'oli' }]
const trio: PlayerSlot[] = [...duo, { playerId: 'dagny' }]

function play(
  options: Partial<HoundsOptions>,
  darts: string[],
  slots: PlayerSlot[] = duo,
) {
  const record = createGameRecord(hareAndHounds, {
    options: { ...defaults, ...options },
    slots,
    configVersion: 1,
  })
  const runner = createGameRunner(hareAndHounds, record)
  for (const notation of darts) runner.throwDart(d(notation))
  return runner.getSnapshot()
}

const miss3 = ['M', 'M', 'M']
const position = (state: HoundsState, id: string) =>
  state.turns.board[id].position

/**
 * The hare hitting every number round the board, three to a turn, with
 * the hounds missing in between.
 */
function hareRunsRound(hounds: number, numbers = [...COURSE.slice(1), 20]) {
  const darts: string[] = []
  for (let index = 0; index < numbers.length; index += 3) {
    darts.push(...numbers.slice(index, index + 3).map((n) => `S${n}`))
    if (index + 3 < numbers.length) {
      for (let hound = 0; hound < hounds; hound++) darts.push(...miss3)
    }
  }
  return darts
}

describe('Hare and Hounds config', () => {
  it('parses, with a head start of 5 and one step per hit', () => {
    const parsed = parseGameConfig(config)
    expect(parsed.id).toBe(hareAndHounds.id)
    expect(parsed.name).toEqual({ is: 'Héri og hundar', en: 'Hare and Hounds' })
    expect(parsed.teams).toBe(false)
    expect(
      toHoundsOptions(
        Object.fromEntries(parsed.options.map((o) => [o.key, o.default])),
      ),
    ).toEqual(defaults)
  })

  it('rejects a head start outside 1 to 10', () => {
    expect(() => toHoundsOptions({ headStart: 0 })).toThrow(RangeError)
    expect(() => toHoundsOptions({ headStart: 11 })).toThrow(RangeError)
    expect(() => toHoundsOptions({ headStart: 2.5 })).toThrow(RangeError)
  })
})

describe('Hare and Hounds course', () => {
  it('runs clockwise from 20, with the hounds behind', () => {
    expect(numberAt(defaults, 0)).toBe(20)
    expect(numberAt(defaults, 1)).toBe(1)
    expect(numberAt(defaults, 19)).toBe(5)
    expect(numberAt(defaults, 20)).toBe(20)
    expect(numberAt(defaults, -1)).toBe(5)
    expect(numberAt(defaults, -5)).toBe(11)
  })

  it('ends on the bull with that option', () => {
    expect(numberAt({ ...defaults, bull: true }, 21)).toBe(BULL)
  })

  it('moves one step per hit, or by the multiplier with that option', () => {
    expect(moveTo(defaults, { position: 0 }, true, d('T1'))).toBe(1)
    expect(moveTo(defaults, { position: 0 }, true, d('S18'))).toBe(0)
    const further = { ...defaults, multiplierMoves: true }
    expect(moveTo(further, { position: 0 }, true, d('D1'))).toBe(2)
    expect(moveTo(further, { position: -5 }, false, d('T14'))).toBe(-2)
  })

  it('never lets the hare jump past its last number', () => {
    const further = { ...defaults, multiplierMoves: true }
    expect(moveTo(further, { position: 18 }, true, d('T5'))).toBe(19)
    expect(moveTo(further, { position: 19 }, true, d('T20'))).toBe(20)
    const bull = { ...further, bull: true }
    expect(moveTo(bull, { position: 19 }, true, d('T20'))).toBe(20)
    expect(moveTo(bull, { position: 20 }, true, d('S25'))).toBe(21)
  })
})

describe('Hare and Hounds play', () => {
  it('starts the hare on 20 and the hounds the head start behind', () => {
    const { state } = play({}, [], trio)
    expect(state.hare).toBe('anna')
    expect(position(state, 'anna')).toBe(0)
    expect(position(state, 'oli')).toBe(-5)
    expect(target(defaults, state.turns.board.anna)).toBe(1)
    expect(target(defaults, state.turns.board.oli)).toBe(14)
    expect(lead(state.turns.board, 'anna')).toBe(5)
  })

  it('moves on for each hit on the next number and reports the turn', () => {
    const { state } = play({}, ['S1', 'S20', 'D18'])
    expect(position(state, 'anna')).toBe(2)
    expect(state.lastTurn).toMatchObject({
      playerId: 'anna',
      from: 0,
      to: 2,
      result: 'moved',
    })
    expect(currentThrower(state.turns)).toBe('oli')
    expect(state.stats.anna).toEqual({ darts: 3, hits: 2 })
  })

  it('catches the hare when a hound reaches its number', () => {
    // With a head start of 1 the hound is on 5 and needs 20, where the
    // hare still is.
    const { state, record } = play({ headStart: 1 }, [...miss3, 'M', 'S20'])
    expect(state.caughtBy).toBe('oli')
    expect(state.lastTurn?.result).toBe('caught')
    expect(hareAndHounds.isOver(state)).toBe(true)
    expect(record.result?.standings).toEqual(['oli', 'anna'])
    expect(hareAndHounds.applyDart(state, d('S1'))).toBe(state)
  })

  it('lets the hare escape by getting all the way round', () => {
    const { state, record } = play({}, hareRunsRound(1))
    expect(state.escaped).toBe(true)
    expect(position(state, 'anna')).toBe(20)
    expect(state.lastTurn?.result).toBe('escaped')
    expect(record.result?.standings).toEqual(['anna', 'oli'])
  })

  it('has the hare finish on the bull with that option', () => {
    const darts = hareRunsRound(1, [...COURSE.slice(1), 20, 25])
    const { state } = play({ bull: true }, darts)
    expect(state.escaped).toBe(true)
    expect(position(state, 'anna')).toBe(21)
    const short = play({ bull: true }, darts.slice(0, -1)).state
    expect(short.escaped).toBe(false)
  })

  it('ranks the catching hound first, the other hounds by distance, the hare last', () => {
    // Dagný hits 12, 5 and 20 with a head start of 3 while Óli misses.
    const { state, record } = play(
      { headStart: 3 },
      [...miss3, ...miss3, 'S12', 'S5', 'S20'],
      trio,
    )
    expect(state.caughtBy).toBe('dagny')
    expect(record.result?.standings).toEqual(['dagny', 'oli', 'anna'])
  })

  it('ranks hounds by how close they got when the hare escapes', () => {
    const darts = hareRunsRound(2)
    // Dagný's first turn hits 14 where she had missed.
    darts[6] = 'S14'
    const { record } = play({}, darts, trio)
    expect(record.result?.standings).toEqual(['anna', 'dagny', 'oli'])
  })

  it('plays alone as a run round the board', () => {
    const solo = [{ playerId: 'anna' }]
    const { state } = play({}, hareRunsRound(0), solo)
    expect(lead(state.turns.board, 'anna')).toBeNull()
    expect(state.escaped).toBe(true)
  })
})

describe('Hare and Hounds aim', () => {
  const aimAfter = (
    options: Partial<HoundsOptions>,
    darts: string[] = [],
    slots: PlayerSlot[] = duo,
  ) => {
    const full = { ...defaults, ...options }
    return hareAndHounds.aim?.(
      stateAfter(hareAndHounds, full, slots, darts),
      full,
    )
  }

  it('aims at the single of its next number', () => {
    expect(aimAfter({})).toEqual(d('S1'))
    expect(aimAfter({}, miss3)).toEqual(d('S14'))
  })

  it('aims at the triple when that moves further', () => {
    expect(aimAfter({ multiplierMoves: true })).toEqual(d('T1'))
  })

  it('aims at the single and the outer bull at the end', () => {
    const solo = [{ playerId: 'anna' }]
    const nearEnd = hareRunsRound(0).slice(0, -1)
    expect(aimAfter({ multiplierMoves: true }, nearEnd, solo)).toEqual(d('S20'))
    const bull = hareRunsRound(0)
    expect(aimAfter({ bull: true }, bull, solo)).toEqual(d('S25'))
  })
})

const names: Record<string, string> = {
  anna: 'Anna',
  oli: 'Óli',
  dagny: 'Dagný',
}
const playerName = (id: string) => names[id]

describe('Hare and Hounds Scoreboard', () => {
  const { Scoreboard } = hareAndHounds
  const show = (state: HoundsState) =>
    render(<Scoreboard state={state} playerName={playerName} />)

  it("shows the hare's next number, its lead and the course", () => {
    show(play({}, ['S1', 'M'], trio).state)

    expect(
      screen.getByRole('region', { name: 'Kastar: Anna' }),
    ).toBeInTheDocument()
    expect(screen.getByTestId('remaining')).toHaveTextContent('18')
    expect(screen.getByText('Forskot').nextSibling).toHaveTextContent('6')
    expect(screen.getByText('Eftir').nextSibling).toHaveTextContent('19')
    const slots = within(
      screen.getByRole('list', { name: 'Pílur í umferðinni' }),
    ).getAllByRole('listitem')
    expect(slots.map((slot) => slot.textContent)).toEqual([
      'S1+1',
      'Framhjá–',
      'Píla 3',
    ])
    const steps = within(
      screen.getByRole('list', { name: 'Brautin' }),
    ).getAllByRole('listitem')
    // From the hounds' start on 11 to the hare's finish on 20.
    expect(steps).toHaveLength(26)
    expect(steps[0]).toHaveTextContent('11Óli, Dagný')
    expect(steps[6]).toHaveTextContent('1Anna')
    expect(steps[25]).toHaveTextContent('20')
  })

  it('shows a hound how far it is from the hare', () => {
    show(play({}, ['S1', 'M', 'M', 'S14'], trio).state)

    expect(
      screen.getByRole('region', { name: 'Kastar: Óli' }),
    ).toBeInTheDocument()
    expect(screen.getByTestId('remaining')).toHaveTextContent('9')
    expect(screen.getByText('Hundur')).toBeInTheDocument()
    expect(screen.getByText('Í hérann').nextSibling).toHaveTextContent('5')
    const sides = within(
      screen.getByRole('list', { name: 'Staðan' }),
    ).getAllByRole('listitem')
    expect(sides[0]).toHaveTextContent('Héri')
    expect(sides[0]).toHaveTextContent('forskot 5 · 3 pílur')
    expect(sides[1]).toHaveTextContent('5 í hérann · 1 píla')
  })

  it('reports how the last turn went', () => {
    const moved = show(play({}, ['S1', 'S18', 'M']).state)
    expect(screen.getByRole('status')).toHaveTextContent('Anna: 20 → 18')
    moved.unmount()

    const caught = play({ headStart: 1 }, [...miss3, 'S20']).state
    show(caught)
    expect(screen.getByRole('status')).toHaveTextContent('Óli náði héranum!')
    const sides = within(
      screen.getByRole('list', { name: 'Staðan' }),
    ).getAllByRole('listitem')
    expect(sides[1]).toHaveTextContent('Vann')
  })
})

describe('Hare and Hounds Status and PlayerSummary', () => {
  const { Status, PlayerSummary } = hareAndHounds
  if (!Status || !PlayerSummary) throw new Error('Hare and Hounds has both')

  it('names the rules and round', () => {
    const { container } = render(
      <Status
        state={play({ multiplierMoves: true, bull: true }, miss3).state}
        playerName={playerName}
      />,
    )
    expect(container).toHaveTextContent(
      'Forskot 5 · tvöfalt og þrefalt fara lengra · endað á miðju · Umferð 1',
    )
  })

  it('lists the role, darts and hit rate', () => {
    const { state } = play({}, ['S1', 'S18', 'M', ...miss3])
    const hare = render(<PlayerSummary state={state} playerId="anna" />)
    expect(hare.container).toHaveTextContent('HlutverkHériPílur3Hittni67%')
    hare.unmount()
    const hound = render(<PlayerSummary state={state} playerId="oli" />)
    expect(hound.container).toHaveTextContent('HlutverkHundurPílur3Hittni0%')
  })
})
