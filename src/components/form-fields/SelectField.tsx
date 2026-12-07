import {
	Field,
	FieldContent,
	FieldDescription,
	FieldError,
	FieldLabel,
} from '@/components/ui/field'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select'
import { useFieldContext } from '@/hooks/form-context'
import { fieldStyles } from '@/lib/styles/input'
import { cn } from '@/lib/utils'

interface SelectFieldProps {
	label: string
	description?: string
	placeholder?: string
	disabled?: boolean
	options: Array<{ label: string; value: string }>
	orientation?: 'horizontal' | 'vertical' | 'responsive'
}

export function SelectField({
	label,
	description,
	placeholder = 'Select',
	disabled,
	options,
	orientation = 'vertical',
}: SelectFieldProps) {
	const field = useFieldContext<string>()
	const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid

	return (
		<Field orientation={orientation} data-invalid={isInvalid}>
			<FieldLabel htmlFor={field.name}>{label}</FieldLabel>
			<Select name={field.name} value={field.state.value} onValueChange={field.handleChange} disabled={disabled}>
				<SelectTrigger
					className={cn(fieldStyles)}
					id={field.name}
					aria-invalid={isInvalid}
				>
					<SelectValue placeholder={placeholder} />
				</SelectTrigger>
				<SelectContent className='border-border bg-card shadow-2xl'>
					{options.map((option) => (
						<SelectItem
							className={cn(
								"cursor-pointer rounded-md border border-transparent",
								"transition-colors duration-150",

								// Hover / keyboard navigation
								"data-highlighted:bg-success/5",
								"data-highlighted:text-prime",

								// Selected item
								"data-[state=checked]:bg-success/[0.2]",
								"data-[state=checked]:text-prime",
								"[&_svg]:text-teal",
							)}
							key={option.value}
							value={option.value}
						>
							{option.label}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
			{(description || isInvalid) && (
				<FieldContent>
					{description && <FieldDescription>{description}</FieldDescription>}
					{isInvalid && <FieldError errors={field.state.meta.errors} />}
				</FieldContent>
			)}
		</Field>
	)
}
