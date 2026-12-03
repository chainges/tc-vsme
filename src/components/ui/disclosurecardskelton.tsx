import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

interface DisclosureCardSkeletonProps {
	isComprehensive?: boolean
	className?: string
}

export function DisclosureCardSkeleton({ isComprehensive = false, className }: DisclosureCardSkeletonProps) {
	return (
		<Card
			className={cn(
				"flex h-18 w-full flex-row items-center gap-3.5",
				"rounded-xl px-4 py-0 shadow-none",
				"from-slate-200 via-slate-100 to-slate-200",
				"dark:from-slate-800 dark:via-slate-700 dark:to-slate-800",
				className,
			)}
			aria-hidden='true'
		>
			{/* Disclosure code */}
			<Skeleton className='disclosure-shimmer border border-border size-8 shrink-0 rounded-lg' />

			{/* Title and description */}
			<div className='min-w-0 flex-1 space-y-2'>
				<Skeleton className='disclosure-shimmer border border-border h-3.5 w-[45%] rounded-full' />

				<Skeleton className='disclosure-shimmer border border-border h-2.5 w-40 max-w-full rounded-full' />
			</div>

			{/* Volunteer badge */}
			{isComprehensive && (
				<Skeleton className='disclosure-shimmer border border-border h-5.5 w-19 shrink-0 rounded-full' />
			)}

			{/* Chevron */}
			<Skeleton className='disclosure-shimmer border border-border size-4 shrink-0 rounded-full' />
		</Card>
	)
}
