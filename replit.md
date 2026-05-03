# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   └── api-server/         # Express API server
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
│   └── src/                # Individual .ts scripts, run via `pnpm --filter @workspace/scripts run <script>`
├── pnpm-workspace.yaml     # pnpm workspace (artifacts/*, lib/*, lib/integrations/*, scripts)
├── tsconfig.base.json      # Shared TS options (composite, bundler resolution, es2022)
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck` (which runs `tsc --build --emitDeclarationOnly`). This builds the full dependency graph so that cross-package imports resolve correctly. Running `tsc` inside a single package will fail if its dependencies haven't been built yet.
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck; actual JS bundling is handled by esbuild/tsx/vite...etc, not `tsc`.
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array. `tsc --build` uses this to determine build order and skip up-to-date packages.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes live in `src/routes/` and use `@workspace/api-zod` for request and response validation and `@workspace/db` for persistence.

- Entry: `src/index.ts` — reads `PORT`, starts Express
- App setup: `src/app.ts` — mounts CORS, JSON/urlencoded parsing, routes at `/api`
- Routes: `src/routes/index.ts` mounts sub-routers; `src/routes/health.ts` exposes `GET /health` (full path: `/api/health`)
- Depends on: `@workspace/db`, `@workspace/api-zod`
- `pnpm --filter @workspace/api-server run dev` — run the dev server
- `pnpm --filter @workspace/api-server run build` — production esbuild bundle (`dist/index.cjs`)
- Build bundles an allowlist of deps (express, cors, pg, drizzle-orm, zod, etc.) and externalizes the rest

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL. Exports a Drizzle client instance and schema models.

- `src/index.ts` — creates a `Pool` + Drizzle instance, exports schema
- `src/schema/index.ts` — barrel re-export of all models
- `src/schema/<modelname>.ts` — table definitions with `drizzle-zod` insert schemas (no models definitions exist right now)
- `drizzle.config.ts` — Drizzle Kit config (requires `DATABASE_URL`, automatically provided by Replit)
- Exports: `.` (pool, db, schema), `./schema` (schema only)

Production migrations are handled by Replit when publishing. In development, we just use `pnpm --filter @workspace/db run push`, and we fallback to `pnpm --filter @workspace/db run push-force`.

### `lib/api-spec` (`@workspace/api-spec`)

Owns the OpenAPI 3.1 spec (`openapi.yaml`) and the Orval config (`orval.config.ts`). Running codegen produces output into two sibling packages:

1. `lib/api-client-react/src/generated/` — React Query hooks + fetch client
2. `lib/api-zod/src/generated/` — Zod schemas

Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `lib/api-zod` (`@workspace/api-zod`)

Generated Zod schemas from the OpenAPI spec (e.g. `HealthCheckResponse`). Used by `api-server` for response validation.

### `lib/api-client-react` (`@workspace/api-client-react`)

Generated React Query hooks and fetch client from the OpenAPI spec (e.g. `useHealthCheck`, `healthCheck`).

### `artifacts/ludus` (`@workspace/ludus`)

Expo React Native mobile fitness app — "Ludus At Home". Quiet-premium dark athletic aesthetic ("Whoop / Oura energy"): deep navy-leaning black canvas, soft ink whites, a single muted sky-blue accent, Inter typography across the entire app. Design tokens live in `artifacts/ludus/constants/{colors,typography,spacing}.ts` and are consumed by every screen — swap them to retune the system app-wide.

- **Framework**: Expo + Expo Router (file-based routing)
- **Navigation**: Stack navigator in `app/(tabs)/` with screens: index (splash), onboarding, home, generate, workout, victory, progress
- **Fonts**: Oswald (400Regular, 700Bold) + Inter (400Regular, 500Medium) via Google Fonts
- **State**: `context/UserContext.tsx` — UserProfile, WorkoutHistory, streak via AsyncStorage
- **Constants**: `constants/colors.ts` (arenaBlack, arenaGold, etc.), `constants/exercises.ts` (exercise library)

#### Onboarding Flow (conversational chat, post-splash)
- **Design**: Full-screen-per-question layout — Coach Joe large typography, glowing gold orb (top-left), previous answer pill (top-right), right-aligned option pills at bottom
- **Colors**: Background #1C1C1E, coach text white 28px, option pills #2A2A2A → gold on tap
- **Progress**: 4 segmented bar at top, "1 of 4" step indicator, SKIP button
- **Chat Phase**: Coach Joe sends 2 intro messages, then asks 4 questions sequentially:
  1. Training Consistency (starting / some_weeks / consistent)
  2. Session Duration (10-15 / 20-30 / 30+)
  3. Equipment Level (bodyweight / basic / full_gym)
  4. Primary Goal (strength / fat_loss / endurance / wellness)
- **Conditional responses**: Each answer triggers a tailored Coach Joe reply before cross-fade to next question
- **Completion**: Final message "We're locked in. Your arena is ready." → 1.5s delay → navigate to Home
- **Skip**: Applies defaults (some_weeks / 20-30 / bodyweight / wellness), navigates to Home
- **New UserProfile fields**: `trainingConsistency`, `sessionDuration`, `equipmentLevel`, `primaryGoal`, `onboardingSkipped`, `onboardingCompletedAt`
- New UserContext helpers: `mapTrainingConsistencyToLevel()`, `mapPrimaryGoalToGoal()`, `mapEquipmentLevelToEquipment()`

### Subscriptions (RevenueCat)

Real IAP-backed subscriptions wired through RevenueCat. The `subscriptions` table (`lib/db/src/schema/subscriptions.ts`) is the single source of truth for billing state, populated by the RevenueCat webhook.

- **Webhook**: `POST /api/webhooks/revenuecat` (auth via `REVENUECAT_WEBHOOK_AUTH` header — must be added as a **Replit Secret** (not a shared env var), and the same value must be set as the Authorization header in the RevenueCat dashboard's webhook integration). The shared env var was intentionally removed to keep the secret out of `.replit`.
- **API**: `GET /api/subscription` returns the current user's billing state (`{status, plan, trialEndsAt, renewsAt, willRenew, isPaid, store}`).
- **Middleware**: `requirePaid` (`artifacts/api-server/src/middlewares/requirePaid.ts`) is exported but **not applied** anywhere — gating routes is a future product decision.
- **Mobile**: `RevenueCatProvider` (`artifacts/ludus/lib/revenuecat.tsx`) configures `react-native-purchases` and identifies users with `Purchases.logIn(\`clerk:<userId>\`)` so webhook events map back via `users.externalId`. The trial screen calls `purchasePackage` against the current offering and exposes a Restore Purchases button. The `useSubscription` hook (`artifacts/ludus/hooks/useSubscription.ts`) is backed by the generated `useGetSubscription` React Query hook and refetches on app foreground.
- **Seed**: `pnpm --filter @workspace/scripts run seed-revenuecat` provisions the project, apps, products (`ludus_pro_monthly` + `ludus_pro_annual`), entitlement (`pro`), and offering (`default` with `$rc_monthly` and `$rc_annual` packages). Requires the RevenueCat Replit integration to be connected — **the user dismissed the integration prompt**, so the seed script cannot run until they either (a) connect the RevenueCat integration in Replit, or (b) provide a `REVENUECAT_API_KEY` secret manually and we swap `scripts/src/revenueCatClient.ts` to read it.
- **Env vars** (set after seeding): `EXPO_PUBLIC_REVENUECAT_TEST_API_KEY`, `EXPO_PUBLIC_REVENUECAT_IOS_API_KEY`, `EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY`, plus server-side `REVENUECAT_WEBHOOK_AUTH`.

### `scripts` (`@workspace/scripts`)

Utility scripts package. Each script is a `.ts` file in `src/` with a corresponding npm script in `package.json`. Run scripts via `pnpm --filter @workspace/scripts run <script>`. Scripts can import any workspace package (e.g., `@workspace/db`) by adding it as a dependency in `scripts/package.json`.
