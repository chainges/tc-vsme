import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { Card } from './card'
import { DashboardChartSkeleton } from './dashboardsekelton'
import { DisclosureCardSkeleton } from './disclosurecardskelton'
import { ReportRowSkeleton } from './reportssekelton'

type LoadingSkeletonProps = {
	count?: number
	variant?: 'form' | 'cards' | 'readiness' | 'reports' | 'dashboard' | 'section'
}

const DashboardSkeleton = () => {
	return(
		<div className="space-y-4 mt-10">

		<div className="grid grid-cols-4 gap-4">
			<Skeleton className='h-60 w-85' />
			<Skeleton className='h-60 w-85' />
			<Skeleton className='h-60 w-85' />
			<Skeleton className='h-60 w-85' />
		</div>

		<Skeleton className='h-100 w-2/5' />
		</div>
	)
}

function SectionCardSkeleton({ modules }: { modules: number }) {
	return (
		<Card className='flex min-h-[250px] flex-col justify-between gap-6 rounded-xl from-slate-200 via-slate-100 to-slate-200 dark:from-slate-800 dark:via-slate-700 dark:to-slate-800'>
			{/* Header */}
			<div className='flex items-center gap-2.5'>
				<Skeleton className='disclosure-shimmer rounded-lg border border-border' />

				<div className='flex flex-1 flex-col gap-2'>
					<Skeleton className='h-3.5 w-40 disclosure-shimmer border border-border' />

					<Skeleton className='h-3 w-52 max-w-full disclosure-shimmer border border-border' />
				</div>

				<Skeleton className='size-5 shrink-0 rounded-full disclosure-shimmer border border-border' />
			</div>

			{/* Module badges */}
			<div className='flex flex-wrap gap-1.5'>
				{Array.from({ length: modules }).map((_, index) => (
					<div
						key={index}
						className='flex h-[26px] w-[72px] items-center justify-center gap-1.5 rounded-lg border border-slate-200/70 bg-slate-100 dark:border-slate-800/60 dark:bg-slate-800/30'
					>
						<Skeleton className='size-3 rounded-sm disclosure-shimmer border border-border' />

						<Skeleton className='h-2.5 w-4 disclosure-shimmer border border-border' />

						<Skeleton className='size-2.5 rounded-full disclosure-shimmer border border-border' />
					</div>
				))}
			</div>

			{/* Action button */}
			<div className='flex items-center gap-2 px-2.5'>
				<Skeleton className='h-3.5 w-28 disclosure-shimmer border border-border' />

				<Skeleton className='size-3.5 rounded-sm disclosure-shimmer border border-border' />
			</div>
		</Card>
	)
}


export function LoadingSkeleton({ count = 1, variant = 'form' }: LoadingSkeletonProps) {

	if(variant === "cards") {
		return Array.from({ length: count }, (_, index) => `loading-${index}`).map((item) => (
			<div key={item} data-loading-item>
				<DisclosureCardSkeleton />
			</div>
		))
	}

	if(variant === "section") {
		return (
			<div className='mt-5 grid gap-3 sm:grid-cols-2'>
				{Array.from({ length: count }, (_, index) => `loading-${index}`).map((item) => (
					<div key={item} data-loading-item>
						<SectionCardSkeleton modules={3} />
					</div>
				))}
			</div>
		)
	}

	if(variant === "dashboard"){
		return (
		<div className='space-y-4 mt-12'>
			{/* Emission summary cards */}
			<div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4'>
				{Array.from({ length: 4 }).map((_, index) => (
					<DashboardChartSkeleton key={index} />
				))}
			</div>

			{/* Detailed emission charts */}
			<div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12'>
				<DashboardChartSkeleton className='md:col-span-2 lg:col-span-5 h-100' />
			</div>
		</div>
		)
	}

	if(variant === "reports") {
		return (
			<div
				className={cn("w-full border-t border-border")}
			>
				{Array.from({ length: count }).map((_, index) => (
					<ReportRowSkeleton key={index} />
				))}
			</div>
		)
	}

	else return null

	
}