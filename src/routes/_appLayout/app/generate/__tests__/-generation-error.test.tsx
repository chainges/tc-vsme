import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { reportStore } from '@/lib/report/report-store'
import { Route } from '../index'

const { createReport, generateXbrl } = vi.hoisted(() => ({
	createReport: vi.fn(),
	generateXbrl: vi.fn(),
}))

vi.mock('@tanstack/react-router', () => ({
	createFileRoute: () => (options: unknown) => ({ options }),
	Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}))
vi.mock('convex/react', () => ({
	useMutation: () => createReport,
	useQuery: () => ({ modules: [], canGenerate: true }),
}))
vi.mock('@/hooks/use-org-guard', () => ({ useOrgGuard: () => ({ skipQuery: false }) }))
vi.mock('@/lib/report/generate-xbrl', () => ({ generateXbrl }))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

beforeEach(() => {
	reportStore.setState(() => ({ reportId: null }))
	createReport.mockReset().mockResolvedValue({ reportId: 'report-1' })
	generateXbrl.mockReset()
})

afterEach(cleanup)

function renderPage() {
	const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
	const Component = Route.options.component
	if (!Component) throw new Error('Missing report readiness component')
	render(<QueryClientProvider client={client}><Component /></QueryClientProvider>)
	fireEvent.click(screen.getByRole('button', { name: /generate xbrl report/i }))
}

describe('report generation status', () => {
	it('clears the header report when the API call rejects', async () => {
		generateXbrl.mockRejectedValue(new Error('Network error'))
		renderPage()
		await waitFor(() => expect(generateXbrl).toHaveBeenCalled())
		await waitFor(() => expect(reportStore.state.reportId).toBeNull())
	})

	it.each([
		{ status: 'error', message: 'Service unavailable' },
		{ status: 'not_ready', missing: ['B1'] },
	])('clears the header report for a $status response', async (result) => {
		generateXbrl.mockResolvedValue(result)
		renderPage()
		await waitFor(() => expect(generateXbrl).toHaveBeenCalled())
		await waitFor(() => expect(reportStore.state.reportId).toBeNull())
	})

	it('keeps the header report for successful generation', async () => {
		generateXbrl.mockResolvedValue({ status: 'ok', body: '' })
		renderPage()
		await waitFor(() => expect(generateXbrl).toHaveBeenCalled())
		await waitFor(() => expect(reportStore.state.reportId).toBe('report-1'))
	})
})