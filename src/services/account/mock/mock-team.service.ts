import type { TeamService } from "@/services/account/account.service";
import type { Member } from "@/services/account/account.types";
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
  async listMembers() {
    await delay();
    return clone(getDb().members);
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

  async setMemberAccess(id, roleIds, extraPermissions, granter) {
    await delay(150, 300);
    return mutateDb(db => {
      const m = findMember(db, id);
      const rolePermissions = db.roles
        .filter(r => roleIds.includes(r.id))
        .flatMap(r => r.permissions);
      assertGrantable(
        db,
        [...rolePermissions, ...extraPermissions],
        granter);
      m.roleIds = roleIds;
      m.extraPermissions = extraPermissions;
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

  async saveRole(request, granter) {
    await delay(150, 300);
    return mutateDb(db => {
      const name = request.name.trim();
      if (!name) throw new MockError("NameRequired", "Give the role a name");
      if (
        db.roles.some(
          r =>
            r.id !== request.id && r.name.toLowerCase() === name.toLowerCase(),
        )
      )
        throw new MockError(
          "NameTaken",
          "A role with this name already exists");
      assertGrantable(db, request.permissions, granter);
      const existing = request.id
        ? db.roles.find(r => r.id === request.id)
        : undefined;
      if (request.id && !existing)
        throw new MockError("NotFound", "Role not found");
      const role = existing ?? {
        id: nextId(db, "role"),
        name,
        description: "",
        permissions: [],
        isSystem: false,
      };
      role.name = name;
      role.description = request.description;
      role.permissions = request.permissions;
      if (!existing) db.roles.push(role);
      logAudit(
        db,
existing ? "Role updated" : "Role created",
name);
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
