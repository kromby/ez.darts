import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach } from 'vitest'
import i18n from '../i18n'
import { defaultLanguage } from '../i18n/languages'
import { initTheme } from '../theme/theme'

// jsdom has <dialog> but can't open one as a modal yet.
HTMLDialogElement.prototype.showModal ??= function showModal() {
  this.open = true
}
HTMLDialogElement.prototype.close ??= function close() {
  this.open = false
}

beforeEach(() => {
  initTheme()
})

afterEach(async () => {
  cleanup()
  await i18n.changeLanguage(defaultLanguage)
  localStorage.clear()
  initTheme()
})
