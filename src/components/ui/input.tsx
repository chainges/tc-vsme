import type * as React from 'react'
import { fieldStyles } from '@/lib/styles/input'
import { cn } from '@/lib/utils'

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
	return (
		<input
			type={type}
			data-slot='input'
			className={cn(
				"h-9.5 w-full rounded-lg border px-3 text-sm outline-none transition",

				fieldStyles,

				className,
			)}
			{...props}
		/>
	)
}

export { Input }
