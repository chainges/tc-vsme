import { Link, useLocation } from '@tanstack/react-router'
import { type LucideIcon } from 'lucide-react'

import {
	SidebarGroup,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from '@/components/ui/sidebar'

export function NavMain({
	items,
}: {
	items: {
		title: string
		url: string
		icon?: LucideIcon
	}[]
}) {
	const location = useLocation()

	return (
		<SidebarGroup>
			<SidebarMenu>
				{items.map((item) => (
					<SidebarMenuItem key={item.title}>
						<SidebarMenuButton
							asChild
							tooltip={item.title}
							isActive={location.pathname === item.url}
							className='rounded-md border-l-2 text-prime hover:text-prime border-l-transparent data-[active=false]:hover:border-l-teal data-[active=false]:hover:bg-brand/15 data-[active=true]:text-teal data-[active=true]:border-l-teal data-[active=true]:bg-brand/15'
						>
							<Link to={item.url}>
								{item.icon && <item.icon />}
								<span>{item.title}</span>
							</Link>
						</SidebarMenuButton>
					</SidebarMenuItem>
				))}
			</SidebarMenu>
		</SidebarGroup>
	)
}
