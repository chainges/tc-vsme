import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import en from '../../../../messages/en.json'
import no from '../../../../messages/no.json'
import SpinnerBars from '../Spiner'

vi.mock('@/paraglide/messages', () => ({
	m: { loading_workspace: () => 'Loading your workspace...' },
}))

describe('SpinnerBars', () => {
	it('centers a translated status below three taller teal bars', () => {
		render(<SpinnerBars />)

		const status = screen.getByRole('status')
		expect(status.textContent).toContain('Loading your workspace...')
		expect(status.className).toContain('items-center')
		const bars = status.querySelectorAll('[aria-hidden="true"] > span')
		expect(bars).toHaveLength(3)
		for (const bar of bars) {
			expect(bar.className).toContain('h-8')
			expect(bar.className).toContain('bg-teal-')
		}
	})

	it('provides English and Norwegian loading messages', () => {
		expect(en.loading_workspace).toBe('Loading your workspace...')
		expect(no.loading_workspace).toBe('Laster arbeidsområdet ditt...')
	})
})