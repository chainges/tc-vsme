import { ChevronDown, Globe } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

export interface Language {
	code: string
	label: string
}

export interface LanguageSwitcherProps {
	languages: Language[]
	value?: string
	align?: 'start' | 'center' | 'end'
	variant?: 'outline' | 'ghost' | 'help'
	onChange?: (code: string) => void | Promise<void>
	className?: string
	showIcon?: boolean
	showCode?: boolean
}

export function LanguageSwitcher({
	languages,
	value = '',
	align = 'end',
	variant = 'outline',
	onChange,
	className,
	showIcon = false,
	showCode = false,
}: LanguageSwitcherProps) {
	const currentLanguage = languages.find((lang) => lang.code === value)
	const displayLabel =
		currentLanguage?.label || languages[0]?.label || 'Language'

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button
					variant={variant}
					size='sm'
					aria-label={`Select language, current language ${displayLabel}`}
					className={cn("gap-2", showIcon && "min-h-6 md:min-h-10 min-w-10 md:min-w-0", className)}
				>
					{showIcon ? <Globe className='size-3' /> : displayLabel}
					{showIcon && showCode && <span className='text-xs md:text-md'>{value.toUpperCase()}</span>}
					{!showIcon && <ChevronDown className='size-4' />}
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent className='bg-background' align={align}>
				{languages.map((language) => (
					<DropdownMenuItem
						key={language.code}
						onClick={() => onChange?.(language.code)}
						className={cn(
							"cursor-pointer text-xs md:text-md focus:bg-basic/15 text-prime focus:text-prime",
							value === language.code && "bg-basic/15",
						)}
					>
						{language.label}
					</DropdownMenuItem>
				))}
			</DropdownMenuContent>
		</DropdownMenu>
	)
}

export default LanguageSwitcher
