import { motion } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { itemVariants } from './-animations'
import type { useScope1Form } from './-hooks'
import type { EmissionRow } from './-schemas'
import { ScopeLockedState } from './-scope-locked-state'
import { ScopeTargetEditor } from './-scope-target-editor'

interface Scope1TabProps {
	scope1Form: ReturnType<typeof useScope1Form>['form']
	isSavingScope1: boolean
	existingTargets:
		| {
				baseYear?: number
				targetYear?: number
				longTermTargetYear?: number
				projections?: EmissionRow[]
		  }
		| null
		| undefined
	baseScope1Value: number
	onGoToMain: () => void
}

export function Scope1Tab({
	scope1Form,
	isSavingScope1,
	existingTargets,
	baseScope1Value,
	onGoToMain,
}: Scope1TabProps) {
	return (
		<motion.div variants={itemVariants} transition={{ type: 'tween' }}>
			<Card className='gap-0 overflow-hidden rounded-xl border-border py-0 shadow-none'>
				<CardHeader className='gap-1 border-b border-border px-4 py-4 md:px-6'>
					<CardTitle className='text-sm md:text-lg font-bold text-prime'>Scope 1 targets</CardTitle>
					<CardDescription className="text-xs md:text-sm text-mute">Direct emissions from owned or controlled sources</CardDescription>
				</CardHeader>
				<CardContent className='p-0'>
					{!existingTargets?.projections ||
					existingTargets.projections.length === 0 ? (
						<ScopeLockedState onGoToMain={onGoToMain} />
					) : (
						<ScopeTargetEditor
							form={scope1Form}
							isSaving={isSavingScope1}
							scope={1}
							existingTargets={existingTargets}
							baseValue={baseScope1Value}
							onGoToMain={onGoToMain}
						/>
					)}
				</CardContent>
			</Card>
		</motion.div>
	)
}
