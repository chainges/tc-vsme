// This is the layout file of the app

import { convexQuery } from '@convex-dev/react-query'
import { useQuery } from '@tanstack/react-query'
import {
	createFileRoute,
	Outlet,
	redirect,
	useLocation,
} from '@tanstack/react-router'
import { useStore } from '@tanstack/react-store'
import { api } from 'convex/_generated/api'
import { useConvexAuth } from 'convex/react'
import { useState } from 'react'
import { AppHeader } from '@/components/AppHeader'
import { AppSidebar } from '@/components/app-sidebar'
import {
	SidebarInset,
	SidebarProvider,
} from '@/components/ui/sidebar'
import XbrlReportResultDialog from '@/components/XbrlReportResultDialog'
import { getAuthContext } from '@/lib/auth'
import { reportStore } from '@/lib/report/report-store'

/**
 * Protected app layout route with VSME permission checks.
 *
 * This route implements Story 2 of the authentication plan:
 * - Fetches full auth context with user/org metadata
 * - Checks VSME permission flags (hasVsme, orgHasVsme, vsmeDb)
 * - Redirects users based on their permission level
 * - Passes auth context to child routes
 *
 * Routing Logic:
 * 1. Not authenticated → redirect to /sign-in
 * 2. No VSME access (no hasVsme AND no orgHasVsme) → redirect to /
 * 3. Needs org setup (hasVsme but no org or no vsmeDb) → redirect to /create-organization
 * 4. Full access (orgHasVsme + vsmeDb) → allow dashboard access
 */
export const Route = createFileRoute('/_appLayout')({
	component: RouteComponent,
	beforeLoad: async ({ location }) => {
		// Fetch full authentication context with metadata
		const authContext = await getAuthContext()
		const isPaymentSuccess = location.pathname === '/app/payment/success'

		// const hasVsme = authContext?.hasVsme
		// const orgHasVsme = authContext?.orgHasVsme
		// const needsOrgSetup = authContext?.needsOrgSetup
		// const vsmeDb = authContext?.vsmeDb

		// Check 1: User must be authenticated
		if (!authContext) {
			throw redirect({ to: '/sign-in' })
		}

		// Check 2: User must have VSME access (either personal or org-level)
		if (
			!isPaymentSuccess &&
			!authContext.hasVsme &&
			!authContext.orgHasVsme
		) {
			throw redirect({ to: '/' })
		}

		// Check 3: User must complete organization setup if needed
		if (!isPaymentSuccess && authContext.needsOrgSetup) {
			throw redirect({ to: '/create-organization' })
		}

		// Pass auth context to child routes
		return { authContext }
	},
})

function RouteComponent() {
	const pathname = useLocation().pathname

	const reportId = useStore(reportStore, (state) => state.reportId)
	const { isAuthenticated } = useConvexAuth()

	const [dismissedResultKeys, setDismissedResultKeys] = useState<Set<string>>(
		() => new Set(),
	)

	const { data: report, error } = useQuery({
		...convexQuery(
			api.reportMutations.getReportById,
			isAuthenticated && reportId != null ? { reportId } : 'skip',
		),
		gcTime: 0,
	})

	const terminalStatus = !error && (report?.status === 'completed' || report?.status === 'failed') ? report.status : undefined
	const resultKey =
		terminalStatus && report
			? `${report.reportId}:${terminalStatus}`
			: undefined
	const resultDialogOpen = Boolean(
		resultKey && !dismissedResultKeys.has(resultKey),
	)
	const handleResultDialogChange = (open: boolean) => {
		if (!open && resultKey) {
			setDismissedResultKeys((previous) => new Set(previous).add(resultKey))
		}
	}
	const reopenResultDialog = () => {
		if (resultKey) {
			setDismissedResultKeys((previous) => {
				const next = new Set(previous)
				next.delete(resultKey)
				return next
			})
		}
	}
	if (pathname === '/app/payment/success') return <Outlet />

	return (
		<SidebarProvider>
			<AppSidebar />
			<SidebarInset>
				<AppHeader
					pathname={pathname}
					reportStatus={!resultDialogOpen ? report?.status : undefined}
					reportError={Boolean(error)}
					onViewResult={reopenResultDialog}
				/>

				{terminalStatus && report && resultKey ? (
					<XbrlReportResultDialog
						key={report.reportId}
						status={terminalStatus}
						reportId={report.reportId}
						reportingYear={report.reportingYear}
						downloadUrl={report.storage?.downloadUrl}
						open={resultDialogOpen}
						onOpenChange={handleResultDialogChange}
					/>
				) : null}
				<div className='flex flex-1 flex-col gap-4 p-4 pt-0 bg-background'>
					<Outlet />
				</div>
			</SidebarInset>
		</SidebarProvider>
	)
}
