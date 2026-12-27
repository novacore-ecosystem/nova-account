"use client";

import { useState } from "react";

import { authService } from "@/features/auth/api/auth.service";
import {
  acceptInvitationSchema,
  type AcceptInvitationFormValues,
} from "@/features/auth/auth.schema";
import { useTenantPick } from "@/features/auth/shared";
import { useAppForm } from "@/shared/forms";
import { useT } from "@/shared/i18n";

export function useAcceptInvitationPage(tenantAppCode: string | null) {
  const t = useT();
  const form = useAppForm(
    acceptInvitationSchema,
    {
      defaultValues: { email: "", code: "", password: "", confirmPassword: "" },
    });
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const {
    tenantDirectory,
    selectedTenant,
    setSelectedTenant,
    isTenantMissing,
  } = useTenantPick(tenantAppCode);

  const submit = async (values: AcceptInvitationFormValues) => {
    if (isTenantMissing) {
      setError(t("login.tenantRequired"));
      return;
    }

    setPending(true);
    setError(null);
    try {
      await authService.acceptInvitation(values, selectedTenant?.clientKey);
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
    tenantDirectory,
    selectedTenant,
    setSelectedTenant,
  };
}
