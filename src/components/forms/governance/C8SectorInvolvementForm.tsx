import { useStore, useStore as useYearStore } from "@tanstack/react-store"
import { Factory, Info } from "lucide-react"
import ConfidentialInfoBox from "@/components/ConfidentialInfoBox"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { LoadingSkeleton } from "@/components/ui/loading-skeleton"
import { FormButtons } from "@/hooks/tanstack-form"
import { useFormSubmission } from "@/hooks/use-form-submission"
import {
	type C8SectorInvolvementValues,
	c8SectorInvolvementSchema,
} from "@/lib/forms/schemas/c8-sector-involvement-schema"
import { yearStore } from "@/lib/year-store"
import { m } from "@/paraglide/messages"

const C8_Confidential = "vsme:C8-RevenuesFromCertainSectorsAndExclusionFromEuReferenceBenchmarksMember"

export function C8SectorInvolvementForm() {
	const reportingYear = useYearStore(yearStore, (state) => state.selectedYear)
	const { form, status, isSaving, isLoading, saveDraft, submit, reopen } = useFormSubmission<C8SectorInvolvementValues>(
		{
			table: "formGovernance",
			reportingYear,
			section: "sectorInvolvement",
			schema: c8SectorInvolvementSchema,
			defaultValues: {
				reportingYear: reportingYear.toString(),
				controversialWeaponsRevenue: undefined,
				tobaccoRevenue: undefined,
				coalRevenue: undefined,
				gasRevenue: undefined,
				oilRevenue: undefined,
				chemicalProductionRevenue: undefined,
				pabCoalThreshold: false,
				pabOilThreshold: false,
				pabGasThreshold: false,
				pabElectricityThreshold: false,
				euBenchmarksExclusion: false,
				confidentialAreas: [],
			} as C8SectorInvolvementValues,
		},
	)

	const confidentialAreas = useStore(form.store, (state) => state.values.confidentialAreas ?? [])
	const isC8Confidential = confidentialAreas.includes(C8_Confidential)
	const handleConfidentialChange = (checked: boolean) => {
		const nextAreas = checked
			? [...new Set([...confidentialAreas, C8_Confidential])]
			: confidentialAreas.filter((area) => area !== C8_Confidential)
		form.setFieldValue("confidentialAreas", nextAreas)
	}

	if (isLoading) {
		return <LoadingSkeleton />
	}

	const syncExclusion = (value: boolean, currentField: keyof C8SectorInvolvementValues) => {
		const values = form.state.values

		const thresholdFields: Array<keyof C8SectorInvolvementValues> = [
			"pabCoalThreshold",
			"pabOilThreshold",
			"pabGasThreshold",
			"pabElectricityThreshold",
		]

		form.setFieldValue(
			"euBenchmarksExclusion",
			value || thresholdFields.some((field) => field !== currentField && values[field] === true),
		)
	}

	return (
		<form.AppForm>
			<form
				onSubmit={(event) => {
					event.preventDefault()
					event.stopPropagation()
					form.handleSubmit()
				}}
			>
				<fieldset disabled={status === "submitted"}>
					<form.AppField name='reportingYear'>
						{(field) => <field.TextField label={m["governance.C8.reportingYearLabel"]()} placeholder='YYYY' hidden />}
					</form.AppField>
					<ConfidentialInfoBox value={isC8Confidential} handleChange={handleConfidentialChange} />
					<Alert variant='info' className="mt-6">
						<Info />
						<AlertDescription>{m["governance.C8.revenueInfo"]()}</AlertDescription>
					</Alert>

					<div className='flex items-center my-6 gap-2'>
						<div className='p-2 bg-brand/10 rounded-full'>
							<Factory size={16} className='text-brand' />
						</div>
						<h3 className='text-prime text-base lg:text-lg font-bold'>{m["governance.C8.sectorRevenueTitle"]()}</h3>
					</div>
					
					<div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
						<form.AppField name='controversialWeaponsRevenue'>
							{(field) => (
								<field.NumberField label={m["governance.C8.controversialWeaponsRevenueLabel"]()} unit='NOK' />
							)}
						</form.AppField>
						<form.AppField name='tobaccoRevenue'>
							{(field) => <field.NumberField label={m["governance.C8.tobaccoRevenueLabel"]()} unit='NOK' />}
						</form.AppField>
						<form.AppField name='coalRevenue'>
							{(field) => <field.NumberField label={m["governance.C8.coalRevenueLabel"]()} unit='NOK' />}
						</form.AppField>
						<form.AppField name='gasRevenue'>
							{(field) => <field.NumberField label={m["governance.C8.gasRevenueLabel"]()} unit='NOK' />}
						</form.AppField>
						<form.AppField name='oilRevenue'>
							{(field) => <field.NumberField label={m["governance.C8.oilRevenueLabel"]()} unit='NOK' />}
						</form.AppField>
						<form.AppField name='chemicalProductionRevenue'>
							{(field) => <field.NumberField label={m["governance.C8.chemicalProductionRevenueLabel"]()} unit='NOK' />}
						</form.AppField>
					</div>
				</fieldset>

				<Alert variant='info' className='mt-10 mb-8'>
					<Info />
					<AlertTitle className='text-primary font-bold'>{m["governance.C8.pabTitle"]()}</AlertTitle>
					<AlertDescription>{m["governance.C8.pabDescription"]()}</AlertDescription>
				</Alert>
				<div className='space-y-4 mb-6'>
					<form.AppField
						name='pabCoalThreshold'
						listeners={{ onChange: ({ value }) => syncExclusion(value, "pabCoalThreshold") }}
					>
						{(field) => <field.SwitchField label={m["governance.C8.pabCoalThresholdLabel"]()} />}
					</form.AppField>
					<form.AppField
						name='pabOilThreshold'
						listeners={{ onChange: ({ value }) => syncExclusion(value, "pabOilThreshold") }}
					>
						{(field) => <field.SwitchField label={m["governance.C8.pabOilThresholdLabel"]()} />}
					</form.AppField>
					<form.AppField
						name='pabGasThreshold'
						listeners={{ onChange: ({ value }) => syncExclusion(value, "pabGasThreshold") }}
					>
						{(field) => <field.SwitchField label={m["governance.C8.pabGasThresholdLabel"]()} />}
					</form.AppField>
					<form.AppField
						name='pabElectricityThreshold'
						listeners={{ onChange: ({ value }) => syncExclusion(value, "pabElectricityThreshold") }}
					>
						{(field) => <field.SwitchField label={m["governance.C8.pabElectricityThresholdLabel"]()} />}
					</form.AppField>
				</div>
				<form.AppField name='euBenchmarksExclusion'>
					{(field) => <field.CheckboxField label={m["governance.C8.euBenchmarksExclusionLabel"]()} disabled />}
				</form.AppField>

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
