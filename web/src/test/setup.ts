import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach } from 'vitest'
import i18n from '../i18n'
import { defaultLanguage } from '../i18n/languages'
import { initTheme } from '../theme/theme'

beforeEach(() => {
  initTheme()
})

afterEach(async () => {
  cleanup()
  await i18n.changeLanguage(defaultLanguage)
  localStorage.clear()
  initTheme()
})
