import { useOrganization, useUser } from '@clerk/react'
import {
	type HighchartsOptionsType,
	Chart as HighchartsReact,
} from '@highcharts/react'
import { createFileRoute } from '@tanstack/react-router'
import { useStore } from '@tanstack/react-store'
import { useConvexAuth, useQuery } from 'convex/react'
import { Info } from 'lucide-react'
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from '@/components/ui/alert'
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card'
import { LoadingSkeleton } from '@/components/ui/loading-skeleton'
import { yearStore } from '@/lib/year-store'
import { api } from '../../../../convex/_generated/api'

export const Route = createFileRoute('/_appLayout/app/')({
	component: RouteComponent,
})

type EmissionsData = {
	TotalCo2?: number
	[key: string]: string | number | boolean | null | undefined
}

function RouteComponent() {
	const { user, isLoaded: isUserLoaded } = useUser()
	const { organization, isLoaded: isOrgLoaded } = useOrganization()
	const { isAuthenticated } = useConvexAuth()
	const selectedYear = useStore(yearStore, (s) => s.selectedYear)

	const allEmissions = useQuery(
		api.emissionsQueries.getEmissionsDashboard,
		isAuthenticated ? {} : 'skip',
	)

	const years = ['2023', '2024', '2025']
	const locationBasedData = years.map(
		(y) => (allEmissions?.[y]?.locationBased as number) ?? null,
	)

	const labelStyle = { color: 'var(--foreground)' }
	const tooltipStyle = {
		backgroundColor: 'var(--background)',
		borderColor: 'var(--border)',
		borderWidth: 1,
		shadow: true,
		style: { color: 'var(--foreground)' },
	}

	const chartOptions: HighchartsOptionsType = {
		chart: {
			type: 'column',
			backgroundColor: 'transparent',
		},
		title: { text: undefined },
		xAxis: {
			categories: years,
			labels: { style: labelStyle },
		},
		yAxis: {
			title: { text: 'tCO₂e', style: labelStyle },
			labels: { style: labelStyle },
			min: 0,
		},
		series: [
			{
				type: 'column',
				name: 'Location based scope 2',
				borderWidth: 0,
				data: locationBasedData,
			},
		],
		credits: { enabled: false },
		legend: { enabled: false },
		tooltip: tooltipStyle,
	}

	const latest = allEmissions?.[String(selectedYear)]

	const stats = [
		{ label: 'Total CO₂', key: 'TotalCo2' },
		{ label: 'Scope 1', key: 'Scope1' },
		{ label: 'Scope 2', key: 'Scope2' },
		{ label: 'Scope 3', key: 'Scope3' },
	] as const

	if (!isUserLoaded || !isOrgLoaded) return <div>
		<LoadingSkeleton variant='dashboard'/>
	</div>

	return (
		<div className="flex flex-col gap-4">
			<div className="flex flex-col gap-4 overflow-x-auto mt-4">

				{allEmissions && Object.keys(allEmissions).length === 0 && (
					<Alert variant="info">
						<Info className="size-4" />
						<AlertTitle>No data available</AlertTitle>
						<AlertDescription>
							Make sure data is submitted in the environmental form.
						</AlertDescription>
					</Alert>
				)}

				<div className="grid grid-cols-2 gap-4 md:grid-cols-4">
					{stats.map(({ label, key }) => {
						const value = latest?.[key] as number | undefined
						const miniData = years.map(
							(y) => (allEmissions?.[y]?.[key] as number) ?? null,
						)
						const miniOptions: HighchartsOptionsType = {
							chart: {
								type: 'column',
								backgroundColor: 'transparent',
								height: 100,
								margin: [4, 0, 28, 0],
								spacing: [0, 0, 0, 0],
							},
							title: { text: undefined },
							xAxis: {
								categories: years,
								labels: { style: { ...labelStyle, fontSize: '10px' } },
							},
							yAxis: {
								title: { text: undefined },
								labels: { enabled: false },
								gridLineWidth: 0,
							},
							series: [{ type: 'column', data: miniData, name: label, borderWidth: 0 }],
							credits: { enabled: false },
							legend: { enabled: false },
							tooltip: { ...tooltipStyle, pointFormat: '<b>{point.y}</b> tCO₂e' },
						}
						return (
							<Card key={key}>
								<CardHeader className="pb-1">
									<CardDescription>{label}</CardDescription>
								</CardHeader>
								<CardContent className="pb-2">
									<p className="text-2xl font-semibold">
										{value !== undefined ? value.toLocaleString() : '—'}
									</p>
									<p className="text-xs text-mute">tCO₂e</p>
									<HighchartsReact options={miniOptions} />
								</CardContent>
							</Card>
						)
					})}
				</div>

				<Card className="max-w-2xl">
					<CardHeader>
						<CardTitle>Location based scope 2</CardTitle>
					</CardHeader>
					<CardContent>
						<HighchartsReact options={chartOptions} />
					</CardContent>
				</Card>

				{/* {organization && (
					<Card className="max-w-2xl">
						<CardHeader>
							<CardTitle>{orgData?.name || organization.name}</CardTitle>
							<CardDescription>Current Organization</CardDescription>
						</CardHeader>
						<CardContent className="space-y-2 text-sm">
							<p className="text-muted-foreground">ID: {organization.id}</p>
							{orgData?.name && (
								<p className="text-muted-foreground">Name: {orgData.name}</p>
							)}
							{orgData?.slug && (
								<p className="text-muted-foreground">Slug: {orgData.slug}</p>
							)}
							{orgData?.orgNumber && (
								<p className="text-muted-foreground">
									Org. Number: {orgData.orgNumber}
								</p>
							)}
							{orgData?.website && (
								<p className="text-muted-foreground">
									Website: {orgData.website}
								</p>
							)}
						</CardContent>
					</Card>
				)} */}

				{/* <pre className="p-4 border border-border rounded text-xs bg-muted/50 overflow-auto max-h-[400px]">
					{JSON.stringify(user, null, 2)}
				</pre> */}
			</div>
		</div>
	)
}
