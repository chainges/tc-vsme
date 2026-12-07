import { cn } from '@/lib/utils'

export const fieldStyles = cn(
	// Light mode
	'bg-white border-slate-300 text-slate-900',
	'placeholder:text-slate-400 shadow-xs',
	'hover:border-slate-400',

	// Focus state
	'focus:border-teal-600 focus:ring-4 focus:ring-teal-600/15',

	// Error state
	'aria-invalid:border-red-600',
	'aria-invalid:ring-4 aria-invalid:ring-red-600/12',

	// Disabled state
	'disabled:bg-slate-100 disabled:border-slate-200',
	'disabled:text-slate-400 disabled:shadow-none',
	'disabled:cursor-not-allowed',

	// Dark mode
	'dark:bg-slate-800/40 dark:border-slate-700',
	'dark:text-slate-100 dark:placeholder:text-slate-500',
	'dark:hover:border-slate-600',

	// Dark mode focus
	'dark:focus:border-teal-400',
	'dark:focus:ring-teal-400/20',

	// Dark mode error
	'dark:aria-invalid:border-red-400',
	'dark:aria-invalid:ring-red-400/15',

	// Dark mode disabled
	'dark:disabled:bg-transparent',
	'dark:disabled:border-slate-800',
	'dark:disabled:text-slate-500',
)