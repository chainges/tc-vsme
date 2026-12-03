import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import XbrlGenerationProgress from '../XbrlGenerationProgress'

afterEach(cleanup)

describe('XbrlGenerationProgress', () => {
	it.each(['Hide', 'Close XBRL report card'])('closes the progress content with %s', async (name) => {
		render(<XbrlGenerationProgress generationStatus='processing' isGenerating onClose={vi.fn()} />)
		fireEvent.click(screen.getByRole('button', { name: 'XBRL generation status: processing' }))
		expect(screen.getByRole('heading', { name: 'Generating XBRL report' })).toBeTruthy()
		fireEvent.click(screen.getByRole('button', { name }))
		await waitFor(() => expect(screen.queryByRole('heading', { name: 'Generating XBRL report' })).toBeNull())
		expect(screen.getByRole('button', { name: 'XBRL generation status: processing' })).toBeTruthy()
	})
})