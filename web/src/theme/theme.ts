export const themes = ['default', 'christmas'] as const

export type Theme = (typeof themes)[number]

export const themeStorageKey = 'ez.darts.theme'

export function isTheme(value: unknown): value is Theme {
  return themes.includes(value as Theme)
}

/** True from December 1 through January 7 (inclusive). */
export function isChristmasSeason(date: Date = new Date()): boolean {
  const month = date.getMonth()
  return month === 11 || (month === 0 && date.getDate() <= 7)
}

/** The automatic theme for a date when the user has not overridden it. */
export function defaultThemeForDate(date: Date = new Date()): Theme {
  return isChristmasSeason(date) ? 'christmas' : 'default'
}

/** The explicit theme override saved on this device, if any. */
export function getStoredTheme(): Theme | null {
  try {
    const stored = localStorage.getItem(themeStorageKey)
    return isTheme(stored) ? stored : null
  } catch {
    return null
  }
}

/**
 * Remembers the user's choice on this device. Choosing the current seasonal
 * default clears any saved override so future seasonal transitions still run
 * automatically.
 */
export function storeTheme(theme: Theme, date: Date = new Date()): void {
  try {
    if (theme === defaultThemeForDate(date)) {
      localStorage.removeItem(themeStorageKey)
    } else {
      localStorage.setItem(themeStorageKey, theme)
    }
  } catch {
    // Storage can be unavailable (private mode, blocked site data).
  }
}

export function resolveTheme(date: Date = new Date()): Theme {
  return getStoredTheme() ?? defaultThemeForDate(date)
}

type Listener = () => void

const listeners = new Set<Listener>()
let currentTheme: Theme = 'default'

function applyTheme(theme: Theme): void {
  if (typeof document === 'undefined') return
  if (theme === 'christmas') {
    document.documentElement.dataset.theme = 'christmas'
  } else {
    delete document.documentElement.dataset.theme
  }
}

function notify(): void {
  for (const listener of listeners) listener()
}

/** Resolves and applies the initial theme from storage and the calendar date. */
export function initTheme(date: Date = new Date()): Theme {
  currentTheme = resolveTheme(date)
  applyTheme(currentTheme)
  notify()
  return currentTheme
}

export function getTheme(): Theme {
  return currentTheme
}

export function setTheme(theme: Theme, date: Date = new Date()): void {
  storeTheme(theme, date)
  currentTheme = theme
  applyTheme(theme)
  notify()
}

export function toggleTheme(date: Date = new Date()): Theme {
  const next: Theme = currentTheme === 'christmas' ? 'default' : 'christmas'
  setTheme(next, date)
  return next
}

export function subscribeTheme(listener: Listener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
