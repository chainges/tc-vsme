import { useStore } from '@tanstack/react-form'
import { useStore as useYearStore } from '@tanstack/react-store'
import { CircleDollarSign, Gavel, Scale } from 'lucide-react'
import ConfidentialInfoBox from '@/components/ConfidentialInfoBox'
import { Card } from '@/components/ui/card'
import { LoadingSkeleton } from '@/components/ui/loading-skeleton'
import { FormButtons } from '@/hooks/tanstack-form'
import { useFormSubmission } from '@/hooks/use-form-submission'
import {
	type B11FinesPenaltiesValues,
	b11FinesPenaltiesSchema,
} from '@/lib/forms/schemas/b11-fines-penalties-schema'
import { yearStore } from '@/lib/year-store'
import { m } from '@/paraglide/messages'

const B11_Confidential = "vsme:B11-ConvictionsAndFinesForCorruptionAndBriberyMember"

export function B11FinesPenaltiesForm() {
	const reportingYear = useYearStore(yearStore, (state) => state.selectedYear)

	const { form, status, isSaving, isLoading, saveDraft, submit, reopen } =
		useFormSubmission<B11FinesPenaltiesValues>({
			table: 'formGovernance',
			reportingYear,
			section: 'finesPenalties',
			schema: b11FinesPenaltiesSchema,
			defaultValues: {
				reportingYear: reportingYear.toString(),
				hasCorruptionFines: false,
				corruptionFinesDescription: '',
				confidentialAreas: [],
			} as B11FinesPenaltiesValues,
		})

	// Subscribe to branch field for reactive updates
	// const hasCorruptionFines = useStore(
	// 	form.store,
	// 	(state) => state.values.hasCorruptionFines,
	// )

	const confidentialAreas = useStore(form.store, (state) => state.values.confidentialAreas ?? [])
	const isB11Confidential = confidentialAreas.includes(B11_Confidential)
	const handleConfidentialChange = (checked: boolean) => {
		const nextAreas = checked
			? [...new Set([...confidentialAreas, B11_Confidential])]
			: confidentialAreas.filter((area) => area !== B11_Confidential)
		form.setFieldValue("confidentialAreas", nextAreas)
	}

	if (isLoading) {
		return <LoadingSkeleton />
	}

	return (
		<form.AppForm>
			<form
				onSubmit={(e) => {
					e.preventDefault()
					e.stopPropagation()
					form.handleSubmit()
				}}
			>
				<fieldset disabled={status === "submitted"} className='space-y-6'>
					{/* Hidden reporting year */}
					<form.AppField name='reportingYear'>
						{(field) => <field.TextField label={m["governance.B11.reportingYearLabel"]()} placeholder='YYYY' hidden />}
					</form.AppField>
					<ConfidentialInfoBox value={isB11Confidential} handleChange={handleConfidentialChange} />

					<div className='flex flex-col items-start gap-3'>
						<div className='flex items-center my-3 gap-2'>
							<div className="p-2 bg-brand/10 rounded-full">
								<Gavel size={16} className='text-brand'/>
							</div>
							<h3 className='text-prime text-base lg:text-lg font-bold'>{m["governance.B11.corruptionFinesTitle"]()}</h3>
						</div>

						<Card className="w-full px-3 py-3 mb-3">
							<form.AppField
							name='hasCorruptionFines'
							listeners={{
								onChange: ({ value, fieldApi }) => {
									if (!value) {
										fieldApi.form.setFieldValue("corruptionFinesDescription", "")
										fieldApi.form.setFieldValue("numberOfConvictions", undefined as any)
										fieldApi.form.setFieldValue("totalFines", undefined as any)
										fieldApi.form.setFieldValue("currency", undefined as any)
									} else {
										fieldApi.form.setFieldValue("currency", "NOK")
									}
								},
							}}
						>
							{(field) => <field.SwitchField label='' description={m["governance.B11.hasFinesDescription"]()} />}
						</form.AppField>
						</Card>

						

						<form.Subscribe selector={(state) => state.values.hasCorruptionFines}>
							{(hasFines) =>
								hasFines ? (
									<div className='flex flex-col gap-4 w-full'>
										<form.AppField name='numberOfConvictions'>
											{(field) => (
												<field.NumberField label={m["governance.B11.numberOfConvictionsLabel"]()} placeholder='0' />
											)}
										</form.AppField>
										<div className='flex gap-4'>
											<div className='flex-1'>
												<form.AppField name='totalFines'>
													{(field) => (
														<field.NumberField label={m["governance.B11.totalFinesLabel"]()} placeholder='0' />
													)}
												</form.AppField>
											</div>
											<div className='flex-1'>
												<form.AppField name='currency'>
													{(field) => (
														<field.SelectField
															label={m["governance.B11.currencyLabel"]()}
															options={[
																{ label: "NOK", value: "NOK" },
																{ label: "SEK", value: "SEK" },
																{ label: "DKK", value: "DKK" },
																{ label: "EUR", value: "EUR" },
																{ label: "USD", value: "USD" },
																{ label: "GBP", value: "GBP" },
															]}
														/>
													)}
												</form.AppField>
											</div>
										</div>
										<form.AppField name='corruptionFinesDescription'>
											{(field) => (
												<field.TextareaField
													label={m["governance.B11.descriptionLabel"]()}
													placeholder={m["governance.B11.descriptionPlaceholder"]()}
													rows={4}
												/>
											)}
										</form.AppField>
									</div>
								) : null
							}
						</form.Subscribe>
					</div>
				</fieldset>

				<FormButtons
					status={status as "not_started" | "draft" | "submitted"}
					isSaving={isSaving}
					onSaveDraft={saveDraft}
					onSubmit={submit}
					onReopen={reopen}
				/>
			</form>
		</form.AppForm>
	)
}
