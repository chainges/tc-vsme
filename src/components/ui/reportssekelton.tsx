import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

interface ReportRowSkeletonProps {
	className?: string
}

export function ReportRowSkeleton({ className }: ReportRowSkeletonProps) {
	return (
		<div
			className={cn(
				"grid min-h-[73px] grid-cols-[minmax(0,1fr)_auto]",
				"items-center gap-4 border-b border-border px-4 py-4",
				"md:grid-cols-[minmax(0,1fr)_100px_140px_auto]",
				"lg:grid-cols-[minmax(0,1fr)_120px_240px_auto]",
				className,
			)}
			aria-hidden='true'
		>
			{/* File icon, filename and status */}
			<div className='flex min-w-0 items-center gap-3'>
				<Skeleton className='disclosure-shimmer border border-border size-9 shrink-0 rounded-lg' />

				<div className='min-w-0 flex-1 space-y-2'>
					<Skeleton className='disclosure-shimmer border border-border h-3.5 w-[80%] max-w-[560px] rounded-full' />

					<Skeleton className='disclosure-shimmer border border-border h-2.5 w-28 rounded-full' />
				</div>
			</div>

			{/* File type */}
			<div className='hidden md:block'>
				<Skeleton className='disclosure-shimmer border border-border h-3 w-9 rounded-full' />
			</div>

			{/* Created date */}
			<div className='hidden md:block'>
				<Skeleton className='disclosure-shimmer border border-border h-3 w-20 rounded-full' />
			</div>

			{/* Download button */}
			<div className='flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-md border border-border md:w-[106px]'>
				<Skeleton className='disclosure-shimmer border border-border size-3.5 rounded-sm' />

				<Skeleton className='disclosure-shimmer border border-border hidden h-3 w-14 rounded-full md:block' />
			</div>
		</div>
	)
}
