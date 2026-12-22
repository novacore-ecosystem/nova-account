/** Permission keys of Nova Account (service:resource:action, the backend follows this contract) */
export const Permissions = {
  User: { View: "account-service:users:view", Manage: "account-service:users:manage" },
  Role: { View: "account-service:roles:view", Manage: "account-service:roles:manage" },
  Tenant: { View: "account-service:tenants:view" },
  Security: { View: "account-service:security:manage" },
  Audit: { View: "account-service:audit:view" },
  ApiKey: { View: "account-service:api-keys:manage" },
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
