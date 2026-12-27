"use client";

import { useEffect, useMemo, useState } from "react";

import type { InvitationLink } from "../../accept-invitation-page.types";
import { authService } from "@/features/auth/api/auth.service";
import { createTenantDirectoryService } from "@/features/auth/api/tenant-directory.service";
import {
  createAcceptInvitationSchema,
  type AcceptInvitationFormValues,
} from "@/features/auth/auth.schema";
import { useAppForm } from "@/shared/forms";
import { useT } from "@/shared/i18n";

export function useInvitationForm(
  tenantAppCode: string | null,
  invitation: InvitationLink) {
  const t = useT();
  const { tenantCode, email, code, hasAccount } = invitation;
  const schema = useMemo(
    () => createAcceptInvitationSchema(hasAccount),
    [hasAccount]);
  const form = useAppForm(
    schema,
    { defaultValues: { password: "", confirmPassword: "" } });
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [tenantName, setTenantName] = useState(tenantCode);

  const tenantDirectory = useMemo(
    () => tenantAppCode ? createTenantDirectoryService(tenantAppCode) : null,
    [tenantAppCode]);

  useEffect(
    () => {
      if (!tenantDirectory || !tenantCode) return;

      // The code stays on screen when the name cannot be read
      tenantDirectory
        .searchTenants(tenantCode)
        .then(tenants => {
          const tenant = tenants.find(item => item.id === tenantCode);
          if (tenant) setTenantName(tenant.name);
        })
        .catch(() => undefined);
    },
    [tenantDirectory, tenantCode]);

  const resolveClientKey = async () => {
    if (!tenantDirectory || !tenantCode) return undefined;

    return await tenantDirectory.resolveClientKey?.(
      { id: tenantCode, name: tenantCode, clientKey: "" });
  };

  const submit = async ({ password }: AcceptInvitationFormValues) => {
    setPending(true);
    setError(null);
    try {
      const clientKey = await resolveClientKey();
      await authService.acceptInvitation(
        { email, code, password },
        clientKey);
      setIsDone(true);
    } catch {
      setError(t("invitation.failed"));
    } finally {
      setPending(false);
    }
  };

  return {
    form,
    submit,
    error,
    pending,
    isDone,
    tenantName,
  };
}
