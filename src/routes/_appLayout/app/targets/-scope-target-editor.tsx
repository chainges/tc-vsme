import { ArrowDownUp, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createScopeFieldListeners } from './-field-listeners'
import type { useScope1Form } from './-hooks'

type ScopeForm = ReturnType<typeof useScope1Form>['form']

interface ScopeTargetEditorProps {
	form: ScopeForm
	isSaving: boolean
	scope: 1 | 2
	existingTargets: {
		baseYear?: number
		targetYear?: number
		longTermTargetYear?: number
	}
	baseValue: number
	onGoToMain: () => void
}

export function ScopeTargetEditor({
	form,
	isSaving,
	scope,
	existingTargets,
	baseValue,
	onGoToMain,
}: ScopeTargetEditorProps) {
	const { AppForm, AppField } = form
	const listeners = createScopeFieldListeners({
		form,
		baseValue,
		targetReductionField: 'targetReduction',
		targetAbsoluteField: 'targetAbsolute',
		longTermTargetReductionField: 'longTermTargetReduction',
		longTermTargetAbsoluteField: 'longTermTargetAbsolute',
	})

	return (
		<AppForm>
			<form
				onSubmit={(event: React.FormEvent) => {
					event.preventDefault()
					event.stopPropagation()
					form.handleSubmit()
				}}
			>
				<div className='space-y-5 p-4 md:p-5'>
					<div className='grid grid-cols-3 items-center gap-y-2 rounded-lg border border-primary/25 bg-primary/[0.08] p-3 md:grid-cols-[1fr_1fr_1fr_auto] md:gap-y-0'>
						<SummaryValue label='Base year' value={existingTargets.baseYear ?? '—'} />
						<SummaryValue label='Base emissions' value={`${formatValue(baseValue)} tCO₂e`} />
						<SummaryValue label='Target year' value={existingTargets.targetYear ?? '—'} last />
						<Button
							type='button'
							variant='link'
							className='col-span-3 h-7 justify-start px-0 text-xs text-primary md:col-span-1 md:ml-4 md:justify-end'
							onClick={onGoToMain}
						>
							Edit in Main
							<ChevronRight className='size-3.5' aria-hidden='true' />
						</Button>
					</div>

					<div>
						<div className='grid gap-x-3 gap-y-2 md:grid-cols-[minmax(0,1fr)_2.5rem_minmax(0,1fr)] md:items-end'>
							<div className='min-w-0'>
								<AppField name='targetReduction' listeners={listeners.targetReduction}>
									{(field) => (
										<field.NumberField label='Target reduction' placeholder='e.g., 50' unit='%' />
									)}
								</AppField>
							</div>
							<div className='flex justify-center py-1 md:pb-1.5'>
								<div className='flex size-8 items-center justify-center rounded-full border border-border bg-background text-primary'>
									<ArrowDownUp className='size-4' aria-hidden='true' />
								</div>
							</div>
							<div className='min-w-0'>
								<AppField name='targetAbsolute' listeners={listeners.targetAbsolute}>
									{(field) => (
										<field.NumberField label='Target emissions' placeholder='e.g., 500' unit='tCO₂e' />
									)}
								</AppField>
							</div>
						</div>
						<p className='mt-2 text-xs text-muted-foreground'>Change either one; the other updates.</p>
					</div>

					<form.Subscribe
						selector={(state) => ({
							targetAbsolute: state.values.targetAbsolute,
							targetReduction: state.values.targetReduction,
						})}
					>
						{({ targetAbsolute, targetReduction }) => (
							<TargetProgress
								baseYear={existingTargets.baseYear}
								targetYear={existingTargets.targetYear}
								baseValue={baseValue}
								targetValue={targetAbsolute ?? baseValue * (1 - (targetReduction ?? 0) / 100)}
							/>
						)}
					</form.Subscribe>

					{existingTargets.longTermTargetYear && (
						<div className='grid gap-4 border-t border-border pt-4 md:grid-cols-2'>
							<div className='space-y-1 md:col-span-2'>
								<p className='text-xs text-muted-foreground'>Long-term target year</p>
								<p className='text-sm font-semibold'>{existingTargets.longTermTargetYear}</p>
							</div>
							<AppField name='longTermTargetReduction' listeners={listeners.longTermTargetReduction}>
								{(field) => (
									<field.NumberField label='Long term target reduction' placeholder='e.g., 90' unit='%' />
								)}
							</AppField>
							<AppField name='longTermTargetAbsolute' listeners={listeners.longTermTargetAbsolute}>
								{(field) => (
									<field.NumberField label='Long term target emissions' placeholder='e.g., 100' unit='tCO₂e' />
								)}
							</AppField>
						</div>
					)}
				</div>

				<div className='flex justify-end border-t border-border px-4 py-3'>
					<Button type='submit' disabled={isSaving} className='w-full bg-primary text-primary-foreground hover:bg-primary/90 md:w-auto'>
						{isSaving ? 'Saving...' : `Save Scope ${scope} targets`}
					</Button>
				</div>
			</form>
		</AppForm>
	)
}

function SummaryValue({
	label,
	value,
	last = false,
}: {
	label: string
	value: string | number
	last?: boolean
}) {
	return (
		<div className={`min-w-0 px-2 md:px-4 ${last ? '' : 'border-r border-primary/15'}`}>
			<p className='truncate text-[10px] text-muted-foreground md:text-xs'>{label}</p>
			<p className='mt-1 truncate text-sm font-semibold md:text-base'>{value}</p>
		</div>
	)
}

function TargetProgress({
	baseYear,
	targetYear,
	baseValue,
	targetValue,
}: {
	baseYear?: number
	targetYear?: number
	baseValue: number
	targetValue: number
}) {
	const targetPercent = baseValue > 0
		? Math.max(0, Math.min(100, (targetValue / baseValue) * 100))
		: 0
	const difference = targetValue - baseValue
	const changeLabel = `${difference > 0 ? '+' : ''}${formatValue(difference)} tCO₂e`

	return (
		<div aria-label={`Target ${formatValue(targetValue)} tonnes compared with base ${formatValue(baseValue)} tonnes`} role='img'>
			<div className='flex items-center justify-between gap-3 text-[10px] text-muted-foreground md:text-xs'>
				<span className='min-w-0 truncate'>{targetYear ?? 'Target'} · <strong className='text-foreground'>{formatValue(targetValue)}</strong></span>
				<span className='min-w-0 truncate text-right'>{baseYear ?? 'Base'} · <strong className='text-foreground'>{formatValue(baseValue)} tCO₂e</strong></span>
			</div>
			<div className='relative mt-2 h-5 overflow-hidden rounded-full bg-muted'>
				<div className='absolute inset-y-0 left-0 bg-primary transition-[width]' style={{ width: `${targetPercent}%` }} />
				{targetPercent < 100 && (
					<div
						className='absolute inset-y-0 right-0 flex items-center justify-center px-1 text-[9px] font-medium text-foreground md:text-[10px]'
						style={{
							width: `${100 - targetPercent}%`,
							backgroundImage: 'repeating-linear-gradient(135deg, transparent 0 4px, hsl(var(--border)) 4px 7px)',
						}}
					>
						<span className='truncate'>{changeLabel}</span>
					</div>
				)}
			</div>
			<div className='mt-2 flex justify-between gap-3 text-[10px] text-muted-foreground md:text-xs'>
				<span>Target {targetYear ?? ''}</span>
				<span>Base {baseYear ?? ''}</span>
			</div>
		</div>
	)
}

function formatValue(value: number) {
	return Number(value.toFixed(2)).toLocaleString(undefined, { maximumFractionDigits: 2 })
}