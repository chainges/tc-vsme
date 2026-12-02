import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

export function FormPageHeader({
	title,
	description,
	startedCount,
	totalCount,
}: {
	title: string
	description: string
	startedCount: number
	totalCount: number
}) {
	return (
		<div className='mb-3 flex flex-col md:flex-row items-start justify-between gap-2 md:gap-4'>
			<div>
				<h1 className='flex items-center gap-2.5 text-xl font-semibold text-prime lg:text-2xl'>{title}</h1>
				<p className='mt-1 text-sm text-mute'>{description}</p>
			</div>
			<div className='md:text-md w-full md:w-44 shrink-0 flex-col gap-1.5 text-right text-xs text-mute'>
				<span>
					<strong>{startedCount}</strong> of <span>{totalCount}</span> started
				</span>
				<Progress value={totalCount ? (startedCount / totalCount) * 100 : 0} className='h-1.5' />
			</div>
		</div>
	)
}

export function SectionLabel({
	label,
	count,
	dotClassName,
	className,
}: {
	label: string
	count: number
	dotClassName: string
	className?: string
}) {
	return (
		<div className={cn('flex items-center gap-2 text-xs font-medium text-muted-foreground', className)}>
			<span className={cn('size-1.5 rounded-full', dotClassName)} />
			{label}
			<span className='rounded bg-muted px-1.5 py-0.5 text-foreground'>{count}</span>
		</div>
	)
}
