import type {
  AllowedOrigin,
  ApiKey,
  AuditEvent,
  CreatedApiKey,
  InviteRequest,
  Member,
  PermissionDefinition,
  Role,
  SaveRoleRequest,
  SecuritySettings,
  TenantInfo,
  UpgradeRequest,
} from "@/services/account/account.types";

/** Team, roles and permissions of the signed-in tenant */
export interface TeamService {
  listMembers(): Promise<Member[]>;
  invite(request: InviteRequest): Promise<Member>;
  approve(id: string): Promise<Member>;
  setDisabled(id: string, disabled: boolean): Promise<Member>;
  resendInvite(id: string): Promise<Member>;
  /** Fails with OutsideScope when a permission is beyond the tenant scope or the granter */
  setMemberAccess(
    id: string,
    roleIds: string[],
    extraPermissions: string[],
    granter: string[]): Promise<Member>;
  remove(id: string): Promise<void>;
  listRoles(): Promise<Role[]>;
  saveRole(request: SaveRoleRequest, granter: string[]): Promise<Role>;
  deleteRole(id: string): Promise<void>;
  listPermissions(): Promise<PermissionDefinition[]>;
}

/** Tenant facts, plan, security, audit and developer settings */
export interface TenantService {
  getTenant(): Promise<TenantInfo>;
  requestUpgrade(request: UpgradeRequest): Promise<void>;
  getSecurity(): Promise<SecuritySettings>;
  saveSecurity(settings: SecuritySettings): Promise<SecuritySettings>;
  listAudit(): Promise<AuditEvent[]>;
  listApiKeys(): Promise<ApiKey[]>;
  createApiKey(name: string): Promise<CreatedApiKey>;
  revokeApiKey(id: string): Promise<void>;
  listOrigins(): Promise<AllowedOrigin[]>;
  addOrigin(origin: string): Promise<AllowedOrigin>;
  removeOrigin(id: string): Promise<void>;
}
