"use client";

import { useEffect, useState } from "react";

import {
  useSaveSecurityMutation,
  useSecurityQuery,
} from "@/features/tenant/api/tenant.queries";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";
import { useT } from "@/shared/i18n";

export function useSecurityPage() {
  const t = useT();
  const toast = useToast();
  const query = useSecurityQuery();
  const save = useSaveSecurityMutation();
  const [length, setLength] = useState("");
  const [hours, setHours] = useState("");
  const [mfa, setMfa] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!query.data) return;
    setLength(String(query.data.minPasswordLength));
    setHours(String(query.data.sessionHours));
    setMfa(query.data.requireMfa);
  }, [query.data]);

  const submit = async () => {
    setError("");
    try {
      await save.mutateAsync({
        minPasswordLength: Number(length),
        sessionHours: Number(hours),
        requireMfa: mfa,
      });
      toast.success(t("tenant.securitySaved"));
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return {
    query,
    save,
    length,
    setLength,
    hours,
    setHours,
    mfa,
    setMfa,
    error,
    submit,
  };
}
