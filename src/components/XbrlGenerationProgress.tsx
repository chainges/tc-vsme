import { Check, LoaderCircle, TriangleAlert, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from '@/components/ui/popover'
import { Separator } from '@/components/ui/separator'

export type GenerationStatus =
	| 'queued'
	| 'processing'
	| 'uploading'
	| 'completed'
	| 'failed'

const generationStages: GenerationStatus[] = [
	'queued',
	'processing',
	'uploading',
	'completed',
]

export default function XbrlGenerationProgress({
	generationStatus,
	isGenerating,
	onClose,
	onViewResult,
}: {
	generationStatus: GenerationStatus
	isGenerating: boolean
	onClose: () => void
	onViewResult?: () => void
}) {
	const [open, setOpen] = useState(false)

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				<Button
					aria-label={`XBRL generation status: ${generationStatus}`}
					title="XBRL generation status"
					variant="help"
					className="h-9 gap-2 px-2.5 capitalize"
				>
					
						<LoaderCircle
							aria-hidden="true"
							className="size-4 animate-spin motion-reduce:animate-none"
						/>
					
					<span className="hidden sm:inline">{generationStatus}</span>
				</Button>
			</PopoverTrigger>
			<PopoverContent
				align="end"
				sideOffset={12}
				className="w-[min(340px,calc(100vw-24px))] ml-5 p-0 border-border bg-card shadow-2xl"
			>
				<div className="px-4 py-4">
					<div className="flex items-start gap-3">
						<span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-success/[0.1]">
							{isGenerating ? (
								<LoaderCircle
									aria-hidden="true"
									className="size-4 animate-spin motion-reduce:animate-none text-success"
								/>
							) : generationStatus === 'failed' ? (
								<TriangleAlert
									aria-hidden="true"
									className="size-4 text-destructive"
								/>
							) : (
								<Check aria-hidden="true" className="size-4 text-primary" />
							)}
						</span>
						<div className="min-w-0 flex-1">
							<h2 className="text-md font-semibold">
								{generationStatus === 'failed'
									? 'Generation encountered an error'
									: generationStatus === 'completed'
										? 'XBRL report is ready'
										: 'Generating XBRL report'}
							</h2>
							<p className="mt-1 text-xs leading-5 text-muted-foreground">
								{generationStatus === 'failed'
									? 'Something went wrong while preparing your report. Please try again or report the issue.'
									: generationStatus === 'completed'
										? 'Your report has been generated successfully.'
										: `Your report is ${generationStatus}. This may take a moment.`}
							</p>
						</div>

						<Button
							aria-label="Close XBRL report card"
							title="Close"
							variant="ghost"
							size="icon"
							className="-mr-2 -mt-2 size-8 shrink-0 text-muted-foreground hover:bg-sidebar-active hover:text-white cursor-pointer!"
							onClick={() => {
								setOpen(false)
								onClose()
							}}
						>
							<X aria-hidden="true" className="size-4" />
						</Button>
					</div>

					{generationStatus !== 'completed' &&
						generationStatus !== 'failed' && (
							<>
								<div
									role="progressbar"
									aria-label="XBRL generation progress"
									aria-valuemin={0}
									aria-valuemax={4}
									aria-valuenow={
										generationStages.indexOf(
											generationStatus as Exclude<
												GenerationStatus,
												'idle' | 'failed'
											>,
										) + 1
									}
									className="mt-5 grid grid-cols-4 gap-1.5"
								>
									{generationStages.map((stage, index) => (
										<span
											key={stage}
											className={`h-1 rounded-full ${generationStages.indexOf(generationStatus as Exclude<GenerationStatus, 'idle' | 'failed'>) >= index ? 'bg-primary' : 'bg-muted'}`}
										/>
									))}
								</div>
								<ol className="mt-4 space-y-3">
									{generationStages.map((stage, index) => {
										const currentIndex = generationStages.indexOf(
											generationStatus as Exclude<GenerationStatus, 'failed'>,
										)
										const isCurrent = stage === generationStatus
										const isComplete = index < currentIndex
										return (
											<li
												key={stage}
												className="flex items-center gap-2.5 text-xs capitalize"
											>
												<span className="flex size-4 shrink-0 items-center justify-center">
													{isComplete ? (
														<Check
															aria-hidden="true"
															className="size-3.5 text-primary"
														/>
													) : isCurrent && isGenerating ? (
														<LoaderCircle
															aria-hidden="true"
															className="size-3.5 animate-spin text-success motion-reduce:animate-none"
														/>
													) : (
														<span
															className={`size-1.5 rounded-full ${isCurrent ? 'bg-primary' : 'bg-muted-foreground/40'}`}
														/>
													)}
												</span>
												<span
													className={
														isComplete || isCurrent
															? 'font-medium text-foreground'
															: 'text-muted-foreground'
													}
												>
													{stage}
												</span>
											</li>
										)
									})}
								</ol>

								<div className="mt-3 border-t border-t-border flex justify-end  pt-2">
									<Button
										variant="help"
										onClick={() => setOpen(false)}
									>
										Hide
									</Button>
								</div>


							</>
						)}
				</div>
				{generationStatus === 'completed' || generationStatus === 'failed' ? (
					<>
						<Separator />
						<div className="p-3">
							<Button
								onClick={() => {
									setOpen(false)
									onViewResult?.()
								}}
								className="h-9 w-full gap-2"
							>
								{generationStatus === 'failed' ? (
									<TriangleAlert aria-hidden="true" className="size-4" />
								) : (
									<Check aria-hidden="true" className="size-4" />
								)}
								View result
							</Button>
						</div>
					</>
				) : null}
			</PopoverContent>

			
		</Popover>
	)
}
