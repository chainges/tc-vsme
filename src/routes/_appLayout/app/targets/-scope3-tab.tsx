import { Link } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { ArrowDownUp, ChevronRight, TriangleAlert } from 'lucide-react'
import { Fragment } from 'react'
import { Button } from '@/components/ui/button'
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card'
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table'
import { itemVariants } from './-animations'
import {
	createScope3CategoryToTotal,
	createScope3TotalToCategories,
	createScopeFieldListeners,
} from './-field-listeners'
// biome-ignore lint/style/useImportType: required for typeof
import { useScope3Form } from './-hooks'

import type { BaseYearEmissionsData, EmissionRow } from './-schemas'
import { ScopeLockedState } from './-scope-locked-state'
import { getScope3CategoryProportions } from './-utils'

const SCOPE3_CATEGORIES = [
	'Purchased goods and services',
	'Capital goods',
	'Fuel and energy-related activities',
	'Upstream transportation and distribution',
	'Waste generated in operations',
	'Business travel',
	'Employee commuting',
	'Upstream leased assets',
	'Downstream transportation and distribution',
	'Processing of sold products',
	'Use of sold products',
	'End-of-life treatment of sold products',
	'Downstream leased assets',
	'Franchises',
	'Investments',
]

interface Scope3TabProps {
	scope3Form: ReturnType<typeof useScope3Form>['form']
	isSavingScope3: boolean
	existingTargets:
		| {
				baseYear?: number
				targetYear?: number
				longTermTargetYear?: number
				projections?: EmissionRow[]
		  }
		| null
		| undefined
	baseScope3Value: number
	baseYearEmissionsData: BaseYearEmissionsData | null | undefined
	onGoToMain: () => void
}

function formatValue(value: number) {
	return Number(value.toFixed(2)).toLocaleString(undefined, {
		maximumFractionDigits: 2,
	})
}

export function Scope3Tab({
	scope3Form,
	isSavingScope3,
	existingTargets,
	baseScope3Value,
	baseYearEmissionsData,
	onGoToMain,
}: Scope3TabProps) {
	const { AppForm, AppField } = scope3Form
	const proportions = baseYearEmissionsData
		? getScope3CategoryProportions(baseYearEmissionsData)
		: Array(15).fill(1 / 15)
	const topLevelListeners = createScopeFieldListeners({
		form: scope3Form,
		baseValue: baseScope3Value,
		targetReductionField: 'targetReduction',
		targetAbsoluteField: 'targetAbsolute',
		longTermTargetReductionField: 'longTermTargetReduction',
		longTermTargetAbsoluteField: 'longTermTargetAbsolute',
	})
	const totalToCategoriesListener = createScope3TotalToCategories(
		scope3Form,
		proportions,
		false,
	)
	const totalToCategoriesLtListener = createScope3TotalToCategories(
		scope3Form,
		proportions,
		true,
	)
	const categoryToTotalListener = createScope3CategoryToTotal(
		scope3Form,
		baseScope3Value,
		false,
	)
	const categoryToTotalLtListener = createScope3CategoryToTotal(
		scope3Form,
		baseScope3Value,
		true,
	)

	if (!existingTargets?.projections?.length) {
		return (
			<motion.div variants={itemVariants} transition={{ type: 'tween' }}>
				<Card className="gap-0 rounded-lg py-0 shadow-none">
					<CardHeader className="gap-1 border-b border-border px-4 py-4 md:px-6">
						<CardTitle className="text-base font-bold">
							Scope 3 targets
						</CardTitle>
						<CardDescription>
							Indirect emissions from the value chain
						</CardDescription>
					</CardHeader>
					<ScopeLockedState onGoToMain={onGoToMain} />
				</Card>
			</motion.div>
		)
	}

	return (
		<motion.div variants={itemVariants} transition={{ type: 'tween' }}>
			<AppForm>
				<form
					onSubmit={(event: React.FormEvent) => {
						event.preventDefault()
						event.stopPropagation()
						scope3Form.handleSubmit()
					}}
					className="space-y-4"
				>
					<Card className="gap-0 rounded-lg border-primary/40 py-0 shadow-none">
						<CardHeader className="gap-1 border-b border-border px-4 py-4 md:px-6">
							<CardTitle className="text-base font-bold">
								Scope 3 targets
							</CardTitle>
							<CardDescription className="text-xs md:text-sm">
								Indirect emissions from the value chain
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4 p-4 md:p-5">
							<div className="grid grid-cols-3 gap-3 rounded-md border border-primary/25 bg-primary/[0.08] p-3 md:grid-cols-[auto_auto_1fr_auto] md:items-center md:gap-8">
								<div>
									<p className="text-xs text-muted-foreground">Base year</p>
									<p className="text-sm font-semibold">
										{existingTargets.baseYear ?? '—'}
									</p>
								</div>
								<div>
									<p className="text-xs text-muted-foreground">Target year</p>
									<p className="text-sm font-semibold">
										{existingTargets.targetYear ?? '—'}
									</p>
								</div>
								<div>
									<p className="text-xs text-muted-foreground">
										Base emissions
									</p>
									<p className="text-sm font-semibold">
										{formatValue(baseScope3Value)}{' '}
										<span className="text-xs font-normal text-muted-foreground">
											tCO₂e
										</span>
									</p>
								</div>
								<Button
									type="button"
									variant="link"
									onClick={onGoToMain}
									className="col-span-3 h-auto justify-start p-0 text-xs text-primary md:col-span-1"
								>
									Edit in Main{' '}
									<ChevronRight className="size-3.5" aria-hidden="true" />
								</Button>
							</div>

							{baseYearEmissionsData !== undefined && baseScope3Value === 0 && (
								<div className="flex flex-wrap items-center gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-300">
									<TriangleAlert
										className="size-4 shrink-0"
										aria-hidden="true"
									/>
									<span className="min-w-0 flex-1">
										Scope 3 base emissions are 0 for{' '}
										{existingTargets.baseYear ?? 'the base year'}.
									</span>
									<Link
										to="/app/environmental"
										className="font-semibold underline underline-offset-2"
									>
										Add emissions data
									</Link>
								</div>
							)}

							<div className="grid gap-2 md:max-w-2xl md:grid-cols-[minmax(0,1fr)_2rem_minmax(0,1fr)] md:items-end">
								<AppField
									name="targetReduction"
									listeners={topLevelListeners.targetReduction}
								>
									{(field) => (
										<field.NumberField
											label="Overall reduction"
											placeholder="e.g., 50"
											unit="%"
											step="any"
										/>
									)}
								</AppField>
								<div className="flex justify-center py-1 text-primary">
									<ArrowDownUp className="size-4" aria-hidden="true" />
								</div>
								<AppField
									name="targetAbsolute"
									listeners={{
										...topLevelListeners.targetAbsolute,
										onBlur: (args: { value: number | undefined }) => {
											topLevelListeners.targetAbsolute.onBlur(args)
											totalToCategoriesListener.onBlur(args)
										},
									}}
								>
									{(field) => (
										<field.NumberField
											label="Target emissions"
											placeholder="e.g., 500"
											unit="tCO₂e"
											step="any"
										/>
									)}
								</AppField>
							</div>
							<p className="text-xs text-muted-foreground">
								Editing one updates the other.
							</p>

							{existingTargets.longTermTargetYear && (
								<div className="grid gap-4 border-t border-border pt-4 md:grid-cols-2">
									<div className="md:col-span-2">
										<p className="text-xs text-muted-foreground">
											Long-term target year
										</p>
										<p className="text-sm font-semibold">
											{existingTargets.longTermTargetYear}
										</p>
									</div>
									<AppField
										name="longTermTargetReduction"
										listeners={topLevelListeners.longTermTargetReduction}
									>
										{(field) => (
											<field.NumberField
												label="Long-term target reduction"
												placeholder="e.g., 90"
												unit="%"
												step="any"
											/>
										)}
									</AppField>
									<AppField
										name="longTermTargetAbsolute"
										listeners={{
											...topLevelListeners.longTermTargetAbsolute,
											onBlur: (args: { value: number | undefined }) => {
												topLevelListeners.longTermTargetAbsolute.onBlur(args)
												totalToCategoriesLtListener.onBlur(args)
											},
										}}
									>
										{(field) => (
											<field.NumberField
												label="Long-term target emissions"
												placeholder="e.g., 100"
												unit="tCO₂e"
												step="any"
											/>
										)}
									</AppField>
								</div>
							)}
						</CardContent>
					</Card>

					<scope3Form.Subscribe selector={(state) => state.values}>
						{(values) => {
							const targets = SCOPE3_CATEGORIES.map(
								(_, index) =>
									values[`targetCategory${index + 1}` as keyof typeof values] ??
									0,
							)
							const longTermTargets = SCOPE3_CATEGORIES.map(
								(_, index) =>
									values[`ltCategory${index + 1}` as keyof typeof values] ?? 0,
							)
							const bases = SCOPE3_CATEGORIES.map((_, index) =>
								Number(
									baseYearEmissionsData?.[
										`category${index + 1}` as keyof BaseYearEmissionsData
									] ?? 0,
								),
							)
							const allocated = targets.reduce((sum, value) => sum + value, 0)
							const setCount = targets.filter((value) => value > 0).length
							return (
								<>
									<Card className="gap-0 overflow-hidden rounded-lg py-0 shadow-none">
										<CardHeader className="flex flex-row items-center gap-3 border-b border-border px-4 py-4">
											<CardTitle className="text-sm font-bold">
												Category breakdown
											</CardTitle>
											<span className="rounded bg-violet-500/10 px-2 py-1 text-xs text-violet-600 dark:text-violet-300">
												{setCount} of 15 set
											</span>
										</CardHeader>
										<Table>
											<TableHeader>
												<TableRow className="hover:bg-transparent">
													<TableHead className="min-w-24 px-2 text-xs uppercase md:min-w-36 md:px-4">
														Category
													</TableHead>
													<TableHead className="whitespace-nowrap px-1 text-right text-xs uppercase md:px-2">
														Base{' '}
														<span className="hidden md:inline">year tCO₂e</span>
													</TableHead>
													<TableHead className="whitespace-nowrap px-1 text-right text-xs uppercase md:px-2">
														Target{' '}
														<span className="hidden md:inline">year</span>
													</TableHead>
													{existingTargets.longTermTargetYear && (
														<TableHead className="whitespace-nowrap px-1 text-right text-xs uppercase md:px-2">
															<span
																className="md:hidden"
															>
																LT
															</span>
															<span className="hidden md:inline">
																Long-term
															</span>
														</TableHead>
													)}
													<TableHead className="hidden whitespace-nowrap px-4 text-right text-xs uppercase md:table-cell">
														Change %
													</TableHead>
												</TableRow>
											</TableHeader>
											<TableBody>
												{[
													[0, 8, 'Upstream · 1–8'],
													[8, 15, 'Downstream · 9–15'],
												].map(([start, end, label]) => {
													const first = Number(start)
													const last = Number(end)
													return (
														<Fragment key={label}>
															<TableRow className="bg-muted/30 hover:bg-muted/30">
																<TableCell
																	colSpan={
																		existingTargets.longTermTargetYear ? 5 : 4
																	}
																	className="px-4 py-3 text-xs font-semibold text-primary"
																>
																	{label}
																</TableCell>
															</TableRow>
															{SCOPE3_CATEGORIES.slice(first, last).map(
																(name, offset) => {
																	const index = first + offset
																	const change =
																		bases[index] > 0
																			? ((targets[index] - bases[index]) /
																					bases[index]) *
																				100
																			: null
																	const changeLabel =
																		change === null
																			? '—'
																			: `${change > 0 ? '+' : ''}${change.toFixed(1)}%`
																	return (
																		<TableRow key={name}>
																			<TableCell className="min-w-24 px-2 text-xs font-medium md:min-w-36 md:px-4 md:text-sm">
																				<span className="mr-2 hidden rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground md:inline">
																					{index + 1}
																				</span>
																				{name}
																			</TableCell>
																			<TableCell className="px-1 text-right text-xs tabular-nums text-muted-foreground md:px-2">
																				{formatValue(bases[index])}
																			</TableCell>
																			<TableCell className="px-1 text-right md:px-2">
																				<label
																					className="sr-only"
																					htmlFor={`targetCategory${index + 1}`}
																				>
																					{name} target emissions
																				</label>
																				<AppField
																					name={
																						`targetCategory${index + 1}` as keyof typeof values
																					}
																					listeners={categoryToTotalListener}
																				>
																					{(field) => (
																						<field.NumberField
																							hideLabel
																							min={0}
																							step="any"
																							className="h-8 w-14 text-right text-xs md:w-20"
																						/>
																					)}
																				</AppField>
																				<span className="block pt-1 text-xs text-muted-foreground md:hidden">
																					{changeLabel}
																				</span>
																			</TableCell>
																			{existingTargets.longTermTargetYear && (
																				<TableCell className="px-1 text-right md:px-2">
																					<label
																						className="sr-only"
																						htmlFor={`ltCategory${index + 1}`}
																					>
																						{name} long-term target emissions
																					</label>
																					<AppField
																						name={
																							`ltCategory${index + 1}` as keyof typeof values
																						}
																						listeners={
																							categoryToTotalLtListener
																						}
																					>
																						{(field) => (
																							<field.NumberField
																								hideLabel
																								min={0}
																								step="any"
																								className="h-8 w-14 text-right text-xs md:w-20"
																							/>
																						)}
																					</AppField>
																				</TableCell>
																			)}
																			<TableCell className="hidden px-4 text-right text-xs text-muted-foreground md:table-cell">
																				{changeLabel}
																			</TableCell>
																		</TableRow>
																	)
																},
															)}
															<TableRow className="bg-muted/20">
																<TableCell className="px-2 text-xs text-muted-foreground md:px-4">
																	{first === 0 ? 'Upstream' : 'Downstream'}{' '}
																	subtotal
																</TableCell>
																<TableCell className="text-right text-xs">
																	{formatValue(
																		bases
																			.slice(first, last)
																			.reduce((sum, value) => sum + value, 0),
																	)}
																</TableCell>
																<TableCell className="text-right text-xs font-semibold">
																	{formatValue(
																		targets
																			.slice(first, last)
																			.reduce((sum, value) => sum + value, 0),
																	)}
																</TableCell>
																{existingTargets.longTermTargetYear && (
																	<TableCell className="text-right text-xs font-semibold">
																		{formatValue(
																			longTermTargets
																				.slice(first, last)
																				.reduce((sum, value) => sum + value, 0),
																		)}
																	</TableCell>
																)}
																<TableCell className="hidden md:table-cell" />
															</TableRow>
														</Fragment>
													)
												})}
												<TableRow className="bg-primary/10 hover:bg-primary/10">
													<TableCell className="px-2 text-xs font-semibold md:px-4">
														Scope 3 total
													</TableCell>
													<TableCell className="text-right text-xs">
														{formatValue(baseScope3Value)}
													</TableCell>
													<TableCell className="text-right text-xs font-semibold text-primary">
														{formatValue(allocated)}
													</TableCell>
													{existingTargets.longTermTargetYear && (
														<TableCell className="text-right text-xs font-semibold text-primary">
															{formatValue(
																longTermTargets.reduce(
																	(sum, value) => sum + value,
																	0,
																),
															)}
														</TableCell>
													)}
													<TableCell className="hidden md:table-cell" />
												</TableRow>
											</TableBody>
										</Table>
									</Card>
									<div className="sticky bottom-0 z-10 flex flex-col gap-3 border-t border-border bg-background px-4 py-3 md:flex-row md:items-center md:justify-between">
										<p className="text-center text-xs text-muted-foreground md:text-left">
											{formatValue(allocated)} of{' '}
											{formatValue(values.targetAbsolute ?? 0)} tCO₂e allocated
										</p>
										<Button
											type="submit"
											disabled={isSavingScope3}
											className="w-full md:w-auto"
										>
											{isSavingScope3 ? 'Saving...' : 'Save Scope 3 targets'}
										</Button>
									</div>
								</>
							)
						}}
					</scope3Form.Subscribe>
				</form>
			</AppForm>
		</motion.div>
	)
}
