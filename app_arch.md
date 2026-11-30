# Application Architecture (Phase 1)

## Scope

This document records the Phase 1 architecture investigation and Phase 2 source-level React rendering audit requested in `context/performance.md`. No application code, configuration, or dependencies were changed. Bundle output, browser timings, production behavior, React commit durations, and live request counts were not measured.

## High-Level Architecture

The application is a React 19 and TanStack Start application using TanStack Router's file-based routes. Vite builds the client and server bundles, with the Cloudflare Vite plugin and a Worker entry point at `src/server.ts`. Convex is the application data backend, Clerk supplies identity and organization context, and Paraglide handles URL-based locale selection and server request localization.

At a high level, an incoming request passes through `src/server.ts`, where Paraglide's `paraglideMiddleware` wraps TanStack Start's server handler. TanStack Start request middleware in `src/start.ts` runs diagnostic error logging and Clerk middleware. The router is created in `src/router.tsx`; it receives a fresh TanStack Query client and Convex query client from `src/integrations/tanstack-query/root-provider.tsx`, enables the Router/Query SSR integration, and uses the generated route tree in `src/routeTree.gen.ts`.

The root route (`src/routes/__root.tsx`) renders the document shell and wraps route content with Clerk, then Convex-with-Clerk. It also initializes theme behavior, mounts the global notification toaster, and imports the global stylesheet. TanStack development tools are mounted in this root document. Protected routes share `src/routes/_appLayout/route.tsx`, which checks access before rendering the dashboard shell and its child route.

## Request and Rendering Lifecycle

1. Cloudflare invokes the Worker exported from `src/server.ts`.
2. Paraglide middleware resolves locale behavior around the TanStack Start server handler.
3. TanStack Start request middleware logs downstream errors and initializes Clerk request auth.
4. The router factory creates a router with `defaultPreload: "intent"`, scroll restoration, locale URL rewrite hooks, pending/error/not-found UI, and a Query/Convex context.
5. TanStack Router matches the generated route tree. `src/routes/__root.tsx` provides the shared HTML shell and client providers.
6. For `/_appLayout` routes, the `beforeLoad` hook calls the `getAuthContext` server function. It redirects unauthenticated users to `/sign-in`, users without VSME access to `/`, and users needing organization setup to `/create-organization`.
7. An authorized route renders its own component. Data is accessed through both direct Convex React hooks and Convex React Query integration, depending on the feature.
8. The browser hydrates the Start-rendered document and continues with Clerk/Convex client auth and live Convex subscriptions. Exact route-by-route SSR mode and hydration payload behavior have not been profiled.

The router source statically imports the generated route tree, which contains imports for the registered route modules. This does not by itself establish the production chunk boundaries: automatic route splitting and emitted chunk composition must be confirmed from a production build manifest or browser network trace.

## Route Map

The generated route tree (`src/routeTree.gen.ts`) confirms these route families:

| Route family | Routes / purpose | Shared layout |
|---|---|---|
| Public and account | `/`, `/pricing`, `/schedule/`, `/sign-in`, `/sign-up`, `/create-organization` | Root |
| Application | `/app/`, `/app/order`, `/app/emissions`, `/app/targets/`, `/app/social/`, `/app/settings/`, `/app/reports/`, `/app/governance/`, `/app/generate/`, `/app/general/`, `/app/environmental/` | `/_appLayout` |
| Demo and examples | `/about`, `/demo/` and nested examples for forms, tables, Convex, Clerk, AI, SSR, and other integrations | `/_demoLayout` |
| Other | `/demo/i18n`, `/api/remy-chat` | Root |

The protected shell includes the sidebar/navigation, organization switcher, year selector, language and theme controls, and report-generation status/result UI. Those elements persist across child application-route navigation. The root document includes providers and development-tool components across the route tree.

## Data-Fetching Architecture

- `src/integrations/tanstack-query/root-provider.tsx` creates a `ConvexQueryClient` and a TanStack `QueryClient`, assigns Convex's query key hashing and query function as the query defaults, connects the clients, and returns both in router context.
- `src/router.tsx` installs `setupRouterSsrQueryIntegration` using that Query client.
- `src/integrations/convex/provider.tsx` mounts `ConvexProviderWithClerk` with the Convex client and Clerk's `useAuth` hook.
- Application code uses both `convex/react` hooks and `@convex-dev/react-query` query options. For example, the dashboard route subscribes to `api.emissionsQueries.getEmissionsDashboard` with Convex React, while the application layout uses `convexQuery` through TanStack Query for the currently selected XBRL report.
- The auth-context server function uses `ConvexHttpClient` for request-time permission queries. This is separate from the browser's Convex provider and subscriptions.
- Convex schema and backend functions are under `convex/`; `convex/auth.config.ts` configures Clerk JWT verification. `convex.json` externalizes the `mongodb` package from Convex bundling.

No common application-wide `staleTime` or HTTP cache policy is configured in the inspected root query setup. Some individual routes set query policies (for example, report status sets `gcTime: 0`; other route/form code sets a five-minute `staleTime`). The full query-policy inventory belongs in the later Convex and route-performance audit.

## Authentication and Organization Context

Authentication has two connected stages:

- Request authentication: `src/start.ts` installs `clerkMiddleware`; server functions can access the current Clerk session through `auth()`.
- Data authorization: the browser's `ConvexProviderWithClerk` supplies Clerk auth to Convex, while Convex validates JWTs using `convex/auth.config.ts` and application functions use helpers in `convex/_utils/auth.ts`.

For protected route entry, `src/lib/auth/context.ts` calls Clerk `auth()` to obtain user and organization IDs, then checks a module-level in-memory cache keyed by those IDs. On a cache miss it gets a Convex token, creates a `ConvexHttpClient`, fetches the user's permission flags, and, if an organization is selected, fetches organization permission flags. These Convex calls are sequential in the current implementation. The resulting access flags are returned to `beforeLoad` for redirect/access decisions. The cache is process/Worker-instance memory and has no explicit TTL in this file; its lifetime and consistency characteristics under Cloudflare's execution model have not been measured. This observation is not a recommendation to weaken or bypass authorization.

The client also consumes Clerk state directly in places such as the dashboard and navigation, while Convex auth state is independently exposed through `useConvexAuth`. Whether these hooks materially affect startup or navigation latency requires runtime profiling.

## Build, Deployment, and Runtime Configuration

- `vite.config.ts` configures Vite plugins for TanStack Devtools, Paraglide, Content Collections, Cloudflare, TypeScript path aliases, Tailwind CSS, TanStack Start, and the React plugin with `babel-plugin-react-compiler`.
- Paraglide reads `project.inlang/settings.json`, uses English and Norwegian messages, generates into `src/paraglide`, and uses the URL strategy.
- `src/server.ts` is the application Worker entry. `wrangler.toml` declares `dist/client` as static assets, enables `nodejs_compat`, sets compatibility date `2026-04-15`, and enables Cloudflare observability.
- Vite's inspected config does not define explicit `build.rollupOptions`, `manualChunks`, source-map settings, or `optimizeDeps`. No caching headers or asset cache rules were found in the inspected Vite/Worker configuration. This does not rule out platform defaults or rules outside these files.
- `src/router.tsx` initializes Sentry in the browser with `tracesSampleRate: 1.0` and `sendDefaultPii: true`. This confirms instrumentation configuration, not recorded performance data or the actual production sampling behavior.
- `package.json` scripts include dev, production build, preview, tests, staging/production builds and deploys, plus Storybook. No bundle-analyzer script is declared.

## Dependency Inventory

The manifest contains the following direct runtime dependencies. The source scan confirmed these important usage groups: Clerk and Convex for identity/data; TanStack Start/Router/Query/Form/Store/Table for routing, data, and forms; Highcharts on the dashboard and emissions UI; Google Maps in property-location UI; MongoDB in Convex integration code; TanStack AI in assistant/demo modules; Sentry in router setup; Radix, Lucide, Framer Motion, and standard UI helpers in components; Faker in demo data. Other listed packages may be used in less central modules; confirming every import and whether every package is reachable from production routes requires a dedicated dependency/bundle pass.

**Runtime dependencies**

`@clerk/react`, `@clerk/tanstack-react-start`, `@clerk/ui`, `@convex-dev/react-query`, `@faker-js/faker`, `@googlemaps/js-api-loader`, `@highcharts/react`, `@radix-ui/react-accordion`, `@radix-ui/react-checkbox`, `@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-label`, `@radix-ui/react-radio-group`, `@radix-ui/react-select`, `@radix-ui/react-separator`, `@radix-ui/react-slot`, `@radix-ui/react-switch`, `@radix-ui/react-tooltip`, `@sentry/tanstackstart-react`, `@storybook/react-vite`, `@tailwindcss/vite`, `@tanstack/ai`, `@tanstack/ai-anthropic`, `@tanstack/ai-client`, `@tanstack/ai-gemini`, `@tanstack/ai-ollama`, `@tanstack/ai-openai`, `@tanstack/ai-react`, `@tanstack/match-sorter-utils`, `@tanstack/react-ai-devtools`, `@tanstack/react-devtools`, `@tanstack/react-form`, `@tanstack/react-form-devtools`, `@tanstack/react-query`, `@tanstack/react-query-devtools`, `@tanstack/react-router`, `@tanstack/react-router-devtools`, `@tanstack/react-router-ssr-query`, `@tanstack/react-start`, `@tanstack/react-store`, `@tanstack/react-table`, `@tanstack/store`, `@types/google.maps`, `class-variance-authority`, `clsx`, `cmdk`, `convex`, `country-data-list`, `date-fns`, `framer-motion`, `highcharts`, `highlight.js`, `lucide-react`, `marked`, `mongodb`, `radix-ui`, `react`, `react-circle-flags`, `react-day-picker`, `react-dom`, `sonner`, `storybook`, `tailwind-merge`, `tailwindcss`, `tailwindcss-animate`, `vite-tsconfig-paths`, `zod`.

**Development dependencies**

`@biomejs/biome`, `@cloudflare/vite-plugin`, `@content-collections/core`, `@content-collections/vite`, `@edge-runtime/vm`, `@inlang/paraglide-js`, `@tanstack/devtools-event-client`, `@tanstack/devtools-vite`, `@testing-library/dom`, `@testing-library/react`, `@types/node`, `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `babel-plugin-react-compiler`, `convex-test`, `cross-env`, `jsdom`, `typescript`, `vite`, `vitest`, `wrangler`.

## Project Structure Relevant to Performance Work

- `src/routes/`: file-based route definitions, protected and demo layouts, and route tests.
- `src/components/`, `src/hooks/`, `src/lib/`, `src/data/`: shared UI, state/form hooks, feature utilities, and demo data.
- `src/integrations/`: Clerk, Convex, and TanStack Query provider/integration setup.
- `src/paraglide/`, `messages/`, `project.inlang/`: generated localization runtime/messages and source locale configuration.
- `convex/`: schema, queries, mutations, actions, auth helpers, MongoDB integration, and generated API types.
- `content/`, `content-collections.ts`: content-collection inputs and configuration.
- `public/`: static assets.
- `docs/`, `plans/`, `context/`: project documentation, feature plans, and working notes.
- `dist/` and `node_modules/` exist in the current workspace, but their contents were not measured or analyzed for this Phase 1 document.

## Existing Performance Signals and Gaps

**Confirmed from source/configuration:** intent route preloading; Query/Convex client integration with SSR setup; route-level query cache options in some modules; process-memory auth-context caching; Sentry tracing configuration; Cloudflare observability; generated Paraglide messages; globally mounted provider and devtool code.

**Not established by this architecture pass:** production chunk boundaries and sizes, whether demo/devtools code is excluded from production output, first-load transfer and parse cost, SSR versus hydration cost on real routes, Web Vitals, query payload sizes/latencies, subscription counts, cache hit rates, Worker CPU duration, or production caching headers as observed over HTTP.

## Follow-Up Measurements for Later Audit Phases

1. Build with the configured production mode and inspect emitted client/server manifests and largest chunks; specifically verify route chunks, Highcharts, AI/demo modules, Paraglide messages, and root devtools reachability.
2. Profile cold and warm authenticated navigation through `/app/`, `/app/environmental/`, `/app/social/`, `/app/governance/`, and `/app/generate/`; capture network waterfalls, hydration, and Web Vitals.
3. Trace the protected `beforeLoad` auth check and Convex queries, including cold-cache and warm-cache cases, while validating organization isolation.
4. Audit Convex query indexes, result sizes, subscriptions, and call sites; inspect the emissions dashboard and report-generation status as shared/global reads.
5. Measure a production Worker request and inspect response/cache headers and asset caching separately from local development behavior.

These are measurement tasks, not conclusions. No performance numbers are asserted in this file.

## Phase 2: React Rendering Performance

### Scope and Confidence

This is a static source review of the production application routes, shared application layout, common form components, dashboard charts, and form-store subscriptions. Demo-only routes were not treated as production hot paths. Findings below identify code paths that create unnecessary work or have a credible render-cost risk; user-visible impact and duration still require React Profiler/browser measurements. No memoization is recommended by default, particularly because `babel-plugin-react-compiler` is enabled in `vite.config.ts`.

### Prioritized Findings

| ID | Priority / confidence | Location | Finding |
|---|---|---|---|
| R-01 | High / confirmed mount behavior, impact strongly suspected | `src/components/ui/expandable-card-simple.tsx` `FormCard`; `src/hooks/use-form-submission.ts`; reporting route components | Collapsed reporting forms remain mounted. |
| R-02 | Medium / confirmed object recreation, chart cost needs profiling | `src/routes/_appLayout/app/index.tsx` `RouteComponent` | Dashboard recreates chart option/data objects during parent renders. |
| R-03 | Medium / confirmed state ownership, impact strongly suspected | `src/routes/_appLayout/app/environmental/index.tsx` `EnvironmentalPage`; `src/routes/_appLayout/app/general/index.tsx` `GeneralPage` | Help-sheet state lives above large form-card trees. |
| R-04 | Low-Medium / plausible, needs React Profiler confirmation | `src/routes/_appLayout/route.tsx` `RouteComponent` | A live report-status query is owned by the shared application layout. |

#### R-01: Collapsed Forms Still Mount and Subscribe

- **Evidence:** `FormCard` renders `children` unconditionally inside a `motion.div` whose height and opacity are set to zero while collapsed. Its source comment explicitly says children stay mounted to preserve Convex subscriptions. Reporting pages pass complete form components as children: environmental renders B3-B7 and conditional C3-C4 forms; social renders B8-B10 and conditional C5-C7 forms; general renders B1-B2 and conditional C1-C2 forms; governance renders B11 and conditional C8-C9 forms.
- **Cause:** CSS/animation hides the subtree visually but does not stop React mounting it. Each form using `useFormSubmission` immediately creates a Convex `useQuery`, form store, and state/effect work. B3 additionally starts an emissions action when mounted. Consequently, loading a reporting route can initialize forms and live queries the user has not opened.
- **Severity:** High potential impact on initial reporting-route mount, subscription count, and memory; exact cost is not measured. This is the strongest Phase 2 finding because the mounted work is directly established by source.
- **Best solution:** Add lazy content mounting to `FormCard`: mount children on the first expansion, then keep them mounted until the route is left. This avoids initial work for untouched forms while preserving unsaved field state when an already-opened form is collapsed. If profiling later shows that previously opened collapsed forms still consume too much, evaluate unmount-on-collapse only with an explicit persistence strategy for unsaved form values and a test for query resubscription behavior.
- **Risk/tradeoff:** First expansion incurs that form's initialization/loading cost. Unmounting on every collapse without persisting form state could discard edits and cause repeated query/subscription setup, so it is not the first recommendation.
- **Verification:** Record React Profiler mount/commit counts and Convex active-query counts when entering each reporting route before and after. On each route, open a form, edit a value, collapse/reopen it, and verify the value remains. Confirm untouched forms issue no form-specific query until first expansion.

#### R-02: Dashboard Rebuilds Highcharts Inputs on Renders

- **Evidence:** `src/routes/_appLayout/app/index.tsx` creates `years`, `locationBasedData`, `labelStyle`, `chartOptions`, and `stats` inside `RouteComponent`. Its `stats.map` callback creates `miniData` and a new `miniOptions` object for each of four chart cards. The route subscribes to Clerk user/organization state, Convex auth and emissions data, and the selected-year store.
- **Cause:** Any parent render reconstructs all chart option/data references. Highcharts may process changed options and update chart instances even when the emissions data relevant to a chart did not change. The precise update behavior depends on the installed wrapper and React Compiler output, so the cost is not assumed from object identity alone.
- **Severity:** Medium potential impact on dashboard interaction and chart update CPU; profile required to confirm repeated chart updates.
- **Best solution:** Profile a dashboard render caused only by a selected-year change and by unrelated auth state changes. If Highcharts instances update unnecessarily, extract each chart/card into a narrow component with primitive/data props, move invariant year/stat definitions to module scope, and memoize only the option objects whose recalculation is shown to trigger expensive updates. Preserve data-driven updates for the changed series.
- **Risk/tradeoff:** Stale chart data or options if dependencies are incomplete. Avoid adding blanket `memo`, `useMemo`, or `useCallback`; verify the React Compiler is not already stabilizing these expressions.
- **Verification:** In React DevTools Profiler, compare commit duration and chart component render/update counts for the same selected-year and emissions-data transitions. Check that changing emissions data still updates all intended charts and selected-year totals.

#### R-03: Help-Sheet Toggles Rerender Large Reporting Trees

- **Evidence:** `EnvironmentalPage` owns five independent help-sheet booleans and renders the form cards and sheets in the same component. `GeneralPage` similarly owns `isInitiativesHelpOpen` above its form cards. Each state update reruns the route component and reconciles the complete card subtree; under the current R-01 behavior, all form children are mounted during that update.
- **Cause:** UI state used only by help dialogs is located at a parent that also renders many forms. Opening or closing help therefore schedules work for unrelated reporting UI.
- **Severity:** Medium potential impact during help interactions, amplified by R-01; no commit timings are available.
- **Best solution:** Move each help dialog's open state into a small help-trigger/dialog component (or otherwise isolate it from the route's form-card renderer). Keep the route component responsible only for report data and form-card composition. Do not memoize every card as a workaround; reduce the state update's component ownership first.
- **Risk/tradeoff:** Slight component/API refactor and care needed to retain accessible trigger/dialog behavior. No data behavior should change.
- **Verification:** Profile opening/closing each help sheet and confirm form-card/form subtrees do not render as a consequence; verify each dialog still opens from its matching card and closes correctly.

#### R-04: Report Progress Subscription Sits in the Shared Layout

- **Evidence:** `src/routes/_appLayout/route.tsx` reads `reportStore.reportId`, subscribes to `getReportById`, and keeps dismissal state in `RouteComponent`, which also renders the persistent sidebar, header, and `<Outlet />`.
- **Cause:** Report status changes update a component high in the protected route tree. This can cause the shared shell and outlet subtree to be reconciled for progress changes that are unrelated to the active page. The precise amount of child work depends on Router/React behavior and needs profiling.
- **Severity:** Low-Medium; updates are likely limited to report-generation periods, so broad refactoring is not justified without evidence.
- **Best solution:** If profiling shows expensive outlet commits during report status updates, move the report ID subscription, result-dialog state, and progress/result UI into a dedicated child component rendered by the layout. Keep the parent layout independent of report query updates; preserve the same report status and dismissal behavior.
- **Risk/tradeoff:** More component boundaries and potential changes to dialog lifetime. Ensure report completion still opens the result dialog once and dismissal/reopen behavior is unchanged.
- **Verification:** While a report transitions through queued/processing/completed states, profile layout and active route commits. The isolated implementation should update the report UI without rerendering the active route content; validate result dialog behavior.

### Reviewed Patterns That Do Not Currently Justify an Optimization

- **Form subscriptions:** Most inspected production forms use `form.AppField`, selector-based `form.Subscribe`, or `useStore` selectors for specific values. `useFormSubmission` validates with the schema on submit, not on each keystroke. This is a good baseline; do not replace it with broad subscriptions or blanket memoization. The broad `state.values` subscription found in `src/components/forms/temp.tsx` belongs to a temporary form module and should only be included in a production-path audit if that module is confirmed reachable.
- **Targets calculations:** `src/routes/_appLayout/app/targets/-hooks.ts` already memoizes derived data in several hooks. `ReportReadiness` in `src/routes/_appLayout/app/generate/index.tsx` rebuilds small maps/lists from a fixed set of readiness modules on render; source evidence does not establish a meaningful cost. Profile before optimizing.
- **Reports list:** `src/routes/_appLayout/app/reports/index.tsx` filters and sorts the report result when it renders. The collection size is unknown, so there is no evidence yet for virtualization or memoization. Measure result cardinality and render cost first.
- **Large tables/virtualization:** The reviewed app routes include form tables and target/emissions tables, but row counts and scroll/render timings are unknown. No virtualization recommendation is made until real row counts and interaction traces show a bottleneck.
- **Target forms:** `TargetsPage` constructs the main, scope 1, scope 2, and scope 3 form controllers before rendering tabs. This is extra initialization, but each controller's actual cost and whether inactive tab content is otherwise mounted have not been measured. Treat as a profiling candidate, not a confirmed bottleneck.
- **React Compiler:** `vite.config.ts` enables `babel-plugin-react-compiler`. Its presence is not proof that expensive chart updates or parent renders are optimized; inspect actual profiler behavior before adding manual memoization.

### Phase 2 Measurement Status

| Measurement | Status |
|---|---|
| React Profiler commit durations for dashboard/reporting pages | Not Measured |
| Render counts while editing one form field | Not Measured |
| Convex subscription/query count for collapsed forms | Not Measured; source shows the form components mount, but live counts were not captured |
| Highcharts update count for unrelated dashboard renders | Not Measured |
| DOM/memory impact of keeping all collapsed form trees mounted | Not Measured |

### Recommended Implementation Order (Pending Approval)

1. Prototype lazy-on-first-expand `FormCard` mounting and verify preservation of edits after collapse/reopen. This has the strongest source evidence and the broadest likely impact.
2. Isolate help-dialog state from environmental/general form-card trees; verify with Profiler that help interactions stop rerendering unrelated forms.
3. Profile dashboard chart updates; stabilize/extract chart inputs only if chart update work is demonstrated.
4. Profile report-status updates; isolate the subscription from `<Outlet />` only if active route commits are measurably affected.

These are audit recommendations only. No optimization has been implemented or approved in this change.