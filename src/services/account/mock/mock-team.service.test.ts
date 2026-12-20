import { beforeEach, describe, expect, it, vi } from "vitest";

import { mockTeamService as team } from "@/services/account/mock/mock-team.service";
import { TENANT_SCOPE } from "@/services/account/mock/seed";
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

beforeEach(() => resetDb());

describe(
  "permission ceiling",
  () => {
    it(
      "refuses a role holding a permission outside the tenant scope",
      async () => {
        const code = await rejects(
          team.saveRole(
            {
              id: null,
              name: "Order clerk",
              description: "",
              permissions: ["oms-order:view"],
            },
            TENANT_SCOPE),
        );
        expect(code).toBe("OutsideScope");
      });

    it(
      "refuses a grant the granter does not hold",
      async () => {
        const code = await rejects(
          team.saveRole(
            {
              id: null,
              name: "Security lead",
              description: "",
              permissions: ["account-security:manage"],
            },
            ["account-role:manage"]),
        );
        expect(code).toBe("OutsideScope");
      });

    it(
      "allows a grant inside both the scope and the granter",
      async () => {
        const role = await team.saveRole(
          {
            id: null,
            name: "Team lead",
            description: "",
            permissions: ["account-user:view"],
          },
          ["account-user:view", "account-role:manage"]);
        expect(role.permissions).toEqual(["account-user:view"]);
      });

    it(
      "applies the same check to extra permissions on a member",
      async () => {
        const code = await rejects(
          team.setMemberAccess(
            "usr-kai",
            [],
            ["oms-stock:manage"],
            TENANT_SCOPE),
        );
        expect(code).toBe("OutsideScope");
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
  });
