"use node"

import { createClerkClient } from "@clerk/backend"
import { internalAction } from "./_generated/server"
import { v } from "convex/values"

export const updateVsmeAccess = internalAction({
  args: {
    userId: v.string(),
    hasVsme: v.boolean(),
  },

  handler: async (_, { userId, hasVsme }) => {
    const secretKey = process.env.CLERK_SECRET_KEY

    if (!secretKey) {
      throw new Error("CLERK_SECRET_KEY is missing")
    }

    const clerkClient = createClerkClient({
      secretKey,
    })

    await clerkClient.users.updateUserMetadata(userId, {
      publicMetadata: {
        hasVsme,
      },
    })

    console.log("Clerk VSME access updated", {
      userId,
      hasVsme,
    })
  },
})