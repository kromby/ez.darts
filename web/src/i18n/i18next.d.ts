import 'i18next'
import type draugar from './locales/draugar.is'
import type is from './locales/is'

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation'
    resources: {
      translation: typeof is
      draugar: typeof draugar
    }
  }
}
