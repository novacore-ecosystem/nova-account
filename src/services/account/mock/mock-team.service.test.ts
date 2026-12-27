import { beforeEach, describe, expect, it, vi } from "vitest";

import { mockTeamService as team } from "./mock-team.service";
import { TENANT_SCOPE } from "./seed";
import { resetDb } from "@/services/mock/mock-db";

vi.mock(
  "@/services/mock/helpers",
  async importOriginal => ({
    ...(await importOriginal<typeof import("@/services/mock/helpers")>()),
    delay: () => Promise.resolve(),
  }));

async function rejects(promise: Promise<unknown>) {
  return promise.then(
    () => null,
    (error: { code?: string }) => error.code ?? "error");
}

const noAccess = {
  grantRoleIds: [],
  revokeRoleIds: [],
  grant: [],
  revoke: [],
};

beforeEach(() => resetDb());

describe(
  "permission ceiling",
  () => {
    it(
      "refuses a grant outside the tenant scope",
      async () => {
        const role = await team.saveRoleInfo({
          id: null,
          name: "Order clerk",
          description: "",
        });
        const code = await rejects(
          team.changeRolePermissions(
            role.id,
            { grant: ["oms-order:view"], revoke: [] },
            TENANT_SCOPE),
        );
        expect(code).toBe("OutsideScope");
      });

    it(
      "refuses a grant the granter does not hold",
      async () => {
        const role = await team.saveRoleInfo({
          id: null,
          name: "Security lead",
          description: "",
        });
        const code = await rejects(
          team.changeRolePermissions(
            role.id,
            { grant: ["account-service:security:manage"], revoke: [] },
            ["account-service:roles:update"]),
        );
        expect(code).toBe("OutsideScope");
      });

    it(
      "applies only the grant and revoke it is given",
      async () => {
        const role = await team.saveRoleInfo({
          id: null,
          name: "Team lead",
          description: "",
        });
        const granter = ["account-service:accounts:view", "account-service:roles:view"];
        await team.changeRolePermissions(
          role.id,
          { grant: ["account-service:accounts:view", "account-service:roles:view"], revoke: [] },
          granter);
        const changed = await team.changeRolePermissions(
          role.id,
          { grant: [], revoke: ["account-service:roles:view"] },
          granter);
        expect(changed.permissions).toEqual(["account-service:accounts:view"]);
      });

    it(
      "applies the same check to direct permissions of a member",
      async () => {
        const code = await rejects(
          team.changeMemberAccess(
            "usr-kai",
            { ...noAccess, grant: ["oms-stock:manage"] },
            TENANT_SCOPE),
        );
        expect(code).toBe("OutsideScope");
      });

    it(
      "keeps system roles read only",
      async () => {
        const code = await rejects(
          team.changeRolePermissions(
            "role-owner",
            { grant: [], revoke: ["account-service:accounts:view"] },
            TENANT_SCOPE),
        );
        expect(code).toBe("SystemRole");
      });
  });

describe(
  "members",
  () => {
    it(
      "keeps the owner from being removed",
      async () => {
        expect(await rejects(team.remove("usr-mina"))).toBe("OwnerLocked");
      });

    it(
      "approves only pending accounts",
      async () => {
        expect(await rejects(team.approve("usr-kai"))).toBe("NotPending");
        const approved = await team.approve("usr-zed");
        expect(approved.status).toBe("Active");
      });

    it(
      "pages the result and reports the total",
      async () => {
        const first = await team.searchMembers({
          search: "",
          status: "",
          roleId: "",
          pageNumber: 1,
          pageSize: 10,
        });
        const stats = await team.getMemberStats();
        expect(first.items).toHaveLength(10);
        expect(first.total).toBe(stats.total);
        expect(stats.total).toBeGreaterThan(30);
      });

    it(
      "filters by status and role",
      async () => {
        const result = await team.searchMembers({
          search: "",
          status: "Disabled",
          roleId: "",
          pageNumber: 1,
          pageSize: 100,
        });
        expect(result.items.every(m => m.status === "Disabled")).toBe(true);
      });

    it(
      "changes roles by grant and revoke",
      async () => {
        const changed = await team.changeMemberAccess(
          "usr-kai",
          {
            ...noAccess,
            grantRoleIds: ["role-viewer"],
            revokeRoleIds: ["role-editor"],
          },
          TENANT_SCOPE);
        expect(changed.roleIds).toEqual(["role-viewer"]);
      });
  });

describe(
  "roles",
  () => {
    it(
      "lists counts without the permission keys",
      async () => {
        const page = await team.searchRoles({
          search: "",
          pageNumber: 1,
          pageSize: 5,
        });
        expect(page.items[0]).not.toHaveProperty("permissions");
        expect(page.items[0]?.permissionCount).toBeGreaterThan(0);
      });
  });
