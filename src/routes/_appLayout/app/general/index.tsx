import { createFileRoute } from "@tanstack/react-router"
import { useStore } from "@tanstack/react-store"
import { api } from "convex/_generated/api"
import { useQuery } from "convex/react"
import { useState } from "react"
import { B1BasicForm } from "@/components/forms/b1-basic-form"
import { B1GeneralForm } from "@/components/forms/b1-general-form"
import { B2SustainabilityInitiativesForm } from "@/components/forms/b2-sustainability-initiatives-form"
import { C1BusinessModelForm } from "@/components/forms/c1-business-model-form"
import { C2DescriptionPracticesPoliciesForm } from "@/components/forms/c2-description-paractices-policies-form"
import { HelpSheet } from "@/components/sheet"
import { FormCard, type FormStatus } from "@/components/ui/expandable-card-simple"
import { FormPageHeader, SectionLabel } from "@/components/ui/form-page-header"
import { LoadingSkeleton } from "@/components/ui/loading-skeleton"
import { useOrgGuard } from "@/hooks/use-org-guard"
import { yearStore } from "@/lib/year-store"
import { m } from "@/paraglide/messages"
import { GeneralHelp } from "./-initiatives-help"

export const Route = createFileRoute("/_appLayout/app/general/")({
	component: GeneralPage,
})

/**
 * Format a timestamp to a human-readable date string
 */
function formatDate(timestamp: number | undefined): string {
	if (!timestamp) return "Never"
	return new Date(timestamp).toLocaleDateString("en-US", {
		month: "short",
		day: "numeric",
		year: "numeric",
	})
}

function GeneralPage() {
	const reportingYear = useStore(yearStore, (state) => state.selectedYear)
	const [isInitiativesHelpOpen, setInitiativesHelpOpen] = useState(false)

	// Guard against race conditions during org switching
	const { skipQuery, isLoading: isOrgLoading } = useOrgGuard()

	// Fetch all form sections with contributor names resolved
	const formSections = useQuery(
		api.forms.get.getFormAllSectionsWithContributors,
		skipQuery || {
			table: "formGeneral",
			reportingYear,
		},
	)

	// Extract section-specific data
	const companyInfo = formSections?.companyInfo
	const basicModule = formSections?.basicModule
	const sustainability = formSections?.sustainabilityInitiatives
	const businessModel = formSections?.businessModel

	const numberOfEmployees = companyInfo?.data && "employees" in companyInfo.data ? (companyInfo.data.employees ?? 0) : 0

	const isMicroUnderTaking = numberOfEmployees <= 10

	// console.log("numberOfEmployees=", numberOfEmployees)

	// console.log("companyInfo=", companyInfo)
	// console.log("basicModule=", basicModule)
	// console.log("sustainability=", sustainability)
	// console.log("businessModel=", businessModel)

	const showComprehensiveModule = !(
		basicModule?.data &&
		"moduleScope" in basicModule.data &&
		basicModule.data.moduleScope === "vsme:OptionABasicModuleOnlyMember"
	)

	//console.log("Show=", showComprehensiveModule)

	const descriptionOfPracticesPolicies = formSections?.descriptionOfPracticesPolicies

	const trackedSections = [
		basicModule,
		companyInfo,
		sustainability,
		...(showComprehensiveModule ? [businessModel, descriptionOfPracticesPolicies] : []),
	]
	const startedCount = trackedSections.filter((s) => s && s.status !== "not_started").length
	const totalCount = trackedSections.length

	// Keep the route shell visible while organization/auth and form data settle.
	// if (isOrgLoading || formSections === undefined) {
	// 	return (
	// 		<div className='flex flex-col gap-4 px-4 pb-8 pt-7 md:px-6 lg:px-8 w-full mx-auto'>
	// 			<div>
	// 				<h1 className='flex items-center gap-2.5 text-xl font-semibold'>
	// 					<ClipboardList className='size-5 text-primary' />
	// 					{m["general.generalInformation"]()}
	// 				</h1>
	// 				<p className='mt-1 text-sm text-muted-foreground'>{m["general.generalInformationDescription"]()}</p>
	// 			</div>
	// 			<LoadingSkeleton variant='cards' count={showComprehensiveModule ? 5 : 3} />
	// 		</div>
	// 	)
	// }

	return (
		<div className='flex flex-col gap-2 md:grid-cols-1 px-1.5 pb-8 pt-7 md:px-6 lg:px-8 w-full mx-auto'>
			<FormPageHeader
				title={m["general.generalInformation"]()}
				description={m["general.generalInformationDescription"]()}
				startedCount={startedCount}
				totalCount={totalCount}
			/>

			
					<SectionLabel dotClassName='bg-basic' label={m["general.basicModule"]()} count={3} />
					{isOrgLoading || formSections === undefined ? (
						<LoadingSkeleton variant='cards' count={3} />
					) : (
						<>
							<FormCard
								title={m["general.B1.Basic"]()}
								updatedDate={formatDate(basicModule?.lastModifiedAt)}
								status={(basicModule?.status ?? "not_started") as FormStatus}
								toolTip={m["general.B1.Basictooltip"]()}
								contributor={basicModule?.contributor || { name: "Unknown" }}
								code='B1'
								module='Basic Module'
								version={
									basicModule?.versions?.length
										? basicModule.versions[basicModule.versions.length - 1].version
										: undefined
								}
							>
								<B1BasicForm />
							</FormCard>

							<FormCard
								title={m["general.B1.title"]()}
								updatedDate={formatDate(companyInfo?.lastModifiedAt)}
								status={(companyInfo?.status ?? "not_started") as FormStatus}
								toolTip={m["general.B1.tooltip"]()}
								contributor={companyInfo?.contributor || { name: "Unknown" }}
								code='B1'
								module='Basic Module'
								version={
									companyInfo?.versions?.length
										? companyInfo.versions[companyInfo.versions.length - 1].version
										: undefined
								}
							>
								<B1GeneralForm />
							</FormCard>
							<FormCard
								title={m["general.B2.title"]()}
								updatedDate={formatDate(sustainability?.lastModifiedAt)}
								toolTip={m["general.B2.tooltip"]()}
								status={(sustainability?.status ?? "not_started") as FormStatus}
								contributor={sustainability?.contributor || { name: "Unknown" }}
								code='B2'
								buttonText={m["general.B2.buttonText"]()}
								onClick={() => setInitiativesHelpOpen(true)}
								module='Basic Module'
								version={
									sustainability?.versions?.length
										? sustainability.versions[sustainability.versions.length - 1].version
										: undefined
								}
							>
								<B2SustainabilityInitiativesForm />
							</FormCard>
						</>
					)}

					<HelpSheet
						open={isInitiativesHelpOpen}
						onOpenChange={setInitiativesHelpOpen}
						title={m["general.help.title"]()}
						description={m["general.help.description"]()}
					>
						<GeneralHelp />
					</HelpSheet>

					{showComprehensiveModule && (
						<>
							<SectionLabel
								dotClassName='bg-purple-400'
								label={m["general.comprehensiveModule"]()}
								count={2}
								className='mt-4'
							/>
							{isOrgLoading || formSections === undefined ? (
								<LoadingSkeleton variant='cards' count={2} />
							) : (
								<>
									<FormCard
										title={m["general.C1.title"]()}
										updatedDate={formatDate(businessModel?.lastModifiedAt)}
										toolTip={m["general.C1.tooltip"]()}
										status={(businessModel?.status ?? "not_started") as FormStatus}
										contributor={businessModel?.contributor || { name: "Unknown" }}
										code='C1'
										isVolunteer={isMicroUnderTaking}
										module='Comprehensive Module'
										version={
											businessModel?.versions?.length
												? businessModel.versions[businessModel.versions.length - 1].version
												: undefined
										}
									>
										<C1BusinessModelForm />
									</FormCard>
									<FormCard
										title={m["environmental.C2.title"]()}
										updatedDate={formatDate(descriptionOfPracticesPolicies?.lastModifiedAt)}
										toolTip={m["environmental.C2.tooltip"]()}
										isVolunteer={isMicroUnderTaking}
										status={(descriptionOfPracticesPolicies?.status ?? "not_started") as FormStatus}
										contributor={descriptionOfPracticesPolicies?.contributor || { name: "Unknown" }}
										code='C2'
										module='Comprehensive Module'
										version={
											descriptionOfPracticesPolicies?.versions?.length
												? descriptionOfPracticesPolicies.versions[descriptionOfPracticesPolicies.versions.length - 1]
														?.version
												: undefined
										}
									>
										<C2DescriptionPracticesPoliciesForm />
									</FormCard>
								</>
							)}
						</>
					)}
			
		</div>
	)
}
