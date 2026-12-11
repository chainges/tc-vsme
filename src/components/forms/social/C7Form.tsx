import { useStore } from "@tanstack/react-form"
import { useStore as useYearStore } from "@tanstack/react-store"
import { Network, ShieldAlert } from "lucide-react"
import ConfidentialInfoBox from "@/components/ConfidentialInfoBox"
import { LoadingSkeleton } from "@/components/ui/loading-skeleton"
import { Separator } from "@/components/ui/separator"
import { FormButtons } from "@/hooks/tanstack-form"
import { useFormSubmission } from "@/hooks/use-form-submission"
import {
	type C7SeriousHumanRightsValues,
	c7SeriousHumanRightsSchema,
} from "@/lib/forms/schemas/c7-serious-human-rights-schema"
import { yearStore } from "@/lib/year-store"
import { m } from "@/paraglide/messages"

const INCIDENT_ITEMS = [
	{
		boolField: "childLabor" as const,
		measuresField: "childLaborMeasures" as const,
		label: "Child Labour",
		description: "Confirmed incidents of child labour in own workforce",
		measuresLabel: "Measures taken – Child Labour",
	},
	{
		boolField: "forcedLabor" as const,
		measuresField: "forcedLaborMeasures" as const,
		label: "Forced Labour",
		description: "Confirmed incidents of forced labour in own workforce",
		measuresLabel: "Measures taken – Forced Labour",
	},
	{
		boolField: "humanTrafficking" as const,
		measuresField: "humanTraffickingMeasures" as const,
		label: "Human Trafficking",
		description: "Confirmed incidents of human trafficking in own workforce",
		measuresLabel: "Measures taken – Human Trafficking",
	},
	{
		boolField: "discrimination" as const,
		measuresField: "discriminationMeasures" as const,
		label: "Discrimination",
		description: "Confirmed incidents of discrimination in own workforce",
		measuresLabel: "Measures taken – Discrimination",
	},
	{
		boolField: "other" as const,
		measuresField: "otherMeasures" as const,
		label: "Other",
		description: "Other confirmed serious human rights violations",
		measuresLabel: "Measures taken – Other",
	},
] satisfies {
	boolField: keyof C7SeriousHumanRightsValues
	measuresField: keyof C7SeriousHumanRightsValues
	label: string
	description: string
	measuresLabel: string
}[]

const C7_Confidential = "vsme:C7-SevereNegativeHumanRightsIncidentsMember"

export function C7SeriousHumanRightsForm() {
	const reportingYear = useYearStore(yearStore, (state) => state.selectedYear)

	const { form, status, isSaving, isLoading, saveDraft, submit, reopen } =
		useFormSubmission<C7SeriousHumanRightsValues>({
			table: "formSocial",
			reportingYear,
			section: "seriousHumanRightsIncidents",
			schema: c7SeriousHumanRightsSchema,
			defaultValues: {
				reportingYear: reportingYear.toString(),
				childLabor: false,
				childLaborMeasures: "",
				forcedLabor: false,
				forcedLaborMeasures: "",
				humanTrafficking: false,
				humanTraffickingMeasures: "",
				discrimination: false,
				discriminationMeasures: "",
				other: false,
				otherMeasures: "",
				hasValueChainIncidents: false,
				valueChainIncidentsDescription: "",
				confidentialAreas: [],
			} as C7SeriousHumanRightsValues,
		})

	// Subscribe to value chain gate for reactive display
	// const hasValueChainIncidents = useStore(form.store, (state) => state.values.hasValueChainIncidents)

	const confidentialAreas = useStore(form.store, (state) => state.values.confidentialAreas ?? [])
	const isC7Confidential = confidentialAreas.includes(C7_Confidential)
	const handleConfidentialChange = (checked: boolean) => {
		const nextAreas = checked
			? [...new Set([...confidentialAreas, C7_Confidential])]
			: confidentialAreas.filter((area) => area !== C7_Confidential)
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
						{(field) => <field.TextField label={m["social.C7.reportingYearLabel"]()} placeholder='YYYY' hidden />}
					</form.AppField>
					<ConfidentialInfoBox value={isC7Confidential} handleChange={handleConfidentialChange} />

					{/* (a) Confirmed incidents in own workforce */}
					<div className='flex flex-col items-start gap-3'>
						<div className='flex items-center gap-2 mb-2'>
							<div className='p-2 bg-brand/10 rounded-full'>
								<ShieldAlert size={16} className='text-brand' />
							</div>

							<h3 className='text-prime font-bold'>{m["social.C7.confirmedIncidentsOwnWorkforce"]()}</h3>
						</div>

						<p className='text-sm text-muted-foreground'>
							{m["social.C7.confirmedIncidentsOwnWorkforceDescription"]()}
						</p>
					</div>

					<div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
						{INCIDENT_ITEMS.map((item) => (
							<div key={item.boolField} className='flex flex-col gap-2'>
								<form.AppField
									name={item.boolField}
									listeners={{
										onChange: ({ value, fieldApi }) => {
											if (!value) {
												fieldApi.form.setFieldValue(item.measuresField, "")
											}
										},
									}}
								>
									{(field) => <field.CheckboxField label={item.label} description={item.description} />}
								</form.AppField>

								<form.Subscribe selector={(state) => state.values[item.boolField]}>
									{(isChecked) =>
										isChecked ? (
											<form.AppField name={item.measuresField}>
												{(field) => (
													<field.TextareaField
														label={item.measuresLabel}
														placeholder='Describe the measures taken to address this incident...'
														rows={3}
													/>
												)}
											</form.AppField>
										) : null
									}
								</form.Subscribe>
							</div>
						))}
					</div>

					<Separator className='my-4' />

					{/* (c) Value chain / affected communities / consumers incidents */}
					<div className='flex flex-col items-start pt-4'>
						<div className='flex items-center gap-2 mb-2'>
							<div className='p-2 bg-brand/10 rounded-full'>
								<Network size={16} className='text-brand' />
							</div>
							<h3 className='text-prime font-bold'>{m["social.C7.incidentsInValueChain"]()}</h3>
						</div>

						<form.AppField
							name='hasValueChainIncidents'
							listeners={{
								onChange: ({ value, fieldApi }) => {
									if (!value) {
										fieldApi.form.setFieldValue("valueChainIncidentsDescription", "")
									}
								},
							}}
						>
							{(field) => (
								<field.SwitchField label='' description={m["social.C7.incidentsInValueChainDescription"]()} />
							)}
						</form.AppField>

						<form.Subscribe selector={(state) => state.values.hasValueChainIncidents}>
							{(hasIncidents) =>
								hasIncidents ? (
									<form.AppField name='valueChainIncidentsDescription'>
										{(field) => (
											<field.TextareaField
												label={m["social.C7.specifyIncidents"]()}
												placeholder={m["social.C7.specifyIncidentsDescription"]()}
												rows={4}
											/>
										)}
									</form.AppField>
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
