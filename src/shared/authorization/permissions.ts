/** Permission keys of Nova Account (service:resource:action, the backend follows this contract) */
export const Permissions = {
  Account: {
    View: "account-service:accounts:view",
    Invite: "account-service:accounts:invite",
    Approve: "account-service:accounts:approve",
    Update: "account-service:accounts:update",
    AssignRole: "account-service:accounts:assign-role",
  },
  User: { Delete: "account-service:users:delete" },
  Role: {
    View: "account-service:roles:view",
    Create: "account-service:roles:create",
    Update: "account-service:roles:update",
    Delete: "account-service:roles:delete",
    AssignPermission: "account-service:roles:assign-permission",
  },
  Tenant: { View: "account-service:tenants:view" },
  Security: { View: "account-service:security:manage" },
  Audit: { View: "account-service:audit:view" },
  ApiKey: { View: "account-service:api-keys:manage" },
} as const;

export const ALL_PERMISSIONS: string[] = [
  ...Object.values(Permissions.Account),
  Permissions.User.Delete,
  ...Object.values(Permissions.Role),
  Permissions.Tenant.View,
  Permissions.Security.View,
  Permissions.Audit.View,
  Permissions.ApiKey.View,
];
