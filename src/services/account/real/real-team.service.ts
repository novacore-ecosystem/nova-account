import { apiRequest, ApiError, toQuery } from "@/services/http/api-client";

import type { TeamService } from "../account.service";
import type {
  MemberStats,
  Page,
} from "../account.types";
import {
  applyChange,
  toMember,
  toPermissionDefinition,
  toRole,
  toRoleCode,
  toRoleRow,
  type MemberDto,
  type PermissionDto,
  type RoleDetailDto,
  type RoleRowDto,
} from "./real-team.mappers";

interface PageDto<T> {
  items: T[];
  total: number;
  pageNumber: number;
  pageSize: number;
}

const toPage = <TDto, T>(
  page: PageDto<TDto>,
  map: (dto: TDto) => T,
): Page<T> => ({
  items: page.items.map(map),
  total: page.total,
  pageNumber: page.pageNumber,
  pageSize: page.pageSize,
});

const getMember = async (id: string) =>
  toMember(await apiRequest<MemberDto>("GET", `/admin/members/${id}`));

const getRole = async (id: string) =>
  toRole(await apiRequest<RoleDetailDto>("GET", `/admin/roles/${id}`));

/** Team and roles served by the account service */
export const realTeamService: TeamService = {
  async searchMembers(query) {
    const path = `/admin/members${toQuery({
      search: query.search.trim(),
      status: query.status,
      roleId: query.roleId,
      page: query.pageNumber,
      pageSize: query.pageSize,
    })}`;
    const page = await apiRequest<PageDto<MemberDto>>("GET", path);
    return toPage(page, toMember);
  },

  getMember,

  getMemberStats: () =>
    apiRequest<MemberStats>("GET", "/admin/members/stats"),

  async invite(request) {
    const id = await apiRequest<string>("POST", "/admin/accounts/invitations", {
      email: request.email,
      name: request.name,
      roleIds: request.roleIds,
    });
    return getMember(id);
  },

  async approve(id) {
    await apiRequest("PUT", `/admin/accounts/${id}/approve`);
    return getMember(id);
  },

  async setDisabled(id, disabled) {
    await apiRequest("PUT", `/admin/members/${id}/disabled`, { disabled });
    return getMember(id);
  },

  async resendInvite(id) {
    await apiRequest("POST", `/admin/accounts/${id}/invitation/resend`);
    return getMember(id);
  },

  async changeMemberAccess(id, change) {
    const hasExtraPermissions =
      change.grant.length > 0 || change.revoke.length > 0;
    if (hasExtraPermissions)
      throw new ApiError(
        "NotSupported",
        "Permissions outside roles are not supported yet",
        400,
      );

    await apiRequest("PUT", `/admin/members/${id}/roles`, {
      grant: change.grantRoleIds,
      revoke: change.revokeRoleIds,
    });
    return getMember(id);
  },

  async remove(id) {
    await apiRequest("DELETE", `/admin/users/${id}`);
  },

  async listRoles() {
    const rows = await apiRequest<RoleDetailDto[]>("GET", "/admin/roles");
    return Promise.all(rows.map(row => getRole(row.id)));
  },

  async searchRoles(query) {
    const path = `/admin/roles/rows${toQuery({
      search: query.search.trim(),
      page: query.pageNumber,
      pageSize: query.pageSize,
    })}`;
    const page = await apiRequest<PageDto<RoleRowDto>>("GET", path);
    return toPage(page, toRoleRow);
  },

  getRole,

  async saveRoleInfo(request) {
    if (request.id === null) {
      const id = await apiRequest<string>("POST", "/admin/roles", {
        code: toRoleCode(request.name),
        name: request.name.trim(),
        description: request.description,
      });
      return getRole(id);
    }

    await apiRequest("PUT", `/admin/roles/${request.id}`, {
      name: request.name.trim(),
      description: request.description,
    });
    return getRole(request.id);
  },

  async changeRolePermissions(id, change) {
    const role = await getRole(id);
    await apiRequest("PUT", `/admin/roles/${id}/permissions`, {
      permissions: applyChange(role.permissions, change),
    });
    return getRole(id);
  },

  async deleteRole(id) {
    await apiRequest("DELETE", `/admin/roles/${id}`);
  },

  async listPermissions() {
    const rows = await apiRequest<PermissionDto[]>(
      "GET",
      "/admin/permissions",
    );
    return rows.map(toPermissionDefinition);
  },
};
