import { motion } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { itemVariants } from './-animations'
import type { useScope2Form } from './-hooks'
import type { EmissionRow } from './-schemas'
import { ScopeLockedState } from './-scope-locked-state'
import { ScopeTargetEditor } from './-scope-target-editor'

interface Scope2TabProps {
	scope2Form: ReturnType<typeof useScope2Form>['form']
	isSavingScope2: boolean
	existingTargets:
		| {
				baseYear?: number
				targetYear?: number
				longTermTargetYear?: number
				projections?: EmissionRow[]
		  }
		| null
		| undefined
	baseScope2Value: number
	onGoToMain: () => void
}

export function Scope2Tab({
	scope2Form,
	isSavingScope2,
	existingTargets,
	baseScope2Value,
	onGoToMain,
}: Scope2TabProps) {
	return (
		<motion.div variants={itemVariants} transition={{ type: 'tween' }}>
			<Card className='gap-0 overflow-hidden rounded-xl border-border py-0 shadow-none'>
				<CardHeader className='gap-1 border-b border-border px-4 py-4 md:px-6'>
					<CardTitle className='text-sm md:text-lg font-bold text-prime'>Scope 2 targets</CardTitle>
					<CardDescription className="text-xs md:text-sm text-mute">Indirect emissions from purchased electricity, heat, steam and cooling</CardDescription>
				</CardHeader>
				<CardContent className='p-0'>
					{!existingTargets?.projections ||
					existingTargets.projections.length === 0 ? (
						<ScopeLockedState onGoToMain={onGoToMain} />
					) : (
						<ScopeTargetEditor
							form={scope2Form}
							isSaving={isSavingScope2}
							scope={2}
							existingTargets={existingTargets}
							baseValue={baseScope2Value}
							onGoToMain={onGoToMain}
						/>
					)}
				</CardContent>
			</Card>
		</motion.div>
	)
}
