# AGENTS.md

Instructions for AI coding agents working in this project.

AI tools must not add AI attribution to commits or pull requests, including AI
`Co-Authored-By` trailers or generated-by signatures. Preserve genuine human
attribution.

## What this is

TeamStore is a portfolio project: a self-service platform where organizations
(coaches, clubs, booster groups) build branded team stores from a shared,
print-on-demand blank-product catalog, and buyers shop those stores. It includes
real auth, Convex persistence, artwork uploads, a five-step store builder, and a
cart. Checkout, real payments, and fulfillment are not built.

Stack: React 19, TypeScript, Vite, React Router 7, Convex (database, functions,
auth, file storage), SCSS Modules. The store builder lives in
`packages/store-builder/` and connects to the app through an adapter in
`src/integrations/store-builder/`.

## Proportional engineering

Build for established requirements, not hypothetical scale, threats, or future
flexibility. Reuse existing code, the standard library, native platform features,
and installed dependencies before adding machinery.

- Unknown scale or extensibility defaults to the smaller reversible design. Do
  not infer enterprise, multi-tenant, hostile-user, or compliance requirements.
- Derive trust and data-integrity boundaries from actual reachability: untrusted
  input, auth/session/ownership, shared persisted data, destructive operations,
  payments, secrets, and sensitive data.
- Ask only when an unknown materially changes behavior, architecture, persisted
  data, interoperability, a real security boundary, or cost. Otherwise choose the
  simplest repository-native implementation.
- Add an abstraction, dependency, service, configuration surface, compatibility
  layer, or security mechanism only for a current requirement.
- Simplicity never removes real trust-boundary validation, data-loss prevention,
  accessibility, explicit security requirements, configured tests, or project rules.

## Commands

Package manager: npm.

- Dev server: `npm run dev` (http://localhost:5173)
- Convex backend (run alongside dev): `npm run convex`
- Build: `npm run build` (runs `tsc -b` then `vite build`)
- Preview production build: `npm run preview`
- Lint: `npm run lint`
- Test: `npx vitest run` (`npm test` starts Vitest in watch mode)
- Format: `npm run prettier`

Tests are a gate for logic-bearing changes: new validators, helpers, adapters, or
Convex functions ship with a passing test. UI-only changes are verified in the
browser and with the build. Browser automation is not set up.

## Conventions

- No `any`; use `import type` for type-only imports; no enums or namespaces.
- Functional components, one responsibility each; state as local as possible.
- Each component gets a folder with `Name.tsx` and `Name.module.scss`.
- SCSS modules start with `@use "@/styles" as *;` and use design tokens and
  mixins from `src/styles/`, never hard-coded colors, spacing, radius, or shadows.
- Convex functions validate `args` with `v`, authorize through `convex/lib/authz.ts`,
  and never trust a client-supplied user id. Throw `ConvexError` for expected failures.
- Treat uploaded artwork as untrusted; see `convex/docs/security.md`.
- Read `convex/docs/teamstore-commerce-model.md` before changing the schema or
  building cart, order, or fulfillment features.
- Never edit `convex/_generated/`.
- Prettier: double quotes, semicolons, trailing commas, width 140.
- Accessible by default: semantic HTML, keyboard support, visible focus.
