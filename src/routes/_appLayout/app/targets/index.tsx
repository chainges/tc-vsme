import { createFileRoute } from '@tanstack/react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { Goal, LockKeyhole } from 'lucide-react'
import { useState } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAppForm } from '@/hooks/tanstack-form'
import { listVariants } from './-animations'
import {
	useScope1Form,
	useScope2Form,
	useScope3Form,
	useTargetsComputedValues,
	useTargetsData,
	useTargetsForm,
} from './-hooks'
import { MainTab } from './-main-tab'
import { Scope1Tab } from './-scope1-tab'
import { Scope2Tab } from './-scope2-tab'
import { Scope3Tab } from './-scope3-tab'

export const Route = createFileRoute('/_appLayout/app/targets/')({
	component: TargetsPage,
})

function TargetsPage() {
	const [selectedBaseYear, setSelectedBaseYear] = useState<number | null>(null)
	const [activeTab, setActiveTab] = useState('main')

	// Fetch all targets-related data
	const {
		organization,
		existingTargets,
		baseYearEmissionsData,
		saveTargets,
		yearOptions,
		companyName,
	} = useTargetsData(selectedBaseYear)

	// Main form setup
	const { form, isSaving } = useTargetsForm(
		existingTargets,
		baseYearEmissionsData,
		saveTargets,
		selectedBaseYear,
		setSelectedBaseYear,
		useAppForm,
	)

	// Scope 1 form setup
	const { form: scope1Form, isSaving: isSavingScope1 } = useScope1Form(
		existingTargets,
		saveTargets,
		useAppForm,
	)

	// Scope 2 form setup
	const { form: scope2Form, isSaving: isSavingScope2 } = useScope2Form(
		existingTargets,
		saveTargets,
		useAppForm,
	)

	// Scope 3 form setup
	const { form: scope3Form, isSaving: isSavingScope3 } = useScope3Form(
		existingTargets,
		baseYearEmissionsData,
		saveTargets,
		useAppForm,
	)

	// Compute derived values
	const {
		baseScope1Value,
		baseScope2Value,
		baseScope3Value,
		hasSpecificTargetsActive,
	} = useTargetsComputedValues(
		existingTargets,
	)
	const hasTargetsSetup = Boolean(existingTargets?.projections?.length)

	return (
		<div className='mx-auto flex w-full max-w-7xl flex-col gap-6 px-3 py-5 sm:px-4 md:gap-8 md:p-6 lg:px-8'>
			<div className='flex items-center gap-3'>
				
				<div className='min-w-0'>
					<h1 className='text-lg font-semibold md:text-xl'>Climate emissions targets</h1>
					<p className='mt-1 text-xs text-muted-foreground md:text-sm'>Setting climate targets for {companyName}</p>
				</div>
			</div>

			<Tabs value={activeTab} onValueChange={setActiveTab} className='w-full'>
				<TabsList variant='line' className='grid h-12 w-full grid-cols-4 rounded-none p-0'>
					<TabsTrigger className='h-12 min-w-0 gap-1.5 rounded-none cursor-pointer px-1.5 text-[11px] after:bottom-[-1px] after:bg-primary sm:px-3 sm:text-sm' value='main'>
						<span>Main</span>
						<span className={`size-1.5 rounded-full sm:hidden ${hasTargetsSetup ? 'bg-emerald-500' : 'bg-amber-400'}`} aria-hidden='true' />
						<span className={`hidden items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium sm:inline-flex ${hasTargetsSetup ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-400'}`}>
							<span className={`size-1.5 rounded-full ${hasTargetsSetup ? 'bg-emerald-500' : 'bg-amber-400'}`} aria-hidden='true' />
							{hasTargetsSetup ? 'Complete' : 'To do'}
						</span>
					</TabsTrigger>
					<TabsTrigger className='h-12 min-w-0 gap-1.5 rounded-none cursor-pointer px-1.5 text-[11px] after:bottom-[-1px] after:bg-primary sm:px-3 sm:text-sm' value='scope1'>
						{!hasTargetsSetup && <LockKeyhole className='size-3 shrink-0' aria-hidden='true' />}
						<span>Scope 1</span>
					</TabsTrigger>
					<TabsTrigger className='h-12 min-w-0 gap-1.5 rounded-none cursor-pointer px-1.5 text-[11px] after:bottom-[-1px] after:bg-primary sm:px-3 sm:text-sm' value='scope2'>
						{!hasTargetsSetup && <LockKeyhole className='size-3 shrink-0' aria-hidden='true' />}
						<span>Scope 2</span>
					</TabsTrigger>
					<TabsTrigger className='h-12 min-w-0 gap-1.5 rounded-none cursor-pointer px-1.5 text-[11px] after:bottom-[-1px] after:bg-primary sm:px-3 sm:text-sm' value='scope3'>
						{!hasTargetsSetup && <LockKeyhole className='size-3 shrink-0' aria-hidden='true' />}
						<span>Scope 3</span>
					</TabsTrigger>
				</TabsList>

				<div className='mt-5 md:mt-6'>
					<TabsContent value='main' className='mt-0'>
						<AnimatePresence>
							{!organization || existingTargets === undefined ? 
							<Skeleton className='h-40 w-full' />
							:
							<motion.div
								animate='visible'
								className='space-y-8'
								exit='hidden'
								initial='hidden'
								variants={listVariants}
							>
								<MainTab
									form={form}
									isSaving={isSaving}
									hasSpecificTargetsActive={hasSpecificTargetsActive}
									selectedBaseYear={selectedBaseYear}
									setSelectedBaseYear={setSelectedBaseYear}
									yearOptions={yearOptions}
									baseYearEmissionsData={baseYearEmissionsData}
									existingTargets={existingTargets}
								/>
							</motion.div>}
						</AnimatePresence>
					</TabsContent>
					<TabsContent value='scope1' className='mt-0'>
						<AnimatePresence>
							{!organization || existingTargets === undefined ? 
							<Skeleton className='h-40 w-full' />
							:
							<motion.div animate='visible' exit='hidden' initial='hidden' variants={listVariants}>
								<Scope1Tab
									scope1Form={scope1Form}
									isSavingScope1={isSavingScope1}
									existingTargets={existingTargets}
									baseScope1Value={baseScope1Value}
									onGoToMain={() => setActiveTab('main')}
								/>
							</motion.div>
							}

							
						</AnimatePresence>
					</TabsContent>
					<TabsContent value='scope2' className='mt-0'>
						<AnimatePresence>

							{!organization || existingTargets === undefined ? 
							<Skeleton className='h-40 w-full' />
							:
							<motion.div animate='visible' exit='hidden' initial='hidden' variants={listVariants}>
								<Scope2Tab
									scope2Form={scope2Form}
									isSavingScope2={isSavingScope2}
									existingTargets={existingTargets}
									baseScope2Value={baseScope2Value}
										onGoToMain={() => setActiveTab('main')}
								/>
							</motion.div>}
						</AnimatePresence>
					</TabsContent>
					<TabsContent value='scope3' className='mt-0'>
						<AnimatePresence>
							{!organization || existingTargets === undefined ? 
							<Skeleton className='h-40 w-full' />
							:
							<motion.div animate='visible' exit='hidden' initial='hidden' variants={listVariants}>
								<Scope3Tab
									scope3Form={scope3Form}
									isSavingScope3={isSavingScope3}
									existingTargets={existingTargets}
									baseScope3Value={baseScope3Value}
									baseYearEmissionsData={baseYearEmissionsData}
										onGoToMain={() => setActiveTab('main')}
								/>
							</motion.div>}
						</AnimatePresence>
					</TabsContent>
				</div>
			</Tabs>
		</div>
	)
}
