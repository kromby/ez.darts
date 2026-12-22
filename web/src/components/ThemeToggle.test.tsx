import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import i18n from '../i18n'
import { setTheme } from '../theme/theme'
import ChristmasDecor from './ChristmasDecor/ChristmasDecor'
import ThemeToggle from './ThemeToggle'

describe('ThemeToggle and ChristmasDecor', () => {
  it('toggles the christmas theme and mounts or unmounts the christmas lights', async () => {
    const user = userEvent.setup()
    setTheme('default')

    render(
      <>
        <ChristmasDecor />
        <ThemeToggle />
      </>,
    )

    const button = screen.getByRole('button', { name: 'Jólaþema' })
    expect(button).toHaveAttribute('aria-pressed', 'false')
    expect(screen.queryByTestId('christmas-lights')).not.toBeInTheDocument()

    await user.click(button)
    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(document.documentElement.dataset.theme).toBe('christmas')
    expect(screen.getByTestId('christmas-lights')).toBeInTheDocument()

    await user.click(button)
    expect(button).toHaveAttribute('aria-pressed', 'false')
    expect(document.documentElement.dataset.theme).toBeUndefined()
    expect(screen.queryByTestId('christmas-lights')).not.toBeInTheDocument()
  })

  it('shows the localized label in the game menu variant', async () => {
    await i18n.changeLanguage('en')
    setTheme('christmas')

    render(<ThemeToggle variant="menu" />)

    const button = screen.getByRole('button', { name: 'Christmas theme' })
    expect(button).toHaveAttribute('aria-pressed', 'true')
  })
})
