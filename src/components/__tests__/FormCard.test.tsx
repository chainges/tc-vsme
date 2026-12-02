import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FormCard } from '@/components/ui/expandable-card-simple'

afterEach(cleanup)

describe('FormCard', () => {
	it('toggles from the header and keeps help independent', () => {
		const onHelp = vi.fn()
		render(
			<FormCard
				title='Sustainability initiatives'
				status='not_started'
				updatedDate='Never'
				contributor={{ name: 'Unknown' }}
				toolTip=''
				code='B2'
				buttonText='Help'
				onClick={onHelp}
			>
				<input aria-label='Form input' />
			</FormCard>,
		)

		const toggle = screen.getByRole('button', { name: 'Sustainability initiatives' })
		expect(toggle.getAttribute('aria-expanded')).toBe('false')
		fireEvent.click(screen.getByRole('button', { name: 'Help' }))
		expect(onHelp).toHaveBeenCalledOnce()
		expect(toggle.getAttribute('aria-expanded')).toBe('false')
		fireEvent.click(toggle)
		expect(toggle.getAttribute('aria-expanded')).toBe('true')
		fireEvent.click(screen.getByLabelText('Form input'))
		expect(toggle.getAttribute('aria-expanded')).toBe('true')
		fireEvent.click(screen.getByRole('button', { name: 'Help' }))
		expect(onHelp).toHaveBeenCalledTimes(2)
		expect(toggle.getAttribute('aria-expanded')).toBe('true')
		fireEvent.click(toggle)
		expect(toggle.getAttribute('aria-expanded')).toBe('false')
	})
})