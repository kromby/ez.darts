import { useEffect, useRef, useState } from 'react'
import type { ThrownDart } from '../../engine/game'
import { classifyCelebration, type Celebration } from './celebration'

/**
 * Tracks newly thrown darts and returns the active celebration, if any.
 * Ignores darts already present on mount (resumed games), clears immediately
 * on undo, and auto-clears after the celebration's duration.
 */
export function useHitCelebration(
  darts: readonly ThrownDart[],
): Celebration | null {
  const [celebration, setCelebration] = useState<Celebration | null>(null)
  const prevCountRef = useRef(darts.length)
  const nextIdRef = useRef(0)

  useEffect(() => {
    const prevCount = prevCountRef.current
    prevCountRef.current = darts.length

    if (darts.length < prevCount) {
      setCelebration(null)
      return
    }
    if (darts.length === prevCount) return

    const match = classifyCelebration(darts)
    if (match) {
      nextIdRef.current += 1
      setCelebration({ ...match, id: nextIdRef.current })
    }
  }, [darts])

  useEffect(() => {
    if (!celebration) return undefined
    const timer = setTimeout(() => {
      setCelebration(null)
    }, celebration.durationMs)
    return () => clearTimeout(timer)
  }, [celebration])

  return celebration
}
