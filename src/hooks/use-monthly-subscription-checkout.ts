import { useAction, useConvexAuth } from 'convex/react'
import { useState } from 'react'
import { toast } from 'sonner'
import { api } from '../../convex/_generated/api'

export function useMonthlySubscriptionCheckout() {
	const createCheckout = useAction(api.stripe.createSubscriptionCheckout)
	const { isAuthenticated, isLoading } = useConvexAuth()
	const [isCheckingOut, setIsCheckingOut] = useState(false)

	const checkout = async (isAnnual = false) => {

        console.log('isAnnual:', isAnnual)

		if (isAnnual) {
			toast.error('Annual billing is not configured yet.')
			return
		}

		if (!isAuthenticated) {
			window.location.assign('/sign-in')
			return
		}

		setIsCheckingOut(true)
		try {
			const session = await createCheckout({})
			if (!session.url) throw new Error('Stripe did not return a checkout URL.')
			window.location.assign(session.url)
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : 'Unable to start checkout.',
			)
			setIsCheckingOut(false)
		}
	}

	return { checkout, isBusy: isLoading || isCheckingOut }
}