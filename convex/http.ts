// import { httpRouter } from "convex/server";
// import {
//   completeReportWebhook,
//   failReportWebhook,
//   updateProgressWebhook,
// } from "./reportMutations";

// const http = httpRouter();

// http.route({
//   path: "/reports/progress",
//   method: "POST",
//   handler: updateProgressWebhook,
// });

// http.route({
//   path: "/reports/complete",
//   method: "POST",
//   handler: completeReportWebhook,
// });

// http.route({
//   path: "/reports/fail",
//   method: "POST",
//   handler: failReportWebhook,
// });

// export default http;

import { httpRouter } from "convex/server";
import { components, internal } from "./_generated/api";
import { registerRoutes } from "@convex-dev/stripe";

const http = httpRouter();

// Register Stripe webhook handler at /stripe/webhook
registerRoutes(http, components.stripe, {
  webhookPath: "/stripe/webhook",
  apiVersion: "2026-10-28.endive", // Optional
  events: {
    "checkout.session.completed": async (ctx, event) => {
      const session = event.data.object

      const userId = session.metadata?.userId

      if (!userId) {
        console.error("Missing Clerk user ID")
        return
      }

      if (
        session.mode !== "subscription" ||
        session.payment_status !== "paid"
      ) {
        return
      }

      await ctx.runAction(
        internal.clerk.updateVsmeAccess,
        {
          userId,
          hasVsme: true,
        }
      )
    },
  },
});

export default http;
