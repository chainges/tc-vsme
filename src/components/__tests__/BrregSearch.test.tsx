import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { BrregSearch } from '../BrregSearch'

vi.mock('@/hooks/use-debounce', () => ({
	useDebounce: (value: string) => value,
}))

afterEach(() => {
	vi.unstubAllGlobals()
})

it('keeps the latest registry search results when requests finish out of order', async () => {
	let resolveFirst: (value: unknown) => void = () => {}
	const first = new Promise((resolve) => {
		resolveFirst = resolve
	})
	const fetchMock = vi
		.fn()
		.mockReturnValueOnce(first)
		.mockResolvedValueOnce({
			ok: true,
			json: async () => ({
				_embedded: {
					enheter: [{ organisasjonsnummer: '123456789', navn: 'New result' }],
				},
			}),
		})
	vi.stubGlobal('fetch', fetchMock)

	render(<BrregSearch onSelect={vi.fn()} />)
	const input = screen.getByLabelText('Search organization')
	fireEvent.change(input, { target: { value: 'Old' } })
	fireEvent.change(input, { target: { value: 'New' } })
	await screen.findByText('New result')
	resolveFirst({
		ok: true,
		json: async () => ({
			_embedded: {
				enheter: [{ organisasjonsnummer: '987654321', navn: 'Old result' }],
			},
		}),
	})
	await waitFor(() => expect(screen.queryByText('Old result')).toBeNull())
	expect(screen.getByText('New result')).toBeTruthy()
})
