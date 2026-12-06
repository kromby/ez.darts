import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { parseGameConfig } from '../../engine/config'
import type { PlayerSlot } from '../../engine/game'
import { createGameRecord, createGameRunner } from '../../engine/runner'
import { currentThrower } from '../../engine/turns'
import i18n from '../../i18n'
import { d } from '../../test/play'
import { asni, toAsniOptions, type AsniState } from './asni'
import config from './config.json'

const duo: PlayerSlot[] = [{ playerId: 'anna' }, { playerId: 'oli' }]
const trio: PlayerSlot[] = [...duo, { playerId: 'dagny' }]

function play(darts: string[], slots: PlayerSlot[] = duo) {
  const record = createGameRecord(asni, {
    options: {},
    slots,
    configVersion: 1,
  })
  const runner = createGameRunner(asni, record)
  for (const notation of darts) runner.throwDart(d(notation))
  return runner.getSnapshot()
}

const miss3 = ['M', 'M', 'M']
/** Turns of three misses, each one scoring 0. */
const misses = (turns: number) =>
  Array.from({ length: turns }, () => miss3).flat()
const letters = (state: AsniState, side: string) =>
  state.turns.board[side].letters
const thrower = (state: AsniState) => currentThrower(state.turns)

describe('Asni config', () => {
  it('parses, is called Asni in both languages and can be played in teams', () => {
    const parsed = parseGameConfig(config)
    expect(parsed.id).toBe(asni.id)
    expect(parsed.name).toEqual({ is: 'Asni', en: 'Asni' })
    expect(parsed.teams).toBe(true)
    expect(parsed.options).toEqual([])
    expect(toAsniOptions()).toEqual({})
  })
})

describe('Asni turns', () => {
  it('lets the first turn set the score to beat', () => {
    const { state } = play(['S20', 'S20', 'S5'])
    expect(state.toBeat).toBe(45)
    expect(state.lastTurn).toMatchObject({
      playerId: 'anna',
      target: null,
      total: 45,
      result: 'set',
    })
    expect(letters(state, 'anna')).toBe(0)
    expect(thrower(state)).toBe('oli')
  })

  it('only counts the total once all three darts are thrown', () => {
    const { state } = play(['S20', 'S20', 'S5', 'T20'])
    expect(state.toBeat).toBe(45)
    expect(state.turnDarts).toHaveLength(1)
    expect(thrower(state)).toBe('oli')
  })

  it('moves the score on when a turn beats it', () => {
    const { state } = play(['S20', 'S20', 'S5', 'T20', 'M', 'M'])
    expect(state.toBeat).toBe(60)
    expect(state.lastTurn).toMatchObject({
      playerId: 'oli',
      target: 45,
      total: 60,
      result: 'beat',
    })
    expect(letters(state, 'oli')).toBe(0)
  })

  it('gives a letter for the same score', () => {
    const { state } = play(['S20', 'S20', 'S5', 'S20', 'S20', 'S5'])
    expect(letters(state, 'oli')).toBe(1)
    expect(state.lastTurn?.result).toBe('letter')
  })

  it('gives a letter for a lower score, which is then the one to beat', () => {
    const { state } = play(['S20', 'S20', 'S5', 'S20', 'M', 'M'])
    expect(letters(state, 'oli')).toBe(1)
    expect(state.toBeat).toBe(20)
    const next = play(['S20', 'S20', 'S5', 'S20', 'M', 'M', 'S20', 'S1', 'M'])
    expect(next.state.lastTurn?.result).toBe('beat')
    expect(letters(next.state, 'anna')).toBe(0)
  })

  it('counts the bull as 25 and the bullseye as 50', () => {
    const { state } = play(['S25', 'D25', 'M'])
    expect(state.toBeat).toBe(75)
  })

  it('gives a letter after a 180, which cannot be beaten', () => {
    const { state } = play(['T20', 'T20', 'T20', 'T20', 'T20', 'T20'])
    expect(state.lastTurn).toMatchObject({ total: 180, result: 'letter' })
    expect(letters(state, 'oli')).toBe(1)
  })

  it('hints the points still needed to beat the score', () => {
    const start = play([])
    expect(asni.hint?.(start.state)).toBeNull()
    const set = play(['S20', 'S20', 'S5'])
    expect(asni.hint?.(set.state)).toBe('46')
    const going = play(['S20', 'S20', 'S5', 'S20'])
    expect(asni.hint?.(going.state)).toBe('26')
    const beaten = play(['S20', 'S20', 'S5', 'T20'])
    expect(asni.hint?.(beaten.state)).toBeNull()
  })
})

describe('Asni going out', () => {
  // Every turn scores 0: Anna sets it, and from then on every turn gets a
  // letter.
  it('puts a player out on the last letter, I, and the other wins', () => {
    const { state, record } = play(misses(8))
    expect(letters(state, 'oli')).toBe(4)
    expect(letters(state, 'anna')).toBe(3)
    expect(state.lastTurn?.result).toBe('out')
    expect(asni.isOver(state)).toBe(true)
    expect(record.result?.standings).toEqual(['anna', 'oli'])
  })

  it('skips a player who is out, and the next one sets a new score', () => {
    // Óli goes out on the 11th turn; Dagný sets a new score of 1 without a
    // letter.
    const { state } = play([...misses(11), 'S1', 'M', 'M'], trio)
    expect(state.turns.eliminated).toEqual(['oli'])
    expect(state.lastTurn).toMatchObject({
      playerId: 'dagny',
      target: null,
      total: 1,
      result: 'set',
    })
    expect(letters(state, 'dagny')).toBe(3)
    expect(state.toBeat).toBe(1)
    expect(thrower(state)).toBe('anna')
    expect(asni.isOver(state)).toBe(false)
  })

  it('ranks players still in by fewest letters, then the last out first', () => {
    // Anna and Dagný both have N; a tie keeps the throwing order.
    const middle = play([...misses(11), 'S1', 'M', 'M'], trio).state
    expect(asni.standings(middle)).toEqual(['anna', 'dagny', 'oli'])

    // Anna can't beat 1 and goes out, so Dagný wins.
    const { state, record } = play(
      [...misses(11), 'S1', 'M', 'M', ...miss3],
      trio,
    )
    expect(asni.isOver(state)).toBe(true)
    expect(record.result?.standings).toEqual(['dagny', 'anna', 'oli'])
  })

  it('ignores darts once the game is over', () => {
    const over = play(misses(8)).state
    expect(asni.applyDart(over, d('T20'))).toBe(over)
  })
})

describe('Asni teams', () => {
  const teams: PlayerSlot[] = [
    { playerId: 'anna', teamId: 'A' },
    { playerId: 'oli', teamId: 'B' },
    { playerId: 'dagny', teamId: 'A' },
    { playerId: 'siggi', teamId: 'B' },
  ]

  it('shares letters, alternates throwers and ranks team mates together', () => {
    const early = play(misses(3), teams).state
    expect(letters(early, 'A')).toBe(1)
    expect(letters(early, 'B')).toBe(1)
    expect(thrower(early)).toBe('siggi')

    const { state, record } = play(misses(8), teams)
    expect(letters(state, 'B')).toBe(4)
    expect(asni.isOver(state)).toBe(true)
    expect(record.result?.standings).toEqual(['anna', 'dagny', 'oli', 'siggi'])
  })
})

describe('Asni solo', () => {
  it('has a player beat their own last turn until they are out', () => {
    const solo = [{ playerId: 'anna' }]
    const going = play(['S20', 'M', 'M', 'S10', 'M', 'M'], solo).state
    expect(letters(going, 'anna')).toBe(1)
    expect(asni.isOver(going)).toBe(false)

    const { state } = play(misses(5), solo)
    expect(letters(state, 'anna')).toBe(4)
    expect(asni.isOver(state)).toBe(true)
  })
})

const names: Record<string, string> = {
  anna: 'Anna',
  oli: 'Óli',
  dagny: 'Dagný',
}
const playerName = (id: string) => names[id]

describe('Asni Scoreboard', () => {
  const { Scoreboard } = asni
  const show = (state: AsniState) =>
    render(
      <Scoreboard
        state={state}
        playerName={playerName}
        hint={asni.hint?.(state) ?? null}
      />,
    )

  it('asks the first player for a new score', () => {
    show(play([]).state)
    expect(screen.getByTestId('remaining')).toHaveTextContent('–')
    expect(screen.getByText('Nýtt skor')).toBeInTheDocument()
  })

  it('shows the score to beat, the turn so far and what is still needed', () => {
    const { state } = play(['S20', 'S20', 'S5', 'S20', 'D5'])

    show(state)

    expect(
      screen.getByRole('region', { name: 'Kastar: Óli' }),
    ).toBeInTheDocument()
    expect(screen.getByTestId('remaining')).toHaveTextContent('45')
    expect(screen.getByText('Skor til að slá')).toBeInTheDocument()
    expect(screen.getByText('Umferðin').nextSibling).toHaveTextContent('30')
    expect(screen.getByText('Vantar').parentElement).toHaveTextContent(
      'Vantar16',
    )
    const slots = within(
      screen.getByRole('list', { name: 'Pílur í umferðinni' }),
    ).getAllByRole('listitem')
    expect(slots.map((slot) => slot.textContent)).toEqual([
      'S2020',
      'D510',
      'Píla 3',
    ])
  })

  it('says when the score is beaten or out of reach', () => {
    const beaten = play(['S20', 'S20', 'S5', 'T20']).state
    const { unmount } = show(beaten)
    expect(screen.getByText('Komið yfir').parentElement).toHaveTextContent(
      'Komið yfir✓',
    )
    unmount()

    show(play(['T20', 'T20', 'T20']).state)
    expect(screen.getByText('Næst ekki lengur')).toBeInTheDocument()
  })

  it('shows every side with the letters of ASNI it has', () => {
    // Anna sets 0, then Óli and Dagný each get A.
    const { state } = play(misses(3), trio)

    show(state)

    const sides = within(
      screen.getByRole('list', { name: 'Staðan' }),
    ).getAllByRole('listitem')
    expect(sides[0]).toHaveTextContent('Engir stafir')
    expect(sides[1]).toHaveTextContent('1 stafur: A')
    expect(sides[2]).toHaveTextContent('1 stafur: A')
    expect(sides[0]).toHaveTextContent('best 0 · 3 pílur')
  })

  it('reports how the last turn went', () => {
    const set = play(['S20', 'S20', 'S5']).state
    const first = show(set)
    expect(screen.getByRole('status')).toHaveTextContent('Anna setti 45')
    expect(screen.getByRole('status')).toHaveTextContent('S20 S20 S5')
    first.unmount()

    const letter = play(['S20', 'S20', 'S5', 'S20', 'M', 'M']).state
    const second = show(letter)
    expect(screen.getByRole('status')).toHaveTextContent('Óli: 20 – fær A')
    second.unmount()

    show(play(misses(8)).state)
    expect(screen.getByRole('status')).toHaveTextContent(
      'Óli er ASNI – úr leik',
    )
  })

  it('reads in English with the same word', async () => {
    await i18n.changeLanguage('en')
    show(play(['S20', 'S20', 'S5', 'S20', 'M', 'M']).state)
    expect(screen.getByRole('status')).toHaveTextContent('Óli: 20, gets A')
    expect(screen.getByText('Score to beat')).toBeInTheDocument()
  })
})

describe('Asni Status and PlayerSummary', () => {
  const { Status, PlayerSummary } = asni
  if (!Status || !PlayerSummary) throw new Error('Asni has both')

  it('names the round and how many are left', () => {
    const { container } = render(
      <Status
        state={play([...misses(11)], trio).state}
        playerName={playerName}
      />,
    )
    expect(container).toHaveTextContent('Umferð 4 · 2 eftir')
  })

  it('lists darts, the best turn and letters', () => {
    const { state } = play(['T20', 'S20', 'M', ...misses(2)])

    const { container } = render(
      <PlayerSummary state={state} playerId="anna" />,
    )

    expect(container).toHaveTextContent('Pílur6Besta umferð80StafirA')
  })
})
