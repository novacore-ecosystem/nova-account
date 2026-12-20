/** Query keys of the whole app; features invalidate by prefix */
export const keys = {
  members: ["members"] as const,
  roles: ["roles"] as const,
  permissions: ["permissions"] as const,
  tenant: ["tenant"] as const,
  security: ["security"] as const,
  audit: ["audit"] as const,
  apiKeys: ["api-keys"] as const,
  origins: ["origins"] as const,
};
