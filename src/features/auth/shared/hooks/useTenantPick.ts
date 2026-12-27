"use client";

import { useMemo, useState } from "react";

import type { TenantOption } from "@novacore-ecosystem/frontend-next-shadcn";
import { createTenantDirectoryService } from "@/features/auth/api/tenant-directory.service";

export function useTenantPick(tenantAppCode: string | null) {
  const [selectedTenant, setSelectedTenant] = useState<TenantOption | null>(null);
  const tenantDirectory = useMemo(
    () => tenantAppCode ? createTenantDirectoryService(tenantAppCode) : null,
    [tenantAppCode]);
  const isTenantMissing = !!tenantDirectory && !selectedTenant?.clientKey;

  return {
    tenantDirectory,
    selectedTenant,
    setSelectedTenant,
    isTenantMissing,
  };
}
