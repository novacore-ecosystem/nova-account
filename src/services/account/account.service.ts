import type {
  AllowedOrigin,
  ApiKey,
  AuditEvent,
  CreatedApiKey,
  InviteRequest,
  AccessChange,
  Member,
  MemberQuery,
  MemberStats,
  Page,
  PageQuery,
  PermissionChange,
  PermissionDefinition,
  Role,
  RoleRow,
  SaveRoleInfoRequest,
  SecuritySettings,
  TenantInfo,
  UpgradeRequest,
} from "@/services/account/account.types";

/** Team, roles and permissions of the signed-in tenant */
export interface TeamService {
  searchMembers(query: MemberQuery): Promise<Page<Member>>;
  getMember(id: string): Promise<Member>;
  getMemberStats(): Promise<MemberStats>;
  invite(request: InviteRequest): Promise<Member>;
  approve(id: string): Promise<Member>;
  setDisabled(id: string, disabled: boolean): Promise<Member>;
  resendInvite(id: string): Promise<Member>;
  /** Fails with OutsideScope when a grant is beyond the tenant scope or the granter */
  changeMemberAccess(
    id: string,
    change: AccessChange,
    granter: string[]): Promise<Member>;
  remove(id: string): Promise<void>;
  /** Every role with its permissions, for pickers; roles stay few */
  listRoles(): Promise<Role[]>;
  searchRoles(query: PageQuery): Promise<Page<RoleRow>>;
  getRole(id: string): Promise<Role>;
  saveRoleInfo(request: SaveRoleInfoRequest): Promise<Role>;
  /** Fails with OutsideScope when a grant is beyond the tenant scope or the granter */
  changeRolePermissions(
    id: string,
    change: PermissionChange,
    granter: string[]): Promise<Role>;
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
