import { m } from "@/paraglide/messages"

export default function SpinnerBars() {
	return (
		<output className='flex min-h-[calc(100dvh-64px)] w-full flex-col items-center justify-center gap-4 text-center'>
			<div aria-hidden='true' className='flex h-5 items-end gap-1.5'>
				{[0, 200, 400].map((delay) => (
					<span
						key={delay}
						className='h-6.5 w-2.5 rounded-sm bg-teal motion-safe:animate-[spinner-bars_800ms_ease-in-out_infinite]'
						style={{ animationDelay: `${delay}ms` }}
					/>
				))}
			</div>

			<p className='text-md text-mute font-bold'>{m.loading_workspace()}</p>
		</output>
	)
}
