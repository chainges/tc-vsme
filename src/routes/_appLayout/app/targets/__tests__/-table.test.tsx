import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { EmissionRow } from '../-schemas'
import { EmissionsTable } from '../-table'

afterEach(cleanup)

describe('EmissionsTable', () => {
	it('shows base and target years with changes from the base total', () => {
		const data: EmissionRow[] = [
			{ year: 2025, scope1: 456, scope2: 678, scope3: 0, total: 1134, isBaseYear: true },
			{ year: 2028, scope1: 273.6, scope2: 406.8, scope3: 0, total: 680.4, isTargetYear: true },
		]
		render(<EmissionsTable data={data} />)

		const rows = screen.getAllByRole('row')
		expect(within(rows[1]).getByText('Base')).toBeTruthy()
		expect(within(rows[1]).getByText('1,134.0')).toBeTruthy()
		expect(within(rows[2]).getByText('Target')).toBeTruthy()
		expect(within(rows[2]).getByText('680.4')).toBeTruthy()
		expect(within(rows[2]).getAllByText('-40.0%').length).toBeGreaterThan(0)
	})

	it('does not calculate percentages when the base total is zero', () => {
		const data: EmissionRow[] = [
			{ year: 2025, scope1: 0, scope2: 0, scope3: 0, total: 0, isBaseYear: true },
			{ year: 2028, scope1: 1, scope2: 0, scope3: 0, total: 1, isTargetYear: true },
		]
		render(<EmissionsTable data={data} />)
		expect(screen.queryByText(/Infinity|NaN/)).toBeNull()
		expect(within(screen.getAllByRole('row')[2]).getAllByText('—').length).toBeGreaterThan(0)
	})
})