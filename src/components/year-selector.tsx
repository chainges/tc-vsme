'use client'

import { useStore } from '@tanstack/react-store'
import { Calendar, ChevronDown } from 'lucide-react'

import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	useSidebar,
} from '@/components/ui/sidebar'
import { AVAILABLE_YEARS, yearStore } from '@/lib/year-store'

export function YearSelector() {
	const { isMobile, state } = useSidebar()
	const selectedYear = useStore(yearStore, (state) => state.selectedYear)

	const isCollapsed = state === 'collapsed'

	return (
		<SidebarMenu>
			<SidebarMenuItem>
				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						<SidebarMenuButton
							size='lg'
							className='data-[state=open]:bg-card border border-border hover:bg-card text-prime hover:text-prime cursor-pointer bg-card data-[state=open]:text-prime'
						>
							<div className='flex aspect-square bg-basic/15 p-1 size-8 items-center justify-center rounded-lg'>
								<Calendar className='size-6 text-basic' />
							</div>
							{!isCollapsed && (
								<div className='grid flex-1 text-left text-sm leading-tight'>
									<span className='truncate font-medium'>Reporing Year</span>
									<span className='truncate text-xs'>{selectedYear}</span>
								</div>
							)}
							{!isCollapsed && <ChevronDown className='ml-auto size-4' />}
						</SidebarMenuButton>
					</DropdownMenuTrigger>
					<DropdownMenuContent
						className='w-(--radix-dropdown-menu-trigger-width) min-w-56 bg-background shadow-2xl rounded-lg'
						align='start'
						side={isMobile ? "bottom" : "right"}
						sideOffset={4}
					>
						<DropdownMenuLabel className='text-prime text-xs border-b border-b-border'>Select Year</DropdownMenuLabel>
						{AVAILABLE_YEARS.map((year) => (
							<DropdownMenuItem
								key={year}
								onClick={() =>
									yearStore.setState((state) => ({
										...state,
										selectedYear: year,
									}))
								}
								className='gap-2 p-2 focus:bg-basic/15 cursor-pointer border-b border-b-border'
							>
								<div className='flex size-6 items-center justify-center rounded-md bg-basic/15'>
									<Calendar className='size-3.5 shrink-0 text-basic' />
								</div>
								<span className="text-prime">{year}</span>
								{year === selectedYear && <span className='ml-auto text-xs text-basic'>✓</span>}
							</DropdownMenuItem>
						))}
					</DropdownMenuContent>
				</DropdownMenu>
			</SidebarMenuItem>
		</SidebarMenu>
	)
}
