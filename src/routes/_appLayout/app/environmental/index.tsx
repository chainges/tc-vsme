import { createFileRoute } from '@tanstack/react-router'
import { useStore } from '@tanstack/react-store'
import { api } from 'convex/_generated/api'
import { useQuery } from 'convex/react'
import { useState } from 'react'
import { B3EnergyEmissionsForm } from '@/components/forms/b3-energy-emissions'
import { B4PollutionForm } from '@/components/forms/b4-pollution-form'
import { B5BiodiversityForm } from '@/components/forms/b5-biodiversity-form'
import { B6WaterManagementForm } from '@/components/forms/b6-water-form'
import { B7ResourceUseCircularEconomyForm } from '@/components/forms/b7-resource-use-circular-economy-form'
//import { C2Scope3EmissionsForm } from '@/components/forms/c2-scope3-emissions-form'
import { C4ClimateRiskForm } from '@/components/forms/c4-climate-risk-form'
import { HelpSheet } from '@/components/sheet'
import {
	FormCard,
	type FormStatus,
} from '@/components/ui/expandable-card-simple'
import { FormPageHeader, SectionLabel } from '@/components/ui/form-page-header'
import { LoadingSkeleton } from '@/components/ui/loading-skeleton'
import { useOrgGuard } from '@/hooks/use-org-guard'
import { yearStore } from '@/lib/year-store'
import { m } from '@/paraglide/messages'
import { BiodiversityHelp } from './-biodiversity-help'
import { C3TargetsForm } from './-c3-targets-card'
import { CircularHelp } from './-circular-help'
import { EnergyHelp } from './-energy-help'
import { PollutionHelp } from './-pollution-help'
import { WaterHelp } from './-water-help'

export const Route = createFileRoute('/_appLayout/app/environmental/')({
	component: EnvironmentalPage,
})

/**
 * Format a timestamp to a human-readable date string
 */
function formatDate(timestamp: number | undefined): string {
	if (!timestamp) return 'Never'
	return new Date(timestamp).toLocaleDateString('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
	})
}

function EnvironmentalPage() {
	const reportingYear = useStore(yearStore, (state) => state.selectedYear)
	const [isCircularHelpOpen, setCircularHelpOpen] = useState(false)
	const [isWaterHelpOpen, setWaterHelpOpen] = useState(false)
	const [isBiodiversityHelpOpen, setBiodiversityHelpOpen] = useState(false)
	const [isEnergyHelpOpen, setEnergyHelpOpen] = useState(false)
	const [isPollutionHelpOpen, setPollutionHelpOpen] = useState(false)

	// Guard against race conditions during org switching
	const { skipQuery, isLoading: isOrgLoading } = useOrgGuard()

	// Fetch all form sections with contributor names resolved
	const formSections = useQuery(
		api.forms.get.getFormAllSectionsWithContributors,
		skipQuery || {
			table: 'formEnvironmental',
			reportingYear,
		},
	)

	// Fetch targets data for C3 card
	const targetsData = useQuery(api.targets.getTargets, skipQuery ? 'skip' : {})

	// Fetch property locations from the General Form's company information.
	const generalCompanyInfo = useQuery(
		api.forms.get.getForm,
		skipQuery
			? 'skip'
			: {
					table: 'formGeneral',
					reportingYear,
					section: 'companyInfo',
				},
	)

		const basicInformation = useQuery(
			api.forms.get.getForm,
			skipQuery
				? "skip"
				: {
						table: "formGeneral",
						reportingYear,
						section: "basicModule",
					},
		)

			const showComprehensiveModule = !(
				basicInformation?.data &&	
				basicInformation.data.moduleScope === "vsme:OptionABasicModuleOnlyMember"
			)

			const numberOfEmployees =
				generalCompanyInfo?.data && "employees" in generalCompanyInfo.data
					? (generalCompanyInfo?.data.employees ?? 0)
					: 0

			const isMicroUnderTaking = numberOfEmployees <= 10

	const generalCompanyInfoData =
		generalCompanyInfo?.draftData ?? generalCompanyInfo?.data
	const properties = generalCompanyInfoData?.properties ?? []

		



	// Extract section-specific data with contributor already resolved
	const energyEmissions = formSections?.energyEmissions
	const pollution = formSections?.pollution
	const biodiversity = formSections?.biodiversity
	const waterManagement = formSections?.waterManagement
	const resourceUseCircularEconomy = formSections?.resourceUseCircularEconomy
	//const scope3Emissions = formSections?.scope3Emissions
	const climateRiskAnalysis = formSections?.climateRiskAnalysis

	const trackedSections = [
		energyEmissions,
		pollution,
		biodiversity,
		waterManagement,
		resourceUseCircularEconomy,
		...(showComprehensiveModule ? [targetsData ? { status: 'submitted' } : undefined, climateRiskAnalysis] : []),
	]
	const startedCount = trackedSections.filter((s) => s && s.status !== 'not_started').length

	// Show loading state
	// if (
	// 	isOrgLoading ||
	// 	formSections === undefined ||
	// 	generalCompanyInfo === undefined
	// ) {
	// 	return <LoadingSkeleton variant='cards' count={showComprehensiveModule ? 7 : 5} />
	// }

	return (
		<div className='flex flex-col gap-2 md:grid-cols-1 px-4 pb-8 pt-7 md:px-6 lg:px-8 w-full mx-auto'>
			<FormPageHeader
				title={m["environmental.title"]()}
				description={m["environmental.description"]()}
				startedCount={startedCount}
				totalCount={trackedSections.length}
			/>

			<SectionLabel dotClassName='bg-basic' label={m["general.basicModule"]()} count={5} />
			{isOrgLoading || formSections === undefined || generalCompanyInfo === undefined ? (
				<LoadingSkeleton variant='cards' count={5} />
			) : (
				<>
					<FormCard
						title={m["environmental.B3.title"]()}
						updatedDate={formatDate(energyEmissions?.lastModifiedAt)}
						toolTip={m["environmental.B3.tooltip"]()}
						status={(energyEmissions?.status ?? "not_started") as FormStatus}
						contributor={energyEmissions?.contributor || { name: "Unknown" }}
						code='B3'
						isVolunteer={isMicroUnderTaking}
						buttonText={m["environmental.B3.buttonText"]()}
						onClick={() => setEnergyHelpOpen(true)}
						version={
							energyEmissions?.versions?.length
								? energyEmissions.versions[energyEmissions.versions.length - 1]?.version
								: undefined
						}
					>
						<B3EnergyEmissionsForm />
					</FormCard>

					<FormCard
						title={m["environmental.B4.title"]()}
						updatedDate={formatDate(pollution?.lastModifiedAt)}
						toolTip={m["environmental.B4.tooltip"]()}
						status={(pollution?.status ?? "not_started") as FormStatus}
						contributor={pollution?.contributor || { name: "Unknown" }}
						code='B4'
						buttonText={m["environmental.B4.buttonText"]()}
						onClick={() => setPollutionHelpOpen(true)}
						version={
							pollution?.versions?.length ? pollution.versions[pollution.versions.length - 1]?.version : undefined
						}
					>
						<B4PollutionForm />
					</FormCard>

					<FormCard
						title={m["environmental.B5.title"]()}
						updatedDate={formatDate(biodiversity?.lastModifiedAt)}
						toolTip={m["environmental.B5.tooltip"]()}
						status={(biodiversity?.status ?? "not_started") as FormStatus}
						contributor={biodiversity?.contributor || { name: "Unknown" }}
						code='B5'
						module='Basic Module'
						buttonText={m["environmental.B5.buttonText"]()}
						onClick={() => setBiodiversityHelpOpen(true)}
						version={
							biodiversity?.versions?.length
								? biodiversity.versions[biodiversity.versions.length - 1]?.version
								: undefined
						}
					>
						<B5BiodiversityForm properties={properties} />
					</FormCard>

					<FormCard
						title={m["environmental.B6.title"]()}
						updatedDate={formatDate(waterManagement?.lastModifiedAt)}
						toolTip={m["environmental.B6.tooltip"]()}
						isVolunteer={isMicroUnderTaking}
						status={(waterManagement?.status ?? "not_started") as FormStatus}
						contributor={waterManagement?.contributor || { name: "Unknown" }}
						code='B6'
						module='Basic Module'
						buttonText={m["environmental.B6.buttonText"]()}
						onClick={() => setWaterHelpOpen(true)}
						version={
							waterManagement?.versions?.length
								? waterManagement.versions[waterManagement.versions.length - 1]?.version
								: undefined
						}
					>
						<B6WaterManagementForm />
					</FormCard>

					<FormCard
						title={m["environmental.B7.title"]()}
						updatedDate={formatDate(resourceUseCircularEconomy?.lastModifiedAt)}
						toolTip={m["environmental.B7.tooltip"]()}
						status={(resourceUseCircularEconomy?.status ?? "not_started") as FormStatus}
						isVolunteer={isMicroUnderTaking}
						contributor={resourceUseCircularEconomy?.contributor || { name: "Unknown" }}
						code='B7'
						module='Basic Module'
						buttonText={m["environmental.B7.buttonText"]()}
						onClick={() => setCircularHelpOpen(true)}
						version={
							resourceUseCircularEconomy?.versions?.length
								? resourceUseCircularEconomy.versions[resourceUseCircularEconomy.versions.length - 1]?.version
								: undefined
						}
					>
						<B7ResourceUseCircularEconomyForm />
					</FormCard>
				</>
			)}

					<HelpSheet
						open={isCircularHelpOpen}
						onOpenChange={setCircularHelpOpen}
						title='Veiledning for sirkulærøkonomi'
						description='Informasjon om sirkulærøkonomiske prinsipper og praktisk veiledning for avfallshåndtering.'
					>
						<CircularHelp />
					</HelpSheet>

					<HelpSheet
						open={isEnergyHelpOpen}
						onOpenChange={setEnergyHelpOpen}
						title='Veiledning for energiforbruk og utslipp'
						description='Informasjon om energiforbruk, utslippsberegninger og energikilder.'
					>
						<EnergyHelp />
					</HelpSheet>

					<HelpSheet
						open={isPollutionHelpOpen}
						onOpenChange={setPollutionHelpOpen}
						title='Veiledning for forurensningsrapportering'
						description='Informasjon om rapporteringsplikt for forurensende stoffer.'
					>
						<PollutionHelp />
					</HelpSheet>

					<HelpSheet
						open={isWaterHelpOpen}
						onOpenChange={setWaterHelpOpen}
						title='Veiledning for vannforvaltning'
						description='Informasjon om vannforvaltning og praktisk veiledning for vannuttak og utslipp.'
					>
						<WaterHelp />
					</HelpSheet>

					<HelpSheet
						open={isBiodiversityHelpOpen}
						onOpenChange={setBiodiversityHelpOpen}
						title='Veiledning for arealbeslag og biologisk mangfold'
						description='Informasjon om arealbeslag, forseglet areal og naturmangfold.'
					>
						<BiodiversityHelp />
					</HelpSheet>

					{showComprehensiveModule && (
						<>
							<SectionLabel
								dotClassName='bg-purple-400'
								label={m["general.comprehensiveModule"]()}
								count={2}
								className='mt-4'
							/>
							{isOrgLoading || formSections === undefined || generalCompanyInfo === undefined ? (
								<LoadingSkeleton variant='cards' count={2} />
							) : (
								<>
							<FormCard
								title={m["environmental.C3.title"]()}
								updatedDate={formatDate(targetsData?.lastModifiedAt)}
								toolTip={m["environmental.C3.tooltip"]()}
								status={targetsData ? "submitted" : "not_started"}
								contributor={targetsData?.contributor || { name: "Unknown" }}
								isVolunteer={isMicroUnderTaking}
								code='C3'
								module='Comprehensive Module'
							>
								<C3TargetsForm targets={targetsData} isLoading={targetsData === undefined} />
							</FormCard>

							<FormCard
								title={m["environmental.C4.title"]()}
								updatedDate={formatDate(climateRiskAnalysis?.lastModifiedAt)}
								toolTip={m["environmental.C4.tooltip"]()}
								status={(climateRiskAnalysis?.status ?? "not_started") as FormStatus}
								contributor={climateRiskAnalysis?.contributor || { name: "Unknown" }}
								code='C4'
								isVolunteer={isMicroUnderTaking}
								module='Comprehensive Module'
								version={
									climateRiskAnalysis?.versions?.length
										? climateRiskAnalysis.versions[climateRiskAnalysis.versions.length - 1]?.version
										: undefined
								}
							>
								<C4ClimateRiskForm />
							</FormCard>
								</>
							)}
						</>
					)}
		</div>
	)
}
