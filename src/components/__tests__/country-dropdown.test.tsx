import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useFieldContext } from '@/hooks/form-context'
import { CountryField } from '../form-fields/CountryField'
import { type Country, CountryDropdown, normalizeCountryCode } from '../form-fields/country-dropdown'

vi.mock('@/hooks/form-context', () => ({ useFieldContext: vi.fn() }))

vi.mock('country-data-list', () => ({
	countries: { all: [
		{ alpha2: 'NO', alpha3: 'NOR', name: 'Norway', emoji: 'flag', status: 'assigned', ioc: 'NOR' },
		{ alpha2: 'SE', alpha3: 'SWE', name: 'Sweden', emoji: 'flag', status: 'assigned', ioc: 'SWE' },
	] },
}))

vi.mock('@/components/ui/popover', () => ({
	Popover: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
	PopoverTrigger: ({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => <button {...props}>{children}</button>,
	PopoverContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}))

vi.mock('@/components/ui/command', () => ({
	Command: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
	CommandList: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
	CommandGroup: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
	CommandInput: () => <input />,
	CommandEmpty: () => null,
	CommandItem: ({ children, onSelect }: { children: React.ReactNode; onSelect: () => void }) => <button type='button' onClick={onSelect}>{children}</button>,
}))

afterEach(cleanup)

describe('CountryDropdown', () => {
	it('displays an alpha-2 value and tracks changes to it', () => {
		const { rerender } = render(<CountryDropdown defaultValue='NO' />)
		expect(screen.getAllByRole('button', { name: /Norway/i })).toHaveLength(2)
		rerender(<CountryDropdown defaultValue='SE' />)
		expect(screen.getAllByRole('button', { name: /Sweden/i })).toHaveLength(2)
	})

	it('displays and normalizes legacy alpha-3 codes', () => {
		render(<CountryDropdown defaultValue='NOR' />)
		expect(screen.getAllByRole('button', { name: /Norway/i })).toHaveLength(2)
		expect(normalizeCountryCode('NOR')).toBe('NO')
		expect(normalizeCountryCode('NO')).toBe('NO')
	})

	it('keeps the selected country visible and returns its alpha-2 code', () => {
		const onChange = vi.fn()
		function ControlledDropdown() {
			const [value, setValue] = useState('NO')
			return <CountryDropdown defaultValue={value} onChange={(country: Country) => {
				onChange(country.alpha2)
				setValue(country.alpha2)
			}} />
		}
		render(<ControlledDropdown />)
		fireEvent.click(screen.getAllByRole('button', { name: /Sweden/i })[0])
		expect(onChange).toHaveBeenCalledWith('SE')
		expect(screen.getAllByRole('button', { name: /Sweden/i })).toHaveLength(2)
	})

	it('writes the selected alpha-2 code to the form field', () => {
		const handleChange = vi.fn()
		vi.mocked(useFieldContext).mockReturnValue({
			name: 'country',
			state: { value: 'NO', meta: { isTouched: false, isValid: true, errors: [] } },
			handleChange,
		} as unknown as ReturnType<typeof useFieldContext>)
		render(<CountryField label='Country' />)
		fireEvent.click(screen.getByRole('button', { name: /Sweden/i }))
		expect(handleChange).toHaveBeenCalledWith('SE')
	})
})