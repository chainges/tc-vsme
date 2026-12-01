import { cn } from "@/lib/utils"

export function Logo({ className }: { className?: string }) {
	return (
		<>
			<img src='/logos/tc-vsme-light.svg' alt='TC-VSME' className={cn("h-8 w-auto dark:hidden", className)} />

			<img src='/logos/tc-vsme-dark.svg' alt='TC-VSME' className={cn("hidden h-8 w-auto dark:block", className)} />
		</>
	)
}
