/** Permission keys of Nova Account (proposed, the backend follows this contract) */
export const Permissions = {
  User: { View: "account-user:view", Manage: "account-user:manage" },
  Role: { View: "account-role:view", Manage: "account-role:manage" },
  Tenant: { View: "account-tenant:view" },
  Security: { View: "account-security:manage" },
  Audit: { View: "account-audit:view" },
  ApiKey: { View: "account-apikey:manage" },
} as const;

export const ALL_PERMISSIONS: string[] = [
  Permissions.User.View,
  Permissions.User.Manage,
  Permissions.Role.View,
  Permissions.Role.Manage,
  Permissions.Tenant.View,
  Permissions.Security.View,
  Permissions.Audit.View,
  Permissions.ApiKey.View,
];
