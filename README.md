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
