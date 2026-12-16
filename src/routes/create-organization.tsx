import { useOrganization, useOrganizationList, useUser } from '@clerk/react'
import { auth, clerkClient } from '@clerk/tanstack-react-start/server'
import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import {
	ArrowLeft,
	Building2,
	Check,
	CheckCircle2,
	Link2,
	Loader2,
	LockKeyhole,
	Trash2,
} from 'lucide-react'
import { useState } from 'react'
import { BrregSearch, type BrregUnit } from '@/components/BrregSearch'
import Header from '@/components/Header'
import { Button } from '@/components/ui/button'
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select'
import { getAuthContext, invalidateAuthContext } from '@/lib/auth'
import {
	registerActiveOrganization,
	setupOrganization,
} from '@/lib/convex/setup-organization'
import { m } from "@/paraglide/messages"

/**
 * Server function to check Clerk directly for hasVsme permission.
 * We use this as a fallback when Convex doesn't know about the user yet
 * (e.g. right after an admin granted them access in Clerk).
 */
const checkClerkHasVsme = createServerFn({ method: 'GET' }).handler(
	async () => {
		const { userId } = await auth()
		if (!userId) return false
		const client = await clerkClient()
		const user = await client.users.getUser(userId)
		return Boolean(user.publicMetadata?.hasVsme)
	},
)

/**
 * Server function to check Clerk directly for the active organization's hasVsme flag.
 * Mirrors checkClerkHasVsme but for the active org. Used as a fallback when Convex
 * doesn't yet know about an org the user was invited to (admin set
 * publicMetadata.hasVsme = true on the org).
 */
const checkClerkOrgHasVsme = createServerFn({ method: 'GET' }).handler(
	async () => {
		const { orgId } = await auth()
		if (!orgId) return false
		const client = await clerkClient()
		const org = await client.organizations.getOrganization({
			organizationId: orgId,
		})
		return Boolean(org.publicMetadata?.hasVsme)
	},
)

/**
 * Route configuration with permission checks
 */
export const Route = createFileRoute('/create-organization')({
	component: CreateOrganizationPage,
	beforeLoad: async () => {
		// Fetch full authentication context
		const authContext = await getAuthContext()
		console.log('Auth context:', authContext)

		// Check 1: User must be authenticated
		if (!authContext) {
			throw redirect({ to: '/sign-in' })
		}

		// Fallback check: if Convex doesn't know about the user's/org's hasVsme
		// permission yet (e.g. user was just invited to an org with hasVsme set),
		// directly check Clerk exactly once for this route to avoid rate limits elsewhere.
		if (!authContext.hasVsme && !authContext.orgHasVsme) {
			try {
				const clerkUserHasVsme = await checkClerkHasVsme()
				const clerkOrgHasVsme = clerkUserHasVsme
					? false
					: await checkClerkOrgHasVsme()
				if (clerkUserHasVsme) {
					authContext.hasVsme = true
				}
				if (clerkOrgHasVsme) {
					authContext.orgHasVsme = true
				}
				if (clerkUserHasVsme || clerkOrgHasVsme) {
					// They have the permission but no DB record yet
					authContext.needsOrgSetup = true
				}
			} catch (err) {
				// Clerk may be unreachable (e.g. transient outage / rate limit, or no
				// request context). Fall through to the Convex-based decision below
				// instead of crashing the route.
				console.warn('Clerk permission fallback failed:', err)
			}
		}

		// No VSME access (neither personal nor org-level) → home
		if (!authContext.hasVsme && !authContext.orgHasVsme) {
			throw redirect({ to: '/' })
		}

		// Already fully set up → dashboard. This must precede the allow fall-through,
		// otherwise a user with both hasVsme and canAccessDashboard would slip through.
		if (authContext.canAccessDashboard) {
			throw redirect({ to: '/app' })
		}

		// User has VSME permission but still needs to set up / register an org
		return { authContext }
	},
})

/**
 * Organization Setup Page Component
 *
 * Custom flow to create organization via Brønnøysund Register Center lookup.
 */
function CreateOrganizationPage() {
	const {
		createOrganization,
		setActive,
		isLoaded: isOrgListLoaded,
	} = useOrganizationList()
	const { user, isLoaded: isUserLoaded } = useUser()
	const { organization } = useOrganization()
	const navigate = useNavigate()

	const [selectedOrg, setSelectedOrg] = useState<BrregUnit | null>(null)
	const [slug, setSlug] = useState('')
	const [isCreating, setIsCreating] = useState(false)
	const [error, setError] = useState<string | null>(null)
	const [step, setStep] = useState<1 | 2 | 3>(1)
	const [email, setEmail] = useState('')
	const [role, setRole] = useState<'admin' | 'member'>('member')
	const [invites, setInvites] = useState<
		Array<{ email: string; role: 'admin' | 'member' }>
	>([])
	const [inviteError, setInviteError] = useState('')

	// Detect "register existing active org" mode: the user is a member of a Clerk org
	// that has hasVsme set but has not been set up in the Convex database yet.
	const activeOrgName = organization?.name ?? null
	const registrationNumber =
		(organization?.publicMetadata?.registrationNumber as string | undefined) ??
		null
	const clerkOrgHasVsme = Boolean(organization?.publicMetadata?.hasVsme)
	const clerkVsmeDb = Boolean(organization?.publicMetadata?.vsmeDb)
	const isRegisterExisting = Boolean(
		organization && clerkOrgHasVsme && !clerkVsmeDb,
	)

	const handleSelect = (org: BrregUnit) => {

		setSelectedOrg(org)
		// Suggest slug: lowercase, replace spaces/special chars with hyphens
		const suggestedSlug = org.navn
			.toLowerCase()
			.replace(/[^a-z0-9\s-]/g, '') // Remove non-alphanumeric chars (except spaces/hyphens)
			.trim()
			.replace(/\s+/g, '-')
		setSlug(suggestedSlug)
		setError(null)
	}

	const handleCreate = async () => {
		if (!selectedOrg || !createOrganization || !setActive) return

		setIsCreating(true)
		setError(null)

		try {
			// 1. Create Organization in Clerk
			const clerkOrg = await createOrganization({
				name: selectedOrg.navn,
				slug: slug,
			})

			// 1.5. Set as active organization (Explicitly)
			await setActive({ organization: clerkOrg.id })

			// 2. Setup Organization in Convex (store extra metadata)
			const result = await setupOrganization({
				data: {
					orgId: clerkOrg.id,
					orgName: clerkOrg.name,
					orgSlug: clerkOrg.slug || slug,
					userEmail: user?.emailAddresses[0]?.emailAddress || '',
					userFirstName: user?.firstName || undefined,
					userLastName: user?.lastName || undefined,
					userName: user?.username || undefined,
					orgNumber: selectedOrg.organisasjonsnummer,
					address: selectedOrg.forretningsadresse
						? {
								street: selectedOrg.forretningsadresse.adresse,
								postalCode: selectedOrg.forretningsadresse.postnummer,
								city: selectedOrg.forretningsadresse.poststed,
								country: selectedOrg.forretningsadresse.land,
								countryCode: selectedOrg.forretningsadresse.landkode,
							}
						: undefined,
					orgForm: selectedOrg.organisasjonsform?.kode,
					website: selectedOrg.hjemmeside,
					naceCode: selectedOrg.naeringskode1?.kode,
					industry: selectedOrg.naeringskode1?.beskrivelse,
					numberEmployees: selectedOrg.antallAnsatte,
					businessModel: selectedOrg.organisasjonsform.kode,
					// TODO: productsAndServices
				},
			})

			if (result.success) {
				// Invalidate auth context cache to ensure fresh data on next navigation
				await invalidateAuthContext()

				setStep(3)
			} else {
				setError(result.error || 'Failed to set up organization in database')
			}
		} catch (err: unknown) {
			console.error('Creation error:', err)
			let msg = 'An unexpected error occurred'
			if (
				typeof err === 'object' &&
				err !== null &&
				'errors' in err &&
				Array.isArray((err as { errors: { message: string }[] }).errors)
			) {
				msg =
					(err as { errors: { message: string }[] }).errors[0]?.message || msg
			} else if (err instanceof Error) {
				msg = err.message
			}
			setError(msg)
		} finally {
			setIsCreating(false)
		}
	}

	const handleRegisterExisting = async () => {
		setIsCreating(true)
		setError(null)
		try {
			const result = await registerActiveOrganization()
			if (result.success) {
				await invalidateAuthContext()
				navigate({ to: '/app' })
			} else {
				setError(result.error || 'Failed to register organization')
			}
		} catch (err: unknown) {
			console.error('Registration error:', err)
			setError(
				err instanceof Error ? err.message : 'An unexpected error occurred',
			)
		} finally {
			setIsCreating(false)
		}
	}

	const handleAddInvite = () => {
		const trimmedEmail = email.trim()
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
			setInviteError('Enter a valid email address.')
			return
		}
		if (
			invites.some(
				(invite) => invite.email.toLowerCase() === trimmedEmail.toLowerCase(),
			) ||
			user?.primaryEmailAddress?.emailAddress.toLowerCase() ===
				trimmedEmail.toLowerCase()
		) {
			setInviteError('This email is already in the list.')
			return
		}
		setInvites([...invites, { email: trimmedEmail, role }])
		setEmail('')
		setInviteError('')
	}

	if (!isOrgListLoaded || !isUserLoaded) {
		return (
			<>
				<Header />
				<div className="min-h-screen flex items-center justify-center">
					<Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
				</div>
			</>
		)
	}

	if (isRegisterExisting && step !== 3) {
		return (
			<>
				<Header />
				<main className="min-h-screen bg-white px-5 py-12 text-[#10274b]">
					<div className="mx-auto max-w-xl">
						<h1 className="mb-2 text-2xl font-bold">
							Register your organization
						</h1>
						<p className="mb-6 text-sm text-[#718096]">
							Register your organization to continue.
						</p>
						<Card className="border-[#dce3ed] shadow-none">
							<CardHeader>
								<CardTitle>Register your organization</CardTitle>
								<CardDescription>
									You are a member of an organization that is ready to be set
									up.
								</CardDescription>
							</CardHeader>
							<CardContent className="space-y-4">
								<div className="grid gap-2">
									<Label>Organization name</Label>
									<Input value={activeOrgName ?? ''} disabled />
								</div>
								<div className="grid gap-2">
									<Label>Registration number</Label>
									<Input value={registrationNumber ?? ''} disabled />
								</div>
								{!registrationNumber && (
									<p className="text-sm text-destructive">
										Your organization does not have a registration number set.
										Ask an administrator to add it before continuing.
									</p>
								)}
								{error && (
									<p role="alert" className="text-sm text-destructive">
										{error}
									</p>
								)}
							</CardContent>
							<CardFooter className="justify-end">
								<Button
									onClick={handleRegisterExisting}
									disabled={!registrationNumber || isCreating}
								>
									{isCreating && <Loader2 className="animate-spin" />}
									{isCreating ? 'Registering...' : 'Register organization'}
								</Button>
							</CardFooter>
						</Card>
					</div>
				</main>
			</>
		)
	}

	const primaryButton =
		'h-9 lg:h-11 rounded-full bg-primary px-6 font-bold text-white hover:bg-primary cursor-pointer'
	const fieldClass =
		'h-9 lg:h-11 border-[#dce3ed] bg-[#f2f4f8] text-[#52647c] disabled:opacity-100'
	const ownerEmail = user?.primaryEmailAddress?.emailAddress

	return (
		<>
			<Header />
			<main className='min-h-screen bg-white px-5 py-8 text-[#10274b] [letter-spacing:0] sm:px-8 sm:py-12'>
				<div className='mx-auto w-full max-w-215'>
					<nav aria-label='Organization setup progress' className='mb-9 flex max-w-135 items-start sm:mb-10'>
						{(["Find organization", "Confirm details", "Invite team"] as const).map((label, index) => {
							const number = index + 1
							return (
								<div key={label} className='flex flex-1 items-start last:flex-none'>
									<div
										className='flex min-w-0 flex-col items-center gap-2 sm:flex-row sm:gap-2'
										aria-current={step === number ? "step" : undefined}
									>
										<span
											className={`flex size-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold sm:size-6 ${step > number ? "border-[#168b56] bg-[#168b56] text-white" : step === number ? "border-primary bg-primary text-white" : "border-[#dce3ed] bg-white text-[#718096]"}`}
										>
											{step > number ? <Check className='size-4' /> : number}
										</span>
										<span
											className={`whitespace-nowrap text-xs ${step === number ? "font-bold text-[#10274b]" : "text-[#718096]"}`}
										>
											<span className='sm:hidden'>
												{index === 0 ? "Find" : index === 1 ? "Confirm" : "Invite team"}
											</span>
											<span className='hidden sm:inline'>{label}</span>
										</span>
									</div>
									{index < 2 && (
										<div
											className={`mx-2 mt-4 h-px flex-1 sm:mt-3 ${step > number ? "bg-[#168b56]" : "bg-[#dce3ed]"}`}
										/>
									)}
								</div>
							)
						})}
					</nav>

					{step === 1 && (
						<>
							<h1 className='text-xl text-primary lg:text-2xl font-bold'>Set up your organization</h1>
							<p className='mt-1 mb-6 text-sm text-[#718096]'>
								Search for your organization in the Brønnøysund Register Center.
							</p>
							<Card className='gap-0 overflow-hidden rounded-xl border-[#dce3ed] py-0 shadow-none'>
								<div className='grid sm:grid-cols-[minmax(0,1fr)_250px]'>
									<CardContent className='p-5 sm:p-6'>
										<BrregSearch
											onSelect={handleSelect}
											onClear={() => setSelectedOrg(null)}
											selectedOrg={selectedOrg}
										/>
										<p className='mt-6 text-xs lg:text-sm text-[#718096] sm:hidden'>
											Can't find your company? <span className='font-semibold text-[#216ed1]'>Enter manually</span>
										</p>
									</CardContent>
									<aside className='hidden bg-[#f5f7fa] p-6 sm:block'>
										<p className='text-xs font-bold uppercase text-[#718096]'>Why we ask</p>
										<ul className='mt-4 list-disc space-y-3 pl-4 text-sm text-[#344b69] marker:text-[#216ed1]'>
											<li>Details auto-filled from the official register</li>
											<li>Used for your CSRD/VSME reports</li>
											<li>You can edit everything later</li>
										</ul>
										<p className='mt-6 border-t border-[#dce3ed] pt-4 text-xs text-[#718096]'>
											Can't find your company? <span className='text-[#216ed1]'>Enter details manually</span>
										</p>
									</aside>
								</div>
								<CardFooter className='flex flex-col gap-3 border-t border-[#e2e8f0] p-5 sm:flex-row sm:justify-between'>
									<p className='hidden text-xs text-[#718096] sm:block'>
										{selectedOrg ? (
											<>
												Selected: <strong className='text-[#10274b]'>{selectedOrg.navn}</strong>
											</>
										) : (
											"Select an organization to continue"
										)}
									</p>
									<Button
										className={`${primaryButton} w-full sm:w-auto`}
										disabled={!selectedOrg}
										onClick={() => setStep(2)}
									>
										Continue
									</Button>
								</CardFooter>
							</Card>
						</>
					)}

					{step === 2 && selectedOrg && (
						<>
							<h1 className='text-xl text-primary lg:text-2xl font-bold'>Confirm your organization</h1>
							<p className='mt-1 mb-6 text-sm text-[#718096]'>
								We filled this in from the Brønnøysund Register Center.
							</p>
							<div className='mb-5 flex items-center gap-4 rounded-xl border border-[#e2e8f0] bg-[#f2f4f8] p-4'>
								<span className='flex size-10 shrink-0 items-center justify-center rounded-full bg-success/[0.10] text-primary'>
									<Building2 className='size-5' />
								</span>
								<div className='min-w-0 flex-1'>
									<p className='wrap-break-word text-sm font-bold'>{selectedOrg.navn}</p>
									<p className='text-xs text-[#718096]'>Org. no. {selectedOrg.organisasjonsnummer}</p>
									<span className='mt-2 inline-block rounded-full bg-[#dcefe7] px-2 py-1 text-xs text-[#168b56] sm:hidden'>
										Verified
									</span>
								</div>
								<span className='hidden rounded-full bg-[#dcefe7] px-3 py-1 text-xs text-[#168b56] sm:block'>
									Verified in register
								</span>
								<Button
									variant='ghost'
									onClick={() => setStep(1)}
									className='text-primary hover:text-white hover:bg-primary cursor-pointer'
								>
									Change
								</Button>
							</div>
							<Card className='gap-0 overflow-hidden rounded-xl border-[#dce3ed] py-0 shadow-none'>
								<CardContent className='space-y-5 p-5 sm:p-6'>
									<div className='grid gap-2'>
										<Label htmlFor='org-name' className='text-xs text-[#56677e]'>
											Organization name
										</Label>
										<div className='relative'>
											<Input
												id='org-name'
												value={selectedOrg.navn}
												readOnly
												className={`${fieldClass} pr-10 text-xs lg:text-md`}
											/>
											<LockKeyhole className='absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#718096]' />
										</div>
									</div>
									<div className='grid gap-2'>
										<Label htmlFor='org-slug' className='text-xs text-[#56677e]'>
											Organization URL
										</Label>
										<div className='flex overflow-hidden rounded-md border border-[#dce3ed] focus-within:border-[#216ed1] focus-within:ring-2 focus-within:ring-[#216ed1]/20'>
											<Input
												id='org-slug'
												value={slug}
												onChange={(event) => setSlug(event.target.value)}
												placeholder='organization-slug'
												className='h-9 lg:h-11 text-sm lg:text-md min-w-0 rounded-none border-0 shadow-none focus-visible:ring-0'
											/>
										</div>
										<p className='text-xs text-[#718096]'>This identifies your organization.</p>
									</div>
									<div className='grid grid-cols-2 gap-3 sm:gap-5'>
										<div className='grid min-w-0 gap-2'>
											<Label htmlFor='org-number' className='text-xs text-[#56677e]'>
												Org. number
											</Label>
											<Input
												id='org-number'
												value={selectedOrg.organisasjonsnummer}
												readOnly
												className={fieldClass + " text-xs lg:text-md"}
											/>
										</div>
										<div className='grid min-w-0 gap-2'>
											<Label htmlFor='org-type' className='text-xs text-[#56677e]'>
												Type
											</Label>
											<Input
												id='org-type'
												value={selectedOrg.organisasjonsform?.beskrivelse ?? ""}
												readOnly
												className={fieldClass + " text-xs lg:text-md"}
											/>
										</div>
									</div>
									{error && (
										<p role='alert' className='rounded-md bg-red-50 p-3 text-xs lg:text-sm text-red-700'>
											{error}
										</p>
									)}
								</CardContent>
								<CardFooter className='flex flex-col-reverse gap-3 border-t border-[#e2e8f0] p-5 sm:flex-row sm:justify-between'>
									<Button variant='ghost' onClick={() => setStep(1)} className='w-full text-[#56677e] sm:w-auto'>
										<ArrowLeft className='size-4' /> Back
									</Button>
									<Button
										className={`${primaryButton} w-full sm:w-auto `}
										onClick={handleCreate}
										disabled={!slug.trim() || isCreating}
									>
										{isCreating && <Loader2 className='animate-spin' />}
										{isCreating ? "Creating organization..." : "Create organization"}
									</Button>
								</CardFooter>
							</Card>
						</>
					)}

					{step === 3 && (
						<>
							<div className='mb-5 flex items-center gap-3 rounded-lg bg-[#e8f5ee] p-3 text-xs lg:text-sm text-success'>
								<CheckCircle2 className='size-5 shrink-0' />
								<span>
									<strong>{selectedOrg?.navn}</strong> is created.
								</span>
							</div>
							<h1 className='text-xl text-primary lg:text-2xl font-bold'>Invite your team</h1>
							<p className='mt-1 mb-6 text-sm text-[#718096]'>
								Add colleagues who will work on your sustainability reporting.
							</p>
							<Card className='gap-0 overflow-hidden rounded-xl border-[#dce3ed] py-0 shadow-none'>
								<CardContent className='space-y-5 p-5 sm:p-6'>
									<form
										onSubmit={(event) => {
											event.preventDefault()
											handleAddInvite()
										}}
										className='grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3 sm:grid-cols-[minmax(0,1fr)_150px_auto]'
									>
										<div className='col-span-2 grid gap-2 sm:col-span-1'>
											<Label htmlFor='invite-email' className='text-xs text-[#56677e]'>
												Email address
											</Label>
											<Input
												id='invite-email'
												type='email'
												value={email}
												onChange={(event) => {
													setEmail(event.target.value)
													setInviteError("")
												}}
												placeholder='name@company.no'
												className='h-9 lg:h-11 text-xs lg:text-md border-[#dce3ed]'
											/>
										</div>
										<div className='grid gap-2'>
											<Label htmlFor='invite-role' className='text-xs text-[#56677e]'>
												Role
											</Label>
											<Select value={role} onValueChange={(value) => setRole(value as "admin" | "member")}>
												<SelectTrigger
													id='invite-role'
													className='h-9 lg:h-11 text-xs lg:text-md w-full border-[#dce3ed]'
												>
													<SelectValue />
												</SelectTrigger>
												<SelectContent>
													<SelectItem value='admin'>Admin</SelectItem>
													<SelectItem value='member'>Member</SelectItem>
												</SelectContent>
											</Select>
										</div>
										<Button type='submit' className={primaryButton}>
											Add
										</Button>
									</form>
									{inviteError && (
										<p role='alert' className='text-xs lg:text-sm text-red-700'>
											{inviteError}
										</p>
									)}
									<div>
										<div className='flex justify-between rounded-md bg-[#f2f4f8] px-4 py-3 text-xs font-bold uppercase text-[#718096]'>
											<span>Email</span>
											<span>Role</span>
										</div>
										<div className='divide-y divide-[#e2e8f0]'>
											{invites.map((invite) => (
												<div key={invite.email} className='flex min-w-0 items-center gap-3 px-3 py-3 text-sm'>
													<span className='min-w-0 flex-1 break-all'>{invite.email}</span>
													<span className='capitalize text-[#56677e]'>{invite.role}</span>
													<Button
														type='button'
														variant='ghost'
														size='icon'
														aria-label={`Remove ${invite.email}`}
														onClick={() => setInvites(invites.filter((item) => item.email !== invite.email))}
													>
														<Trash2 className='size-4 text-[#718096]' />
													</Button>
												</div>
											))}
											{ownerEmail && (
												<div className='flex min-w-0 items-center gap-3 px-3 py-4 text-sm'>
													<span className='min-w-0 flex-1 break-all'>
														{ownerEmail}{" "}
														{/* <span className='ml-1 rounded-full bg-[#f2f4f8] px-2 py-1 text-xs text-[#718096]'>You</span> */}
													</span>
													<span className='text-[#56677e]'>Owner</span>
												</div>
											)}
										</div>
									</div>
									<div className='rounded-md bg-[#f2f4f8] p-4 text-xs text-[#56677e]'>
										<strong className='text-[#10274b]'>Admin</strong> manages the organization and members{" "}
										<span className='mx-2'>·</span> <strong className='text-[#10274b]'>Member</strong> can work on
										reporting
									</div>
									<p className='text-xs text-[#718096]'>Sending invitations is not available yet.</p>
									<Button
										type='button'
										variant='outline'
										disabled
										className='w-full justify-between border-[#dce3ed] sm:w-auto'
									>
										<Link2 className='size-4' /> Copy invite link
									</Button>
								</CardContent>
								<CardFooter className='flex flex-col-reverse gap-3 border-t border-[#e2e8f0] p-5 sm:flex-row sm:justify-between'>
									<Button
										variant='ghost'
										onClick={() => navigate({ to: "/app" })}
										className='w-full text-[#56677e] sm:w-auto'
									>
										Skip for now
									</Button>
									<Button className={`${primaryButton} w-full sm:w-auto`} disabled>
										Send {invites.length > 0 ? `${invites.length} ` : ""}invites
									</Button>
								</CardFooter>
							</Card>
						</>
					)}
				</div>
			</main>
		</>
	)
}
