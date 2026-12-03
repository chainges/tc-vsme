'use client'

import { is } from 'date-fns/locale'
import { motion } from 'framer-motion'
import { BadgeQuestionMarkIcon, Check, ChevronRightIcon, CircleDashed, InfoIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { useRef } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from '@/components/ui/tooltip'
import { useExpandable } from '@/hooks/use-expandable'
import { cn } from '@/lib/utils'
import { m } from "@/paraglide/messages"
export type FormStatus = 'not_started' | 'draft' | 'submitted'

interface FormCardProps {
	title: string
	status: FormStatus
	updatedDate: string
	contributor: { name: string; image?: string }
	onClick?: () => void
	toolTip: string
	buttonText?: string
	children?: ReactNode
	module?: 'Basic Module' | 'Comprehensive Module'
	isVolunteer?: boolean
	code: string
	version?: number
}

const STATUS_CONFIG: Record<FormStatus, { label: string; className: string }> =
	{
		not_started: {
			label: 'Not started',
			className:
				'bg-gray-100 border-gray-400 text-gray-500 dark:bg-gray-800 dark:text-gray-400',
		},
		draft: {
			label: 'In progress',
			className:
				'bg-amber-100 border-amber-600 text-amber-600 dark:bg-amber-800 dark:text-amber-300',
		},
		submitted: {
			label: 'Completed',
			className:
				'bg-emerald-100 border-emerald-600 text-emerald-600 dark:bg-emerald-800 dark:text-emerald-300',
		},
	}

export function FormCard({
	title,
	status,
	updatedDate,
	contributor,
	onClick = () => {},
	toolTip,
	buttonText,
	children,
	module,
	code,
	version,
	isVolunteer=false,
}: FormCardProps) {
	const { isExpanded, toggleExpand } = useExpandable()
	const contentRef = useRef<HTMLDivElement>(null)
	const hasHelpButton = Boolean(buttonText)

	const getModuleLabel = (type: 'Basic Module' | 'Comprehensive Module') => {
		switch (type) {
			case 'Basic Module':
				return m["general.basicModule"]()
			case 'Comprehensive Module':
				return m["general.comprehensiveModule"]()
			default:
				return ''
		}
	}

	return (
		<Card
			className={cn(
				"mx-auto w-full gap-0 rounded-xl py-0 transition-all duration-300 hover:shadow-lg",
				module === "Comprehensive Module" && "",
			)}
		>
			

			<CardContent className='flex flex-col px-3 py-3 md:px-4 md:py-4'>
				<div className='relative flex items-center justify-between gap-2'>
				<button
					type='button'
					aria-label={title}
					aria-expanded={isExpanded}
					onClick={toggleExpand}
					className='absolute -inset-4 cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'
				/>
				<div className='flex min-w-0 flex-1 items-center gap-2 md:gap-4'>
					<div className={cn(
	  'flex size-6 shrink-0 items-center justify-center rounded-lg md:size-8',
  module === 'Basic Module'
    ? 'bg-basic/15 text-basic'
    : 'bg-comprehensive/15 text-comprehensive'
)}>
						<span className='text-[10px] font-semibold md:text-xs'>{code}</span>
					</div>
					<div className='min-w-0 flex-1'>
						<h3 className='break-words text-md font-semibold text-prime md:text-lg'>{title}</h3>
						<h4 className='flex flex-wrap items-center gap-x-1 text-[10px] text-muted-foreground md:text-md'>
							{STATUS_CONFIG[status].label} · Updated {updatedDate}
							{isVolunteer && (
								<Badge variant='volunteer' className='ml-0 px-1.5 py-0 text-[9px] md:hidden'>
									Volunteer
								</Badge>
							)}
						</h4>
					</div>
				</div>

				<div className='flex shrink-0 items-center gap-2'>
					{isVolunteer && <Badge variant='volunteer' className='hidden md:inline-flex'>Volunteer</Badge>}
					{hasHelpButton && (
						<Button
							type='button'
							variant='help'
							size='sm'
							className='relative h-6 px-2 text-[10px] md:h-8 md:px-3 md:text-xs'
							onClick={(e) => {
								e.stopPropagation()
								onClick()
							}}
							onPointerDown={(e) => e.stopPropagation()}
						>
							{/* <BadgeQuestionMarkIcon className='size-5 shrink-0' /> */}
							<span>{buttonText}</span>
						</Button>
					)}
					<ChevronRightIcon
						className={cn("size-4 shrink-0 text-mute transition-transform duration-200", isExpanded && "rotate-90")}
					/>
				</div>
				</div>
				<motion.div
					initial={false}
					animate={{
						height: isExpanded ? "auto" : 0,
						opacity: isExpanded ? 1 : 0,
					}}
					transition={{ type: "spring", stiffness: 300, damping: 30 }}
					className='relative overflow-hidden'
				>
					<div ref={contentRef} className='mt-4 border-t border-border pb-4'>
						{/* Children kept mounted to preserve Convex subscriptions */}
						<div className='space-y-4 pt-6'>
							<div className='space-y-2'>{children}</div>
						</div>
					</div>
				</motion.div>

				{/* <div className='space-y-0'>
					<div
						role='button'
						tabIndex={0}
						onClick={toggleExpand}
						onKeyDown={(e) => {
							if (e.key === "Enter" || e.key === " ") {
								e.preventDefault()
								toggleExpand()
							}
						}}
						className='flex items-center lg:hidden justify-between'
					>
						<h3 className='min-w-0 wrap-break-word text-lg font-semibold text-secondary md:text-xl'>
							{title}
						</h3>
						<ChevronRightIcon
							className={cn(
								"h-4 w-4 md:h-6 md:w-6 shrink-0 transition-transform duration-200",
								isExpanded && "rotate-90",
							)}
						/>
					</div>

					
				</div> */}
			</CardContent>

			{/* <CardFooter className='flex items-center gap-2'>
				<Badge variant='secondary' className={STATUS_CONFIG[status].className}>
					{status === "draft" ? <CircleDashed /> : <Check className='font-extrabold! shrink-0 mr-1' />}

					{STATUS_CONFIG[status].label}
				</Badge>
				<div className='ml-auto lg:ml-4 text-right wrap-break-word text-xs md:text-sm text-muted-foreground'>
					Updated: {updatedDate}
				</div>
			</CardFooter> */}
		</Card>
	)
}
