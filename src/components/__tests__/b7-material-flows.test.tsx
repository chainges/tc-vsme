import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useAppForm } from '@/hooks/tanstack-form'
import { B7ResourceUseCircularEconomyForm } from '../forms/b7-resource-use-circular-economy-form'

const testState = vi.hoisted(() => ({ empty: false, submitted: false }))

afterEach(() => {
	cleanup()
	testState.empty = false
	testState.submitted = false
})

vi.stubGlobal('ResizeObserver', class {
	observe() {}
	unobserve() {}
	disconnect() {}
})

vi.mock('@/hooks/use-form-submission', () => ({
	useFormSubmission: ({ defaultValues }: { defaultValues: Record<string, unknown> }) => {
		const form = useAppForm({
			defaultValues: {
				...defaultValues,
				significantMaterialFlows: true,
				annualMassFlows: testState.empty ? [] : [{ id: 'one', materialType: 'Steel', volume: 2, unit: 'tonn' }],
			},
		})
		return { form, status: testState.submitted ? 'submitted' : 'draft', isSaving: false, isLoading: false, saveDraft: vi.fn(), submit: vi.fn(), reopen: vi.fn() }
	},
}))

describe('B7 material flows', () => {
	it('keeps select field descriptions visible', () => {
		function SelectWithDescription() {
			const form = useAppForm({ defaultValues: { unit: 'kg' } })
			return (
				<form.AppField name='unit'>
					{(field) => <field.SelectField label='Unit' description='Select a unit' options={[{ value: 'kg', label: 'Kilograms' }]} />}
				</form.AppField>
			)
		}
		render(<SelectWithDescription />)
		expect(screen.getByText('Select a unit')).toBeTruthy()
	})

	it('does not add empty space beneath the material unit control', () => {
		render(<B7ResourceUseCircularEconomyForm />)
		const unit = screen.getByRole('combobox', { name: 'Unit' })
		expect(unit.closest('[data-slot="field"]')?.querySelector('[data-slot="field-content"]')).toBeNull()
	})

	it('adds a suggested or blank material from the empty state', () => {
		testState.empty = true
		render(<B7ResourceUseCircularEconomyForm />)
		expect(screen.getByText('No materials added yet')).toBeTruthy()
		fireEvent.click(screen.getByRole('button', { name: /Plastic/ }))
		expect((screen.getByLabelText('Material type') as HTMLInputElement).value).toBe('Plastic')
		fireEvent.click(screen.getByRole('button', { name: 'Remove material' }))
		expect(screen.getByText('No materials added yet')).toBeTruthy()
		fireEvent.click(screen.getByRole('button', { name: 'Add material type' }))
		expect((screen.getByLabelText('Material type') as HTMLInputElement).value).toBe('')
	})

	it('disables empty-state actions for submitted forms', () => {
		testState.empty = true
		testState.submitted = true
		render(<B7ResourceUseCircularEconomyForm />)
		expect((screen.getByRole('button', { name: 'Add material type' }) as HTMLButtonElement).disabled).toBe(true)
		expect((screen.getByRole('button', { name: /Plastic/ }) as HTMLButtonElement).disabled).toBe(true)
	})

	it('updates totals when material quantities change and rows are added or removed', () => {
		render(<B7ResourceUseCircularEconomyForm />)
		expect(screen.getAllByText('2 t')).toHaveLength(2)
		fireEvent.change(screen.getByLabelText('Annual mass flow'), { target: { value: '3' } })
		expect(screen.getAllByText('3 t')).toHaveLength(2)
		fireEvent.click(screen.getByRole('button', { name: 'Add material type' }))
		expect(screen.getByText('Materials tracked: 2')).toBeTruthy()
		fireEvent.click(screen.getAllByRole('button', { name: 'Remove material' })[0])
		expect(screen.getAllByText('0 t')).toHaveLength(2)
	})
})