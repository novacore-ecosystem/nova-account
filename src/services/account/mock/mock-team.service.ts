import type { TeamService } from "@/services/account/account.service";
import type {
  Member,
  Page,
  PageQuery,
  Role,
} from "@/services/account/account.types";
import { clone, delay, MockError, nowIso } from "@/services/mock/helpers";
import {
  getDb,
  logAudit,
  mutateDb,
  nextId,
  type MockDb,
} from "@/services/mock/mock-db";
import { PERMISSION_CATALOG } from "@/services/account/mock/seed";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function findMember(db: MockDb, id: string): Member {
  const found = db.members.find(m => m.id === id);
  if (!found) throw new MockError("NotFound", "Member not found");
  return found;
}

function findRole(db: MockDb, id: string): Role {
  const found = db.roles.find(r => r.id === id);
  if (!found) throw new MockError("NotFound", "Role not found");
  return found;
}

function paginate<T>(items: T[], query: PageQuery): Page<T> {
  const start = (query.pageNumber - 1) * query.pageSize;
  return {
    items: clone(items.slice(start, start + query.pageSize)),
    total: items.length,
    pageNumber: query.pageNumber,
    pageSize: query.pageSize,
  };
}

/**
 * Grant rule: only permissions inside the tenant scope that the granter holds.
 * The backend must enforce the same rule; the UI only hides the rest
 */
export function assertGrantable(
  db: MockDb,
  permissions: string[],
  granter: string[]): void {
  const scope = new Set(db.tenant.scope);
  const held = new Set(granter);
  const outside = permissions.filter(p => !scope.has(p) || !held.has(p));
  if (outside.length)
    throw new MockError(
      "OutsideScope",
      `Cannot grant ${outside.join(", ")}: outside the tenant scope or your own permissions`);
}

export const mockTeamService: TeamService = {
  async searchMembers(query) {
    await delay();
    const term = query.search.trim().toLowerCase();
    const matches = getDb().members.filter(m => {
      const matchesTerm =
        !term ||
        m.name.toLowerCase().includes(term) ||
        m.email.toLowerCase().includes(term);
      const matchesStatus = !query.status || m.status === query.status;
      const matchesRole = !query.roleId || m.roleIds.includes(query.roleId);
      return matchesTerm && matchesStatus && matchesRole;
    });
    return paginate(matches, query);
  },

  async getMember(id) {
    await delay(60, 140);
    return clone(findMember(getDb(), id));
  },

  async getMemberStats() {
    await delay(40, 100);
    const members = getDb().members;
    const count = (status: Member["status"]) =>
      members.filter(m => m.status === status).length;
    return {
      total: members.length,
      active: count("Active"),
      pending: count("Pending"),
      invited: count("Invited"),
      disabled: count("Disabled"),
    };
  },

  async invite(request) {
    await delay(150, 300);
    return mutateDb(db => {
      const email = request.email.trim().toLowerCase();
      if (!EMAIL.test(email))
        throw new MockError("EmailInvalid", "Enter a valid email address");
      if (db.members.some(m => m.email === email))
        throw new MockError("EmailTaken", "This email is already in the team");
      const created: Member = {
        id: nextId(db, "usr"),
        name: request.name.trim() || email.split("@")[0]!,
        email,
        status: "Invited",
        roleIds: request.roleIds,
        extraPermissions: [],
        lastSignInAt: null,
        createdAt: nowIso(),
      };
      db.members.push(created);
      logAudit(db, "Member invited", email);
      return clone(created);
    });
  },

  async approve(id) {
    await delay();
    return mutateDb(db => {
      const m = findMember(db, id);
      if (m.status !== "Pending")
        throw new MockError(
          "NotPending",
          "Only pending accounts can be approved");
      m.status = "Active";
      logAudit(db, "Member approved", m.name);
      return clone(m);
    });
  },

  async setDisabled(id, disabled) {
    await delay();
    return mutateDb(db => {
      const m = findMember(db, id);
      if (m.id === "usr-mina")
        throw new MockError(
          "OwnerLocked",
          "The tenant owner cannot be disabled");
      m.status = disabled ? "Disabled" : "Active";
      logAudit(
        db,
disabled ? "Member disabled" : "Member enabled",
m.name);
      return clone(m);
    });
  },

  async resendInvite(id) {
    await delay();
    return mutateDb(db => {
      const m = findMember(db, id);
      if (m.status !== "Invited")
        throw new MockError(
          "NotInvited",
          "Only invited members can get a new invitation");
      logAudit(db, "Invitation resent", m.email);
      return clone(m);
    });
  },

  async changeMemberAccess(id, change, granter) {
    await delay(150, 300);
    return mutateDb(db => {
      const m = findMember(db, id);
      const grantedRolePermissions = db.roles
        .filter(r => change.grantRoleIds.includes(r.id))
        .flatMap(r => r.permissions);
      assertGrantable(
        db,
        [...grantedRolePermissions, ...change.grant],
        granter);
      m.roleIds = [
        ...m.roleIds.filter(r => !change.revokeRoleIds.includes(r)),
        ...change.grantRoleIds.filter(r => !m.roleIds.includes(r)),
      ];
      m.extraPermissions = [
        ...m.extraPermissions.filter(k => !change.revoke.includes(k)),
        ...change.grant.filter(k => !m.extraPermissions.includes(k)),
      ];
      logAudit(db, "Member access changed", m.name);
      return clone(m);
    });
  },

  async remove(id) {
    await delay();
    mutateDb(db => {
      const m = findMember(db, id);
      if (m.id === "usr-mina")
        throw new MockError(
          "OwnerLocked",
          "The tenant owner cannot be removed");
      db.members = db.members.filter(x => x.id !== id);
      logAudit(db, "Member removed", m.name);
    });
  },

  async listRoles() {
    await delay();
    return clone(getDb().roles);
  },

  async searchRoles(query) {
    await delay();
    const db = getDb();
    const term = query.search.trim().toLowerCase();
    const matches = db.roles
      .filter(
        r =>
          !term ||
          r.name.toLowerCase().includes(term) ||
          r.description.toLowerCase().includes(term),
      )
      .map(r => ({
        id: r.id,
        name: r.name,
        description: r.description,
        isSystem: r.isSystem,
        permissionCount: r.permissions.length,
        memberCount: db.members.filter(m => m.roleIds.includes(r.id)).length,
      }));
    return paginate(matches, query);
  },

  async getRole(id) {
    await delay(60, 160);
    return clone(findRole(getDb(), id));
  },

  async saveRoleInfo(request) {
    await delay(150, 300);
    return mutateDb(db => {
      const name = request.name.trim();
      if (!name) throw new MockError("NameRequired", "Give the role a name");

      const isTaken = db.roles.some(
        r => r.id !== request.id && r.name.toLowerCase() === name.toLowerCase(),
      );
      if (isTaken)
        throw new MockError(
          "NameTaken",
          "A role with this name already exists");

      const existing = request.id ? findRole(db, request.id) : null;
      if (existing?.isSystem)
        throw new MockError("SystemRole", "System roles cannot be edited");

      const role = existing ?? {
        id: nextId(db, "role"),
        name,
        description: "",
        permissions: [],
        isSystem: false,
      };
      role.name = name;
      role.description = request.description;
      if (!existing) db.roles.push(role);
      logAudit(
        db,
existing ? "Role updated" : "Role created",
name);
      return clone(role);
    });
  },

  async changeRolePermissions(id, change, granter) {
    await delay(150, 300);
    return mutateDb(db => {
      const role = findRole(db, id);
      if (role.isSystem)
        throw new MockError("SystemRole", "System roles cannot be edited");

      assertGrantable(db, change.grant, granter);
      role.permissions = [
        ...role.permissions.filter(k => !change.revoke.includes(k)),
        ...change.grant.filter(k => !role.permissions.includes(k)),
      ];
      const detail = `+${change.grant.length} / -${change.revoke.length}`;
      logAudit(
        db,
        "Role permissions changed",
        role.name,
        detail);
      return clone(role);
    });
  },

  async deleteRole(id) {
    await delay();
    mutateDb(db => {
      const role = db.roles.find(r => r.id === id);
      if (!role) throw new MockError("NotFound", "Role not found");
      if (role.isSystem)
        throw new MockError("SystemRole", "System roles cannot be deleted");
      if (db.members.some(m => m.roleIds.includes(id)))
        throw new MockError(
          "RoleInUse",
          "Move its members to another role first");
      db.roles = db.roles.filter(r => r.id !== id);
      logAudit(db, "Role deleted", role.name);
    });
  },

  async listPermissions() {
    await delay(40, 100);
    return clone(PERMISSION_CATALOG);
  },
};
