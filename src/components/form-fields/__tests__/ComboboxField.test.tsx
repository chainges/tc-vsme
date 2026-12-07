import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useFieldContext } from '@/hooks/form-context'
import { ComboboxField } from '../ComboboxField'

vi.mock('@/hooks/form-context', () => ({ useFieldContext: vi.fn() }))

vi.mock('@/components/ui/popover', () => ({
	Popover: ({ children }: React.PropsWithChildren) => <div>{children}</div>,
	PopoverTrigger: ({ children }: React.PropsWithChildren) => children,
	PopoverContent: ({ children, className }: React.PropsWithChildren<{ className?: string }>) => <div data-testid="popover" className={className}>{children}</div>,
}))

vi.mock('@/components/ui/command', () => ({
	Command: ({ children, className }: React.PropsWithChildren<{ className?: string }>) => <div data-testid="command" className={className}>{children}</div>,
	CommandList: ({ children }: React.PropsWithChildren) => <div>{children}</div>,
	CommandGroup: ({ children }: React.PropsWithChildren) => <div>{children}</div>,
	CommandInput: ({ value, onValueChange }: { value: string; onValueChange: (value: string) => void }) => <input aria-label="Search" value={value} onChange={(event) => onValueChange(event.target.value)} />,
	CommandEmpty: () => null,
	CommandItem: ({ children, className }: React.PropsWithChildren<{ className?: string }>) => <div role="option" tabIndex={-1} className={className}>{children}</div>,
}))

afterEach(cleanup)

describe('ComboboxField', () => {
	it('uses background and border tokens and highlights focused options', () => {
		vi.mocked(useFieldContext).mockReturnValue({
			name: 'title',
			state: { value: '', meta: { isTouched: false, isValid: true, errors: [] } },
			handleChange: vi.fn(),
		} as unknown as ReturnType<typeof useFieldContext>)

		render(<ComboboxField label="Title" options={['Manager']} />)
		expect(screen.getByRole('combobox').className).toContain('border-border')
		expect(screen.getByRole('combobox').className).toContain('bg-background')
		expect(screen.getByTestId('popover').className).toContain('border-border')
		expect(screen.getByTestId('command').className).toContain('bg-background')
		expect(screen.getByRole('option', { name: 'Manager' }).className).toContain('data-[selected=true]:bg-success/35')

		fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'Custom' } })
		expect(screen.getByRole('option', { name: 'Add "Custom"' }).className).toContain('data-[selected=true]:bg-success/35')
	})
})