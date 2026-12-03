import { UserButton } from '@clerk/tanstack-react-start'
import { Link } from '@tanstack/react-router'
import { TriangleAlert } from 'lucide-react'
import { type Language, LanguageSwitcher } from '@/components/LanguageSwitcher'
import { Logo } from '@/components/Logo'
import { ThemeSwitcher } from '@/components/ThemeSwitcher'
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { SidebarTrigger } from '@/components/ui/sidebar'
import XbrlGenerationProgress, {
	type GenerationStatus,
} from '@/components/XbrlGenerationProgress'
import { getLocale, setLocale } from '@/paraglide/runtime'

const languages: Language[] = [
	{ code: 'en', label: 'English' },
	{ code: 'no', label: 'Norsk' },
]

const pageLabels: Record<string, string> = {
	general: 'General Information',
	environmental: 'Environmental',
	social: 'Social',
	governance: 'Governance',
	emissions: 'Emissions',
	targets: 'Targets',
	generate: 'Generate XBRL',
	reports: 'Reports',
	settings: 'Settings',
	order: 'Order',
}

export function AppHeader({
	pathname,
	reportStatus,
	reportError = false,
	onViewResult,
}: {
	pathname: string
	reportStatus?: GenerationStatus
	reportError?: boolean
	onViewResult: () => void
}) {
	const currentLocale = getLocale()
	const page = pathname.split('/').filter(Boolean).at(-1)
	const pageLabel =
		page && page !== 'app' ? (pageLabels[page] ?? page) : undefined

	return (
		<header className="flex shrink-0 items-center border-b border-b-border justify-between gap-2 bg-sidebar px-3 py-2 sm:px-4">
			<div className="flex min-w-0 items-center gap-2 sm:gap-3">
				<SidebarTrigger className="size-9 hover:bg-basic/15 text-prime hover:text-prime cursor-pointer shrink-0" />
				<Link to="/" aria-label="TC-VSME dashboard" className="shrink-0">
					<Logo className="h-3 md:h-4" />
				</Link>
				{/* <span className="hidden rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground md:inline">
					VSME
				</span> */}
				<Breadcrumb className="hidden min-w-0 border-l pl-3 lg:block">
					<BreadcrumbList className="flex-nowrap overflow-hidden whitespace-nowrap">
						<BreadcrumbItem>
							{pageLabel ? (
								<BreadcrumbLink asChild>
									<Link to="/app">Dashboard</Link>
								</BreadcrumbLink>
							) : (
								<BreadcrumbPage>Dashboard</BreadcrumbPage>
							)}
						</BreadcrumbItem>
						{pageLabel && (
							<>
								<BreadcrumbSeparator>/</BreadcrumbSeparator>
								<BreadcrumbItem className="min-w-0">
									<BreadcrumbPage className="truncate">
										{pageLabel}
									</BreadcrumbPage>
								</BreadcrumbItem>
							</>
						)}
					</BreadcrumbList>
				</Breadcrumb>
			</div>
			<div className="flex shrink-0 items-center gap-2">
				{reportError && (
					<output
						title="Unable to load report status"
						aria-label="Unable to load report status"
					>
						<TriangleAlert
							aria-hidden="true"
							className="size-4 text-destructive"
						/>
					</output>
				)}
				{reportStatus && reportStatus !== 'completed' && reportStatus !== 'failed' && (
					<XbrlGenerationProgress
						generationStatus={reportStatus}
						isGenerating={
							reportStatus === 'queued' ||
							reportStatus === 'processing' ||
							reportStatus === 'uploading'
						}
						onClose={() => {}}
						onViewResult={onViewResult}
					/>
				)}
                

				<LanguageSwitcher
					languages={languages}
					value={currentLocale}
					onChange={(code) => setLocale(code as typeof currentLocale)}
					variant="help"
					showIcon
					showCode
					className="rounded-full"
				/>
                
					<ThemeSwitcher />
                    <div className="hidden md:block h-6 w-px mx-2 bg-prime"></div>
				<div className="hidden md:block">
				<UserButton />
				</div>
			</div>
		</header>
	)
}
