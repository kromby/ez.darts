import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { dart } from '../../engine/dart'
import type { PlayerSlot, ThrownDart } from '../../engine/game'
import { createGameRecord } from '../../engine/runner'
import { x01, type X01Options } from '../../games/x01/x01'
import i18n from '../../i18n'
import { d } from '../../test/play'
import { setTheme } from '../../theme/theme'
import GameShell from '../GameShell/GameShell'
import HitCelebration from './HitCelebration'

const names: Record<string, string> = {
  anna: 'Anna',
  oli: 'Óli',
  'computer-hard-1': 'Tölva (erfið)',
}

const summerDate = new Date(2026, 6, 15)

function renderGame(
  options: Partial<X01Options> = {},
  slots: PlayerSlot[] = [{ playerId: 'anna' }, { playerId: 'oli' }],
  darts: ThrownDart[] = [],
  random?: () => number,
) {
  const record = {
    ...createGameRecord(x01, {
      options: {
        startScore: 501,
        in: 'single',
        out: 'double',
        playOn: false,
        ...options,
      },
      slots,
      configVersion: 1,
    }),
    darts,
  }
  render(
    <GameShell
      module={x01}
      record={record}
      playerName={(id) => names[id]}
      onPlayAgain={vi.fn<() => void>()}
      onExit={vi.fn<() => void>()}
      random={random}
      computerDelay={500}
    />,
  )
}

const pad = (name: string) => screen.getByRole('button', { name })
const click = (button: HTMLElement) => fireEvent.click(button)

describe('HitCelebration', () => {
  beforeEach(() => {
    setTheme('default', summerDate)
  })

  afterEach(async () => {
    vi.useRealTimers()
    setTheme('default', summerDate)
    await i18n.changeLanguage('is')
  })

  it('renders nothing when celebration is null', () => {
    render(<HitCelebration celebration={null} />)
    expect(screen.queryByTestId('hit-celebration')).not.toBeInTheDocument()
  })

  it('renders localised callouts in Icelandic and English without conflicting with status role', async () => {
    const { rerender } = render(
      <HitCelebration
        celebration={{
          id: 1,
          kind: 'bullseye',
          dart: dart(25, 2),
          points: 50,
          durationMs: 1900,
        }}
      />,
    )

    const overlay = screen.getByTestId('hit-celebration')
    expect(overlay).toHaveAttribute('data-kind', 'bullseye')
    expect(overlay).toHaveTextContent('50')
    expect(overlay).toHaveTextContent('Tvöföld miðja!')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()

    await act(async () => {
      await i18n.changeLanguage('en')
    })

    rerender(
      <HitCelebration
        celebration={{
          id: 2,
          kind: 'bull',
          dart: dart(25, 1),
          points: 25,
          durationMs: 1900,
        }}
      />,
    )
    expect(screen.getByTestId('hit-celebration')).toHaveTextContent('Bull!')
    expect(screen.getByTestId('hit-celebration')).toHaveTextContent('25')
  })

  it('renders regular hero artwork in default theme (fireworks, charging bull, bullseye dart)', () => {
    const { rerender } = render(
      <HitCelebration
        celebration={{
          id: 1,
          kind: 't20',
          dart: dart(20, 3),
          points: 60,
          durationMs: 1900,
        }}
      />,
    )
    expect(
      screen.getByTestId('hit-celebration').querySelector('[data-artwork]'),
    ).toHaveAttribute('data-artwork', 'fireworks')

    rerender(
      <HitCelebration
        celebration={{
          id: 2,
          kind: 'bull',
          dart: dart(25, 1),
          points: 25,
          durationMs: 1900,
        }}
      />,
    )
    expect(
      screen.getByTestId('hit-celebration').querySelector('[data-artwork]'),
    ).toHaveAttribute('data-artwork', 'charging-bull')

    rerender(
      <HitCelebration
        celebration={{
          id: 3,
          kind: 'bullseye',
          dart: dart(25, 2),
          points: 50,
          durationMs: 1900,
        }}
      />,
    )
    expect(
      screen.getByTestId('hit-celebration').querySelector('[data-artwork]'),
    ).toHaveAttribute('data-artwork', 'bullseye-dart')
  })

  it('switches to Christmas artwork (gift box, tree lights, red ornament) when Christmas theme is active', () => {
    setTheme('christmas', summerDate)

    const { rerender } = render(
      <HitCelebration
        celebration={{
          id: 1,
          kind: 't20',
          dart: dart(20, 3),
          points: 60,
          durationMs: 1900,
        }}
      />,
    )
    expect(screen.getByTestId('hit-celebration')).toHaveAttribute(
      'data-theme',
      'christmas',
    )
    expect(
      screen.getByTestId('hit-celebration').querySelector('[data-artwork]'),
    ).toHaveAttribute('data-artwork', 'christmas-gift')

    rerender(
      <HitCelebration
        celebration={{
          id: 2,
          kind: 'bull',
          dart: dart(25, 1),
          points: 25,
          durationMs: 1900,
        }}
      />,
    )
    expect(
      screen.getByTestId('hit-celebration').querySelector('[data-artwork]'),
    ).toHaveAttribute('data-artwork', 'christmas-tree')

    rerender(
      <HitCelebration
        celebration={{
          id: 3,
          kind: 'bullseye',
          dart: dart(25, 2),
          points: 50,
          durationMs: 1900,
        }}
      />,
    )
    expect(
      screen.getByTestId('hit-celebration').querySelector('[data-artwork]'),
    ).toHaveAttribute('data-artwork', 'christmas-ornament')
  })

  it('celebrates triples, T20, 180, bull and bullseye in GameShell and auto-clears', async () => {
    vi.useFakeTimers()
    renderGame()

    // Ordinary single does not trigger celebration
    click(pad('Einfalt 20'))
    expect(screen.queryByTestId('hit-celebration')).not.toBeInTheDocument()

    // Triple 19 triggers high triple celebration
    click(pad('Þrefalt'))
    click(pad('Þrefalt 19'))
    expect(screen.getByTestId('hit-celebration')).toHaveAttribute(
      'data-kind',
      'triple',
    )
    expect(screen.getByTestId('hit-celebration')).toHaveAttribute(
      'data-high',
      'true',
    )
    expect(screen.getByTestId('hit-celebration')).toHaveTextContent(
      'Þrefalt 19 · 57',
    )

    // Auto-clears after duration
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1350)
    })
    expect(screen.queryByTestId('hit-celebration')).not.toBeInTheDocument()

    // Outer bull triggers charging bull celebration
    click(pad('Einfalt Miðja'))
    const bull = screen.getByTestId('hit-celebration')
    expect(bull).toHaveAttribute('data-kind', 'bull')
    expect(bull).toHaveTextContent('Miðja!')
    expect(bull.querySelector('[data-artwork]')).toHaveAttribute(
      'data-artwork',
      'charging-bull',
    )

    // Next player (Óli) hits 180: T20 -> T20 -> 180!
    click(pad('Þrefalt'))
    click(pad('Þrefalt 20'))
    expect(screen.getByTestId('hit-celebration')).toHaveAttribute(
      'data-kind',
      't20',
    )
    expect(
      screen.getByTestId('hit-celebration').querySelector('[data-artwork]'),
    ).toHaveAttribute('data-artwork', 'fireworks')

    click(pad('Þrefalt'))
    click(pad('Þrefalt 20'))
    expect(screen.getByTestId('hit-celebration')).toHaveAttribute(
      'data-kind',
      't20',
    )

    click(pad('Þrefalt'))
    click(pad('Þrefalt 20'))
    expect(screen.getByTestId('hit-celebration')).toHaveAttribute(
      'data-kind',
      'max180',
    )
    expect(screen.getByTestId('hit-celebration')).toHaveTextContent('180!')
    expect(screen.getByTestId('hit-celebration')).toHaveTextContent('Hámark!')
  })

  it('clears the active celebration immediately on undo', () => {
    renderGame()

    click(pad('Tvöfalt'))
    click(pad('Tvöfalt Miðja'))
    expect(screen.getByTestId('hit-celebration')).toHaveAttribute(
      'data-kind',
      'bullseye',
    )

    click(pad('Afturkalla'))
    expect(screen.queryByTestId('hit-celebration')).not.toBeInTheDocument()
  })

  it('does not replay celebrations when resuming a game with existing great darts', () => {
    renderGame(undefined, undefined, [
      { playerId: 'anna', dart: d('T20') },
      { playerId: 'anna', dart: d('D25') },
    ])

    expect(screen.queryByTestId('hit-celebration')).not.toBeInTheDocument()
  })

  it('still celebrates a winning bullseye over the results screen', () => {
    renderGame({ startScore: 50 })

    click(pad('Tvöfalt'))
    click(pad('Tvöfalt Miðja'))

    expect(
      screen.getByRole('heading', { name: 'Anna vann!' }),
    ).toBeInTheDocument()
    expect(screen.getByTestId('hit-celebration')).toHaveAttribute(
      'data-kind',
      'bullseye',
    )
  })

  it('celebrates a computer player’s great hit too', async () => {
    vi.useFakeTimers()
    // 0 gives zero Box-Muller scatter so the computer hits its target (T20 on 501)
    renderGame(
      { startScore: 501 },
      [{ playerId: 'computer-hard-1' }, { playerId: 'anna' }],
      [],
      () => 0,
    )

    await act(async () => {
      await vi.advanceTimersByTimeAsync(500)
    })

    expect(screen.getByTestId('hit-celebration')).toHaveAttribute(
      'data-kind',
      't20',
    )
  })
})
