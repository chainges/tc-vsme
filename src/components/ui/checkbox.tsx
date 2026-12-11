import * as CheckboxPrimitive from "@radix-ui/react-checkbox"
import { CheckIcon } from "lucide-react"

import { cn } from "@/lib/utils"

function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
		<CheckboxPrimitive.Root
			data-slot='checkbox'
			className={cn(
				// Base styles
				"peer size-4.5 shrink-0 rounded-[5px] border-[1.5px] transition-all",

				// Light mode
				"bg-white border-slate-400 text-white shadow-xs",
				"hover:border-teal-600",

				// Checked state
				"data-[state=checked]:bg-teal-600",
				"data-[state=checked]:border-teal-600",
				"data-[state=checked]:text-white",

				// Indeterminate state
				"data-[state=indeterminate]:bg-teal-600",
				"data-[state=indeterminate]:border-teal-600",
				"data-[state=indeterminate]:text-white",

				// Focus state
				"focus-visible:outline-none",
				"focus-visible:border-teal-600",
				"focus-visible:ring-4 focus-visible:ring-teal-600/15",

				// Error state
				"aria-invalid:border-red-600",
				"aria-invalid:ring-4 aria-invalid:ring-red-600/12",

				// Disabled state
				"disabled:bg-slate-100 disabled:border-slate-200",
				"disabled:cursor-not-allowed disabled:shadow-none",
				"disabled:opacity-50",

				// Dark mode
				"dark:bg-slate-800/40 dark:border-slate-600",
				"dark:hover:border-teal-400",

				// Dark mode checked state
				"dark:data-[state=checked]:bg-teal-600",
				"dark:data-[state=checked]:border-teal-600",

				// Dark mode indeterminate state
				"dark:data-[state=indeterminate]:bg-teal-600",
				"dark:data-[state=indeterminate]:border-teal-600",

				// Dark mode focus
				"dark:focus-visible:border-teal-400",
				"dark:focus-visible:ring-teal-400/20",

				// Dark mode error
				"dark:aria-invalid:border-red-400",
				"dark:aria-invalid:ring-red-400/20",

				// Dark mode disabled
				"dark:disabled:bg-transparent",
				"dark:disabled:border-slate-800",

				className,
			)}
			{...props}
		>
			<CheckboxPrimitive.Indicator
				data-slot='checkbox-indicator'
				className='grid place-content-center text-current transition-none'
			>
				<CheckIcon className='size-3.5' />
			</CheckboxPrimitive.Indicator>
		</CheckboxPrimitive.Root>
	)
}

export { Checkbox }
