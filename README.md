# nova-account
Tenant Account Administration for team members, roles and permissions within the tenant's granted scope, apps and plans, usage, security, audit, and the app launcher

## What it is for
The admin center of a customer tenant. The owner or an admin uses it to invite team members, give them roles, see which apps and plan the tenant has, review usage and audit history, secure the account, and open any app from one launcher after signing in.

## Scope
**Owns:** team members and invitations, roles and permissions, security settings, tenant audit view, API keys and domains, the app launcher.
**Does not own:** creating tenants, granting apps or the root permission scope, changing plans (`nova-console`, operators only; here the plan and app list are read only); any product work such as content or support.
**Rule:** an admin can grant a user only permissions that are inside the tenant's scope and that the admin holds. The backend enforces it; the UI hides the rest.

## Place in NovaCore
Tenant admin tier. Talks to the account, tenant (read), audit and notification services through the gateway. It is the single sign-on entry of the suite.
Status: Mockup.

## Stack
Next.js 15 (App Router), React 18, TypeScript strict, TanStack Query, react-hook-form + zod, Tailwind, shared packages from `frontend-foundation` and `frontend-nextjs`. Mock-first: all data comes from an in-memory mock backend in `src/services/**/mock`; the backend will follow the contract defined by these screens.

## Run (WSL, Node 22, Yarn 4)
```bash
yarn install
cp .env.example .env.local   # AUTH_MODE=mock for the local demo
yarn dev                     # http://localhost:3003
yarn typecheck && yarn lint && yarn test && yarn build
yarn format
```

## Run against the local backend
`yarn start` (production build) needs `API_BASE_URL=http://localhost:5000` in `.env`, otherwise sign-in answers "API proxy is not configured". For a real sign-in set `AUTH_MODE=accounts` and either `TENANT_CLIENT_KEY` (fixed tenant) or leave it empty to pick a tenant at sign-in (needs `APP_CODE`). Port 3003.

## Demo sign-in (`AUTH_MODE=mock`, never accepted in production builds)
`owner` (all permissions in the tenant scope), `manager` (no security or API keys), `viewer` (read only).
Any non-empty password works. Use the profile menu to reset demo data.

## Docs and tasks
`Tasks/README.md` lists open work. Docs live in `local-docs/`.
