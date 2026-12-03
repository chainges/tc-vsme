import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

interface DashboardChartSkeletonProps {
	className?: string
}

export function DashboardChartSkeleton({ className }: DashboardChartSkeletonProps) {
	return (
		<Card
			className={cn(
				"flex h-60 w-full flex-col gap-0  from-slate-200 via-slate-100 to-slate-200",
				"rounded-xl p-6 shadow-none ",

				"dark:from-slate-800 dark:via-slate-700 dark:to-slate-800",
				className,
			)}
			aria-hidden='true'
		>
			{/* Chart title */}
			<Skeleton className='disclosure-shimmer border border-border h-4 w-48 max-w-full rounded-full' />

			<div className='mt-8 flex min-h-0 flex-1 gap-3'>
				{/* Y-axis labels */}
				<div className='flex w-9 shrink-0 flex-col justify-between pb-10'>
					{Array.from({ length: 5 }).map((_, index) => (
						<Skeleton key={index} className='disclosure-shimmer border border-border h-2.5 w-6 rounded-full' />
					))}
				</div>

				{/* Chart area */}
				<div className='flex min-w-0 flex-1 flex-col'>
					<div className='relative flex-1 border-b border-border'>
						{/* Horizontal grid lines */}
						<div className='absolute inset-0 flex flex-col justify-between'>
							{Array.from({ length: 5 }).map((_, index) => (
								<div key={index} className='w-full border-t border-dashed border-border' />
							))}
						</div>

						{/* Chart bars */}
						<div className='relative grid h-full grid-cols-3 items-end justify-items-center'>
							{[45, 70, 90].map((height, index) => (
								<Skeleton
									key={index}
									style={{ height: `${height}%` }}
									className='disclosure-shimmer border border-border w-1/2 max-w-20 rounded-t-md rounded-b-none'
								/>
							))}
						</div>
					</div>

					{/* X-axis labels */}
					<div className='grid h-10 grid-cols-3 items-center justify-items-center'>
						{Array.from({ length: 3 }).map((_, index) => (
							<Skeleton key={index} className='disclosure-shimmer border border-border h-3 w-9 rounded-full' />
						))}
					</div>
				</div>
			</div>
		</Card>
	)
}
