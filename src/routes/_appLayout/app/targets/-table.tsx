import {
	createColumnHelper,
	flexRender,
	getCoreRowModel,
	useReactTable,
} from '@tanstack/react-table'
import type { EmissionRow } from './-schemas'

const columnHelper = createColumnHelper<EmissionRow>()
const numberFormat = new Intl.NumberFormat('en-US', {
	minimumFractionDigits: 1,
	maximumFractionDigits: 1,
})

/**
 * Column definitions for the emissions table
 */
export const columns = [
	columnHelper.accessor('year', {
		header: 'Year',
		cell: (info) => (
			<div className="flex flex-col items-start gap-0.5 sm:flex-row sm:items-center sm:gap-2">
				<span>{info.getValue()}</span>
				{info.row.original.isBaseYear && <span className="text-[9px] font-medium text-muted-foreground sm:rounded sm:bg-muted sm:px-1">Base</span>}
				{info.row.original.isTargetYear && <span className="text-[9px] font-semibold text-teal-700 dark:text-teal-400 sm:rounded sm:bg-teal-500/10 sm:px-1">Target</span>}
				{info.row.original.isLongTermTargetYear && !info.row.original.isTargetYear && <span className="max-w-12 whitespace-normal text-[9px] font-semibold text-teal-700 dark:text-teal-400 sm:max-w-none sm:whitespace-nowrap sm:rounded sm:bg-teal-500/10 sm:px-1">Long-term target</span>}
			</div>
		),
	}),
	columnHelper.accessor('scope1', {
		header: () => <span className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-teal-500" /><span className="sm:hidden">S1</span><span className="hidden sm:inline">Scope 1</span></span>,
		cell: (info) => numberFormat.format(info.getValue()),
	}),
	columnHelper.accessor('scope2', {
		header: () => <span className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-sky-500" /><span className="sm:hidden">S2</span><span className="hidden sm:inline">Scope 2</span></span>,
		cell: (info) => numberFormat.format(info.getValue()),
	}),
	columnHelper.accessor('scope3', {
		header: () => <span className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-violet-500" /><span className="sm:hidden">S3</span><span className="hidden sm:inline">Scope 3</span></span>,
		cell: (info) => numberFormat.format(info.getValue()),
	}),
	columnHelper.accessor('total', {
		header: 'Total',
		cell: (info) => numberFormat.format(info.getValue()),
	}),
]

interface EmissionsTableProps {
	data: EmissionRow[]
}

/**
 * Table component for displaying emission projections
 */
export function EmissionsTable({ data }: EmissionsTableProps) {
	const baseRow = data.find((row) => row.isBaseYear)
	const table = useReactTable({
		data,
		columns,
		getCoreRowModel: getCoreRowModel(),
		filterFns: {
			fuzzy: () => true,
		},
	})

	return (
		<div className="w-full overflow-x-auto">
			<table className="w-full min-w-65 text-xs sm:text-sm">
				<thead>
					{table.getHeaderGroups().map((headerGroup) => (
						<tr key={headerGroup.id}>
							{headerGroup.headers.map((header) => (
								<th
									key={header.id}
									className={`h-9 whitespace-nowrap px-1 text-[10px] font-medium text-muted-foreground sm:px-2 sm:text-xs ${header.id === 'year' ? 'text-left' : 'text-right'}`}
								>
									{header.isPlaceholder
										? null
										: flexRender(
												header.column.columnDef.header,
												header.getContext(),
											)}
								</th>
							))}
							<th className="hidden whitespace-nowrap px-2 text-right text-xs font-medium text-muted-foreground sm:table-cell">{baseRow ? `vs ${baseRow.year}` : 'vs base year'}</th>
						</tr>
					))}
				</thead>
				<tbody className="divide-y divide-border">
					{table.getRowModel().rows.map((row) => {
						const change = baseRow && baseRow.total !== 0 && !row.original.isBaseYear
							? ((row.original.total - baseRow.total) / baseRow.total) * 100
							: null
						const changeLabel = change === null ? '—' : `${change > 0 ? '+' : ''}${change.toFixed(1)}%`
						const isTarget = row.original.isTargetYear || row.original.isLongTermTargetYear
						return (
						<tr key={row.id} className={isTarget ? 'bg-teal-500/10' : ''}>
							{row.getVisibleCells().map((cell) => (
								<td key={cell.id} className={`whitespace-nowrap px-1 py-3 align-middle tabular-nums sm:px-2 ${cell.column.id === 'year' ? 'text-left font-semibold' : 'text-right'} ${cell.column.id === 'total' ? 'font-semibold' : ''}`}>
									{flexRender(cell.column.columnDef.cell, cell.getContext())}
									{cell.column.id === 'total' && <span className={`block text-[10px] font-normal sm:hidden ${isTarget ? 'text-teal-700 dark:text-teal-400' : 'text-muted-foreground'}`}>{changeLabel}</span>}
								</td>
							))}
							<td className={`hidden whitespace-nowrap px-2 py-3 text-right tabular-nums sm:table-cell ${isTarget ? 'font-semibold text-teal-700 dark:text-teal-400' : 'text-muted-foreground'}`}>{changeLabel}</td>
						</tr>
					)})}
				</tbody>
			</table>
		</div>
	)
}
