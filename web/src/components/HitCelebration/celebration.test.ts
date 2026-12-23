import { describe, expect, it } from 'vitest'
import type { ThrownDart } from '../../engine/game'
import { d } from '../../test/play'
import { classifyCelebration } from './celebration'

const thrown = (playerId: string, notation: string): ThrownDart => ({
  playerId,
  dart: d(notation),
})

describe('classifyCelebration', () => {
  it('returns null for empty darts, misses, singles, and non-bull doubles', () => {
    expect(classifyCelebration([])).toBeNull()
    expect(classifyCelebration([thrown('anna', 'M')])).toBeNull()
    expect(classifyCelebration([thrown('anna', 'S20')])).toBeNull()
    expect(classifyCelebration([thrown('anna', 'D20')])).toBeNull()
  })

  it('classifies standard and high triples', () => {
    const t7 = classifyCelebration([thrown('anna', 'T7')])
    expect(t7).toMatchObject({ kind: 'triple', points: 21, high: false })

    const t18 = classifyCelebration([thrown('anna', 'T18')])
    expect(t18).toMatchObject({ kind: 'triple', points: 54, high: true })

    const t19 = classifyCelebration([thrown('anna', 'T19')])
    expect(t19).toMatchObject({ kind: 'triple', points: 57, high: true })
  })

  it('classifies T20 and upgrades the third T20 in a turn to 180', () => {
    expect(classifyCelebration([thrown('anna', 'T20')])).toMatchObject({
      kind: 't20',
      points: 60,
    })
    expect(
      classifyCelebration([thrown('anna', 'T20'), thrown('anna', 'T20')]),
    ).toMatchObject({
      kind: 't20',
      points: 60,
    })
    expect(
      classifyCelebration([
        thrown('anna', 'T20'),
        thrown('anna', 'T20'),
        thrown('anna', 'T20'),
      ]),
    ).toMatchObject({
      kind: 'max180',
      points: 180,
    })
  })

  it('does not trigger 180 across different players or solo turn boundaries', () => {
    // Different players: only 1 T20 for Oli
    expect(
      classifyCelebration([
        thrown('anna', 'T20'),
        thrown('anna', 'T20'),
        thrown('oli', 'T20'),
      ]),
    ).toMatchObject({ kind: 't20', points: 60 })

    // Solo player: [S1, T20, T20] in turn 1, then [T20] as dart 1 of turn 2
    expect(
      classifyCelebration([
        thrown('anna', 'S1'),
        thrown('anna', 'T20'),
        thrown('anna', 'T20'),
        thrown('anna', 'T20'),
      ]),
    ).toMatchObject({ kind: 't20', points: 60 })

    // Solo player: full second turn of three T20s DOES trigger 180
    expect(
      classifyCelebration([
        thrown('anna', 'S1'),
        thrown('anna', 'S1'),
        thrown('anna', 'S1'),
        thrown('anna', 'T20'),
        thrown('anna', 'T20'),
        thrown('anna', 'T20'),
      ]),
    ).toMatchObject({ kind: 'max180', points: 180 })
  })

  it('classifies outer bull (25) and bullseye (50)', () => {
    expect(classifyCelebration([thrown('anna', 'S25')])).toMatchObject({
      kind: 'bull',
      points: 25,
    })
    expect(classifyCelebration([thrown('anna', 'D25')])).toMatchObject({
      kind: 'bullseye',
      points: 50,
    })
  })
})
