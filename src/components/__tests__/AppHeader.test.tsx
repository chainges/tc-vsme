import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppHeader } from '../AppHeader'

afterEach(cleanup)

vi.mock('@clerk/tanstack-react-start', () => ({
	UserButton: () => <div data-testid="user-button" />,
}))
vi.mock('@tanstack/react-router', () => ({
	Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
		<a href={to}>{children}</a>
	),
}))
vi.mock('@/components/ui/sidebar', () => ({
	SidebarTrigger: () => <button type="button">Toggle sidebar</button>,
}))
vi.mock('@/components/LanguageSwitcher', () => ({
	LanguageSwitcher: () => <div>Language</div>,
}))
vi.mock('@/components/ThemeSwitcher', () => ({
	ThemeSwitcher: () => <div>Theme</div>,
}))
vi.mock('@/paraglide/runtime', () => ({
	getLocale: () => 'en',
	setLocale: vi.fn(),
}))
vi.mock('@/components/XbrlGenerationProgress', () => ({
	default: ({
		generationStatus,
		onViewResult,
	}: {
		generationStatus: string
		onViewResult: () => void
	}) => (
		<button type="button" onClick={onViewResult}>
			{generationStatus}
		</button>
	),
}))

describe('AppHeader', () => {
	it('shows navigation, branding and account controls', () => {
		render(<AppHeader pathname="/app/environmental" onViewResult={() => {}} />)
		expect(
			screen.getByRole('navigation', { name: 'breadcrumb' }).textContent,
		).toContain('Environmental')
		expect(
			screen.getByRole('link', { name: /TC-VSME/i }).getAttribute('href'),
		).toBe('/app')
		expect(screen.getByTestId('user-button')).toBeTruthy()
	})

	it.each(['completed', 'failed'] as const)('hides report progress when %s', (status) => {
		const { rerender } = render(<AppHeader pathname="/app" reportStatus="processing" onViewResult={vi.fn()} />)
		expect(screen.getByRole('button', { name: 'processing' })).toBeTruthy()
		rerender(<AppHeader pathname="/app" reportStatus={status} onViewResult={vi.fn()} />)
		expect(screen.queryByRole('button', { name: status })).toBeNull()
	})

	it('shows the report loading error', () => {
		render(<AppHeader pathname="/app" reportError onViewResult={() => {}} />)
		expect(screen.getByLabelText('Unable to load report status')).toBeTruthy()
	})
})
