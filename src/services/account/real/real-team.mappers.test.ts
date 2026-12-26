import { describe, expect, it } from "vitest";

import {
  applyChange,
  toPermissionDefinition,
  toRoleCode,
} from "./real-team.mappers";

describe("toPermissionDefinition", () => {
  it("derives app, module and label from the key", () => {
    const result = toPermissionDefinition({
      key: "account-service:dead-letters:view",
      groupCode: "dead-letter",
      status: "Active",
    });

    expect(result.app).toBe("account");
    expect(result.module).toBe("Dead letters");
    expect(result.label).toBe("View dead letters");
  });

  it("falls back to the account app for an unknown service", () => {
    const result = toPermissionDefinition({
      key: "other:things:manage",
      groupCode: "g",
      status: "Active",
    });

    expect(result.app).toBe("account");
  });
});

describe("toRoleCode", () => {
  it("lowercases, strips accents and joins words with hyphens", () => {
    expect(toRoleCode("  Quản Lý Kho  ")).toBe("quan-ly-kho");
  });
});

describe("applyChange", () => {
  it("removes revoked keys and appends new ones once", () => {
    const result = applyChange(["a", "b"], {
      grant: ["b", "c"],
      revoke: ["a"],
    });

    expect(result).toEqual(["b", "c"]);
  });
});
