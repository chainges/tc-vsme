import { ArrowRight, Circle, LockKeyhole } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function ScopeLockedState({ onGoToMain }: { onGoToMain: () => void }) {
	return (
		<div className='flex min-h-[344px] flex-col items-center justify-center px-4 py-8 text-center md:min-h-[456px] md:px-8'>
			<div className='flex size-12 items-center justify-center rounded-full border border-primary/25 bg-primary/10 text-primary md:size-16'>
				<LockKeyhole className='size-5 md:size-6' aria-hidden='true' />
			</div>
			<h3 className='mt-4 text-base font-semibold md:text-lg'>Set your base year first</h3>
			<p className='mt-2 max-w-md text-sm leading-5 text-muted-foreground'>
				Scope targets are measured against the base year and overall reduction target you set in Main.
			</p>
			
			<Button type='button' className='mt-5 h-10 min-w-32 gap-2 bg-primary text-primary-foreground hover:bg-primary/90' onClick={onGoToMain}>
				Go to Main
				<ArrowRight className='size-4' aria-hidden='true' />
			</Button>
		</div>
	)
}