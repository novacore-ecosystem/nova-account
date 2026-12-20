export type AppKey = "account" | "wcm" | "cs" | "ai-studio" | "oms";

export interface PermissionDefinition {
  key: string;
  app: AppKey;
  /** Group of the permission inside its app */
  module: string;
  label: string;
  description: string;
}

export type MemberStatus = "Active" | "Pending" | "Invited" | "Disabled";

export interface Member {
  id: string;
  name: string;
  email: string;
  status: MemberStatus;
  roleIds: string[];
  /** Permissions granted directly, on top of the roles */
  extraPermissions: string[];
  lastSignInAt: string | null;
  createdAt: string;
}

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  /** System roles cannot be deleted */
  isSystem: boolean;
}

/** Name and description only; permissions change through `PermissionChange` */
export interface SaveRoleInfoRequest {
  id: string | null;
  name: string;
  description: string;
}

/** Only what changed, so each save carries a small payload */
export interface PermissionChange {
  grant: string[];
  revoke: string[];
}

export interface AccessChange {
  grantRoleIds: string[];
  revokeRoleIds: string[];
  grant: string[];
  revoke: string[];
}

export interface Page<T> {
  items: T[];
  total: number;
  pageNumber: number;
  pageSize: number;
}

export interface PageQuery {
  search: string;
  pageNumber: number;
  pageSize: number;
}

export interface MemberQuery extends PageQuery {
  status: MemberStatus | "";
  roleId: string;
}

export interface MemberStats {
  total: number;
  active: number;
  pending: number;
  invited: number;
  disabled: number;
}

/** Row of the role list; permission keys load on demand */
export interface RoleRow {
  id: string;
  name: string;
  description: string;
  isSystem: boolean;
  permissionCount: number;
  memberCount: number;
}

export interface InviteRequest {
  email: string;
  name: string;
  roleIds: string[];
}

export interface TenantApp {
  key: AppKey;
  name: string;
  /** Granted by the platform operators; read only here */
  granted: boolean;
}

export interface UsageMetric {
  key: string;
  label: string;
  used: number;
  limit: number;
  unit: string;
}

export interface TenantInfo {
  id: string;
  name: string;
  plan: { name: string; renewsAt: string };
  apps: TenantApp[];
  usage: UsageMetric[];
  /** Ceiling of permissions the platform granted to this tenant */
  scope: string[];
}

export interface AuditEvent {
  id: string;
  at: string;
  actor: string;
  action: string;
  target: string;
  detail: string;
}

export interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  createdAt: string;
  lastUsedAt: string | null;
  revoked: boolean;
}

export interface CreatedApiKey {
  key: ApiKey;
  /** Shown once, never stored */
  secret: string;
}

export interface SecuritySettings {
  minPasswordLength: number;
  sessionHours: number;
  requireMfa: boolean;
}

export interface AllowedOrigin {
  id: string;
  origin: string;
  addedAt: string;
}

export interface UpgradeRequest {
  plan: string;
  message: string;
}
