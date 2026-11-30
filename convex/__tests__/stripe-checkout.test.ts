import { convexTest } from 'convex-test'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { api } from '../_generated/api'
import schema from '../schema'

const stripe = vi.hoisted(() => ({
  getOrCreateCustomer: vi.fn().mockResolvedValue({ customerId: 'cus_test' }),
  createCheckoutSession: vi.fn().mockResolvedValue({ sessionId: 'cs_test', url: 'https://checkout.stripe.com/test' }),
}))

vi.mock('@convex-dev/stripe', () => ({
  StripeSubscriptions: class {
    getOrCreateCustomer = stripe.getOrCreateCustomer
    createCheckoutSession = stripe.createCheckoutSession
  },
}))

const modules = {
  './stripe.ts': () => import('../stripe'),
  './_generated/api.js': () => import('../_generated/api'),
}

afterEach(() => {
  vi.unstubAllEnvs()
  vi.clearAllMocks()
})

describe('subscription checkout', () => {
  it.each([
    ['start', 'price_start'],
    ['growth', 'price_growth'],
  ] as const)('uses the configured %s price', async (plan, priceId) => {
    vi.stubEnv('STRIPE_MONTHLY_PAYMENT_START', 'price_start')
    vi.stubEnv('STRIPE_MONTHLY_PAYMENT_GROWTH', 'price_growth')
    vi.stubEnv('SITE_URL', 'https://example.com')
    const client = convexTest(schema, modules).withIdentity({ subject: 'user_123' })

    await client.action(api.stripe.createSubscriptionCheckout, { plan })

    expect(stripe.createCheckoutSession).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ priceId, mode: 'subscription' }),
    )
  })
})