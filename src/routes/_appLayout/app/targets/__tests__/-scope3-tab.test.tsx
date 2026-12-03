import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useAppForm } from '@/hooks/tanstack-form'
import { Scope3Tab } from '../-scope3-tab'

afterEach(cleanup)

function TestScope3Tab() {
	const form = useAppForm({
		defaultValues: {
			targetReduction: 40,
			targetAbsolute: 30,
			longTermTargetReduction: 60,
			longTermTargetAbsolute: 20,
			...Object.fromEntries(
				Array.from({ length: 15 }, (_, index) => [
					`targetCategory${index + 1}`,
					index === 0 ? 30 : 0,
				]),
			),
			...Object.fromEntries(
				Array.from({ length: 15 }, (_, index) => [`ltCategory${index + 1}`, 0]),
			),
		},
		onSubmit: vi.fn(),
	})
	return (
		<Scope3Tab
			scope3Form={form as never}
			isSavingScope3={false}
			existingTargets={{
				baseYear: 2025,
				targetYear: 2030,
				longTermTargetYear: 2040,
				projections: [
					{ year: 2025, scope1: 0, scope2: 0, scope3: 50, total: 50 },
				],
			}}
			baseScope3Value={50}
			baseYearEmissionsData={null}
			onGoToMain={vi.fn()}
		/>
	)
}

describe('Scope3Tab', () => {
	it('groups category inputs and updates the allocation summary', () => {
		render(<TestScope3Tab />)
		expect(screen.getByText('Upstream · 1–8')).toBeTruthy()
		expect(screen.getByText('Downstream · 9–15')).toBeTruthy()
		expect(screen.getByText('1 of 15 set')).toBeTruthy()
		expect(screen.getByText('30 of 30 tCO₂e allocated')).toBeTruthy()

		fireEvent.change(
			screen.getByRole('spinbutton', {
				name: 'Capital goods target emissions',
			}),
			{ target: { value: '5' } },
		)
		expect(screen.getByText('2 of 15 set')).toBeTruthy()
		expect(screen.getByText('35 of 30 tCO₂e allocated')).toBeTruthy()
		fireEvent.blur(
			screen.getByRole('spinbutton', {
				name: 'Capital goods target emissions',
			}),
		)
		expect(screen.getByText('35 of 35 tCO₂e allocated')).toBeTruthy()
		expect(
			screen.getByRole('spinbutton', {
				name: 'Capital goods long-term target emissions',
			}),
		).toBeTruthy()
		const reduction = screen.getByRole('spinbutton', {
			name: 'Overall reduction',
		}) as HTMLInputElement
		fireEvent.change(reduction, { target: { value: '39.89' } })
		expect(reduction.checkValidity()).toBe(true)
	})
})
