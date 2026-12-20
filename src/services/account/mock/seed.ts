import type {
  AllowedOrigin,
  ApiKey,
  AuditEvent,
  Member,
  PermissionDefinition,
  Role,
  SecuritySettings,
  TenantInfo,
} from "@/services/account/account.types";

/** Fixed reference instant so the seeded data is the same on every load */
export const SEED_BASE = Date.parse("2026-12-19T10:00:00.000Z");
export const ago = (hours: number) =>
  new Date(SEED_BASE - hours * 3600_000).toISOString();

export const TENANT_ID = "tenant-acme";
export const TENANT_NAME = "Acme Retail";
export const ACTOR = "Mina Tran";

const p = (
  key: string,
  app: PermissionDefinition["app"],
  label: string,
  description: string): PermissionDefinition => ({ key, app, label, description });

export const PERMISSION_CATALOG: PermissionDefinition[] = [
  p(
    "account-user:view",
    "account",
    "View team",
    "See members and invitations"),
  p(
    "account-user:manage",
    "account",
    "Manage team",
    "Invite, approve, disable and remove members"),
  p(
    "account-role:view",
    "account",
    "View roles",
    "See roles and permissions"),
  p(
    "account-role:manage",
    "account",
    "Manage roles",
    "Create and edit roles"),
  p(
    "account-tenant:view",
    "account",
    "View plan and apps",
    "See the plan, apps and usage"),
  p(
    "account-security:manage",
    "account",
    "Manage security",
    "Change security settings"),
  p(
    "account-audit:view",
    "account",
    "View audit log",
    "Read the tenant audit log"),
  p(
    "account-apikey:manage",
    "account",
    "Manage API keys",
    "Create keys and allowed origins"),
  p(
    "content:view",
    "wcm",
    "View content",
    "Read articles and categories"),
  p(
    "content:manage",
    "wcm",
    "Manage content",
    "Write and publish articles"),
  p(
    "catalog:view",
    "wcm",
    "View catalog",
    "Read products and categories"),
  p(
    "catalog:manage",
    "wcm",
    "Manage catalog",
    "Edit products and categories"),
  p(
    "media:view",
    "wcm",
    "View media",
    "Browse the media library"),
  p(
    "media:manage",
    "wcm",
    "Manage media",
    "Upload and delete media"),
  p(
    "website:view",
    "wcm",
    "View website",
    "See pages, navigation and SEO"),
  p(
    "website:manage",
    "wcm",
    "Manage website",
    "Edit pages, navigation and SEO"),
  p(
    "cs-conversation:view",
    "cs",
    "View conversations",
    "Read conversations"),
  p(
    "cs-conversation:reply",
    "cs",
    "Reply to customers",
    "Accept, reply and transfer"),
  p(
    "cs-request:view",
    "cs",
    "View requests",
    "Read contact requests"),
  p(
    "cs-request:manage",
    "cs",
    "Manage requests",
    "Assign and answer requests"),
  p(
    "cs-mailbox:view",
    "cs",
    "View mailbox",
    "Read support email"),
  p(
    "cs-mailbox:manage",
    "cs",
    "Manage mailbox",
    "Connect and reply by email"),
  p(
    "cs-settings:manage",
    "cs",
    "Manage support settings",
    "Routing, hours and widget"),
  p(
    "cs-analytics:view",
    "cs",
    "View support analytics",
    "Response and workload reports"),
  p(
    "ai-config:view",
    "ai-studio",
    "View AI configuration",
    "Read models and routing"),
  p(
    "ai-config:manage",
    "ai-studio",
    "Manage AI configuration",
    "Change models and routing"),
  p(
    "ai-context:view",
    "ai-studio",
    "View AI context",
    "Read files and contexts"),
  p(
    "ai-context:manage",
    "ai-studio",
    "Manage AI context",
    "Edit files and contexts"),
  p(
    "ai-marketplace:browse",
    "ai-studio",
    "Browse AI marketplace",
    "Find context packages"),
  p(
    "ai-marketplace:share",
    "ai-studio",
    "Share AI packages",
    "Publish and approve packages"),
  p(
    "oms-order:view",
    "oms",
    "View orders",
    "Read orders"),
  p(
    "oms-order:manage",
    "oms",
    "Manage orders",
    "Process orders"),
  p(
    "oms-stock:manage",
    "oms",
    "Manage stock",
    "Adjust inventory"),
];

/** The platform did not grant the Order Management permissions to this tenant */
const OUT_OF_SCOPE = new Set([
  "oms-order:view",
  "oms-order:manage",
  "oms-stock:manage",
]);
const ALL_KEYS = PERMISSION_CATALOG.map(x => x.key);
export const TENANT_SCOPE = ALL_KEYS.filter(k => !OUT_OF_SCOPE.has(k));

const only = (prefixes: string[]) =>
  TENANT_SCOPE.filter(k => prefixes.some(x => k.startsWith(x)));

export const seedRoles = (): Role[] => [
  {
    id: "role-owner",
    name: "Tenant Owner",
    description: "Full access inside the tenant scope",
    permissions: [...TENANT_SCOPE],
    isSystem: true,
  },
  {
    id: "role-manager",
    name: "Team Manager",
    description: "Runs the team, content and support",
    permissions: TENANT_SCOPE.filter(
      k => !k.startsWith("account-security") && k !== "account-apikey:manage",
    ),
    isSystem: false,
  },
  {
    id: "role-editor",
    name: "Content Editor",
    description: "Writes and publishes website content",
    permissions: only(["content:", "media:", "catalog:", "website:view"]),
    isSystem: false,
  },
  {
    id: "role-agent",
    name: "Support Agent",
    description: "Answers customers",
    permissions: only([
      "cs-conversation",
      "cs-request",
      "cs-mailbox:view",
      "cs-analytics",
    ]),
    isSystem: false,
  },
  {
    id: "role-viewer",
    name: "Viewer",
    description: "Read-only access",
    permissions: TENANT_SCOPE.filter(
      k => k.endsWith(":view") || k.endsWith(":browse"),
    ),
    isSystem: false,
  },
];

const member = (
  id: string,
  name: string,
  email: string,
  status: Member["status"],
  roleIds: string[],
  signedIn: number | null,
  created: number): Member => ({
  id,
  name,
  email,
  status,
  roleIds,
  extraPermissions: [],
  lastSignInAt: signedIn === null ? null : ago(signedIn),
  createdAt: ago(created),
});

export const seedMembers = (): Member[] => [
  member(
    "usr-mina",
    "Mina Tran",
    "mina.tran@acme.test",
    "Active",
    ["role-owner"],
    1,
    2400),
  member(
    "usr-leo",
    "Leo Nguyen",
    "leo.nguyen@acme.test",
    "Active",
    ["role-manager"],
    5,
    1900),
  member(
    "usr-ava",
    "Ava Pham",
    "ava.pham@acme.test",
    "Active",
    ["role-viewer"],
    30,
    900),
  member(
    "usr-kai",
    "Kai Le",
    "kai.le@acme.test",
    "Active",
    ["role-editor"],
    3,
    700),
  member(
    "usr-noa",
    "Noa Vo",
    "noa.vo@acme.test",
    "Active",
    ["role-agent"],
    2,
    650),
  member(
    "usr-zed",
    "Zed Bui",
    "zed.bui@acme.test",
    "Pending",
    [],
    null,
    20),
  member(
    "usr-ivy",
    "Ivy Hoang",
    "ivy.hoang@acme.test",
    "Invited",
    ["role-agent"],
    null,
    60),
  member(
    "usr-sam",
    "Sam Do",
    "sam.do@acme.test",
    "Disabled",
    ["role-editor"],
    800,
    1500),
];

export const seedTenant = (): TenantInfo => ({
  id: TENANT_ID,
  name: TENANT_NAME,
  plan: { name: "Business", renewsAt: ago(-24 * 40) },
  apps: [
    { key: "account", name: "Nova Account", granted: true },
    { key: "wcm", name: "Nova WCM", granted: true },
    { key: "cs", name: "Nova CS", granted: true },
    { key: "ai-studio", name: "Nova AI Studio", granted: true },
    { key: "oms", name: "Nova OMS", granted: false },
  ],
  usage: [
    { key: "seats", label: "Team seats", used: 7, limit: 10, unit: "seats" },
    { key: "storage", label: "Storage", used: 3.4, limit: 20, unit: "GB" },
    {
      key: "ai",
      label: "AI tokens this month",
      used: 1.8,
      limit: 5,
      unit: "M tokens",
    },
    {
      key: "chat",
      label: "Chat conversations this month",
      used: 412,
      limit: 2000,
      unit: "",
    },
  ],
  scope: [...TENANT_SCOPE],
});

export const seedSecurity = (): SecuritySettings => ({
  minPasswordLength: 10,
  sessionHours: 12,
  requireMfa: false,
});

const audit = (
  id: number,
  hours: number,
  actor: string,
  action: string,
  target: string,
  detail: string): AuditEvent => ({
  id: `aud-${id}`,
  at: ago(hours),
  actor,
  action,
  target,
  detail,
});

export const seedAudit = (): AuditEvent[] => [
  audit(
    1,
    2,
    "Mina Tran",
    "Role updated",
    "Support Agent",
    "Added cs-analytics:view"),
  audit(
    2,
    6,
    "Mina Tran",
    "Member invited",
    "ivy.hoang@acme.test",
    "Role Support Agent"),
  audit(
    3,
    20,
    "Leo Nguyen",
    "Member approved",
    "Noa Vo",
    ""),
  audit(
    4,
    48,
    "Mina Tran",
    "API key created",
    "Website widget",
    ""),
  audit(
    5,
    72,
    "Mina Tran",
    "Security updated",
    "Password length",
    "8 to 10"),
  audit(
    6,
    120,
    "Leo Nguyen",
    "Member disabled",
    "Sam Do",
    ""),
];

export const seedKeys = (): ApiKey[] => [
  {
    id: "key-1",
    name: "Website widget",
    prefix: "nk_live_8f3a",
    createdAt: ago(48),
    lastUsedAt: ago(1),
    revoked: false,
  },
  {
    id: "key-2",
    name: "Old integration",
    prefix: "nk_live_21bc",
    createdAt: ago(2000),
    lastUsedAt: null,
    revoked: true,
  },
];

export const seedOrigins = (): AllowedOrigin[] => [
  { id: "org-1", origin: "https://www.acme-retail.test", addedAt: ago(900) },
  { id: "org-2", origin: "https://shop.acme-retail.test", addedAt: ago(300) },
];
