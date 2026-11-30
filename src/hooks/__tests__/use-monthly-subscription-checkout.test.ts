import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useMonthlySubscriptionCheckout } from '../use-monthly-subscription-checkout'

const mocks = vi.hoisted(() => ({
	createCheckout: vi.fn().mockResolvedValue({ url: null }),
	error: vi.fn(),
}))

vi.mock('convex/react', () => ({
	useAction: () => mocks.createCheckout,
	useConvexAuth: () => ({ isAuthenticated: true, isLoading: false }),
}))
vi.mock('sonner', () => ({ toast: { error: mocks.error } }))

afterEach(() => vi.clearAllMocks())

describe('monthly subscription checkout', () => {
	it.each(['start', 'growth'] as const)('sends the %s plan to checkout', async (plan) => {
		const { result } = renderHook(() => useMonthlySubscriptionCheckout())
		await act(async () => { await result.current.checkout(plan) })
		expect(mocks.createCheckout).toHaveBeenCalledWith({ plan })
	})

	it('does not start monthly checkout when annual billing is selected', async () => {
		const { result } = renderHook(() => useMonthlySubscriptionCheckout())
		await act(async () => { await result.current.checkout('start', true) })
		expect(mocks.createCheckout).not.toHaveBeenCalled()
		expect(mocks.error).toHaveBeenCalledWith('Annual billing is not configured yet.')
	})
})