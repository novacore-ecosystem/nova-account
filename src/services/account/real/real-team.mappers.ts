import type {
  AppKey,
  Member,
  MemberStatus,
  PermissionDefinition,
  Role,
  RoleRow,
} from "../account.types";

export interface MemberDto {
  id: string;
  name: string;
  email: string;
  status: MemberStatus;
  roleIds: string[];
  extraPermissions: string[];
  lastSignInAt: string | null;
  createdAt: string;
}

export interface RoleDetailDto {
  id: string;
  code: string;
  name: string;
  description: string | null;
  isStatic: boolean;
  permissions: string[];
}

export interface RoleRowDto {
  id: string;
  name: string;
  description: string | null;
  isStatic: boolean;
  permissionCount: number;
  memberCount: number;
}

export interface PermissionDto {
  key: string;
  groupCode: string;
  status: string;
}

const APP_OF_SERVICE: Record<string, AppKey> = {
  "account-service": "account",
  "tenant-service": "account",
  "chat-service": "cs",
  "content-service": "wcm",
  "ai-service": "ai-studio",
  "inventory-service": "oms",
  "product-service": "oms",
};

export const toMember = (dto: MemberDto): Member => ({
  id: dto.id,
  name: dto.name,
  email: dto.email,
  status: dto.status,
  roleIds: dto.roleIds,
  extraPermissions: dto.extraPermissions,
  lastSignInAt: dto.lastSignInAt,
  createdAt: dto.createdAt,
});

export const toRole = (dto: RoleDetailDto): Role => ({
  id: dto.id,
  name: dto.name,
  description: dto.description ?? "",
  permissions: dto.permissions,
  isSystem: dto.isStatic,
});

export const toRoleRow = (dto: RoleRowDto): RoleRow => ({
  id: dto.id,
  name: dto.name,
  description: dto.description ?? "",
  isSystem: dto.isStatic,
  permissionCount: dto.permissionCount,
  memberCount: dto.memberCount,
});

const words = (text: string): string =>
  text
    .split(/[-_]/)
    .filter(Boolean)
    .join(" ");

const capitalize = (text: string): string =>
  text.charAt(0).toUpperCase() + text.slice(1);

/** `account-service:users:view` -> app account, module Users, label View users */
export function toPermissionDefinition(
  dto: PermissionDto,
): PermissionDefinition {
  const [service = "", resource = "", action = ""] = dto.key.split(":");
  const group = capitalize(words(resource || service));

  return {
    key: dto.key,
    app: APP_OF_SERVICE[service] ?? "account",
    module: group,
    label: action
      ? `${capitalize(words(action))} ${words(resource).toLowerCase()}`
      : group,
    description: dto.key,
  };
}

/** Role code the backend expects: lowercase words joined by hyphens */
export function toRoleCode(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Keys after applying a grant/revoke delta to the current ones */
export function applyChange(
  current: string[],
  change: { grant: string[]; revoke: string[] },
): string[] {
  return [
    ...current.filter(key => !change.revoke.includes(key)),
    ...change.grant.filter(key => !current.includes(key)),
  ];
}
