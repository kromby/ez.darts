import { describe, expect, it } from 'vitest'
import {
  getTheme,
  initTheme,
  isChristmasSeason,
  resolveTheme,
  setTheme,
  themeStorageKey,
  toggleTheme,
} from './theme'

describe('isChristmasSeason', () => {
  it('is true from December 1 through January 7 inclusive', () => {
    expect(isChristmasSeason(new Date(2026, 10, 30))).toBe(false)
    expect(isChristmasSeason(new Date(2026, 11, 1))).toBe(true)
    expect(isChristmasSeason(new Date(2026, 11, 24))).toBe(true)
    expect(isChristmasSeason(new Date(2026, 11, 31))).toBe(true)
    expect(isChristmasSeason(new Date(2027, 0, 1))).toBe(true)
    expect(isChristmasSeason(new Date(2027, 0, 7))).toBe(true)
    expect(isChristmasSeason(new Date(2027, 0, 8))).toBe(false)
    expect(isChristmasSeason(new Date(2026, 6, 15))).toBe(false)
  })
})

describe('theme state and persistence', () => {
  const inSeason = new Date(2026, 11, 22)
  const afterSeason = new Date(2027, 0, 8)
  const summer = new Date(2026, 6, 15)

  it('auto-enables christmas theme during the season and turns off after', () => {
    expect(initTheme(inSeason)).toBe('christmas')
    expect(getTheme()).toBe('christmas')
    expect(document.documentElement.dataset.theme).toBe('christmas')

    expect(initTheme(afterSeason)).toBe('default')
    expect(getTheme()).toBe('default')
    expect(document.documentElement.dataset.theme).toBeUndefined()
  })

  it('remembers opting out during the season and clears override when re-enabled', () => {
    initTheme(inSeason)
    expect(toggleTheme(inSeason)).toBe('default')
    expect(localStorage.getItem(themeStorageKey)).toBe('default')
    expect(resolveTheme(inSeason)).toBe('default')
    expect(document.documentElement.dataset.theme).toBeUndefined()

    expect(toggleTheme(inSeason)).toBe('christmas')
    expect(localStorage.getItem(themeStorageKey)).toBeNull()
    expect(resolveTheme(afterSeason)).toBe('default')
  })

  it('remembers opting in outside the season and clears override when turned off', () => {
    initTheme(summer)
    expect(getTheme()).toBe('default')

    setTheme('christmas', summer)
    expect(localStorage.getItem(themeStorageKey)).toBe('christmas')
    expect(resolveTheme(summer)).toBe('christmas')
    expect(document.documentElement.dataset.theme).toBe('christmas')

    setTheme('default', summer)
    expect(localStorage.getItem(themeStorageKey)).toBeNull()
    expect(resolveTheme(inSeason)).toBe('christmas')
  })
})
