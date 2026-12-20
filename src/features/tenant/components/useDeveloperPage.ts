"use client";

import { useState } from "react";

import {
  useAddOriginMutation,
  useApiKeysQuery,
  useCreateKeyMutation,
  useOriginsQuery,
  useRemoveOriginMutation,
  useRevokeKeyMutation,
} from "@/features/tenant/api/tenant.queries";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";
import { useT } from "@/shared/i18n";

export function useDeveloperPage() {
  const t = useT();
  const toast = useToast();
  const keys = useApiKeysQuery().data ?? [];
  const origins = useOriginsQuery().data ?? [];
  const create = useCreateKeyMutation();
  const revoke = useRevokeKeyMutation();
  const addOrigin = useAddOriginMutation();
  const removeOrigin = useRemoveOriginMutation();
  const [name, setName] = useState("");
  const [origin, setOrigin] = useState("");
  const [secret, setSecret] = useState("");

  const run = async (action: () => Promise<unknown>, done: string) => {
    try {
      await action();
      toast.success(done);
    } catch (e) {
      toast.error(t("tenant.error"), errorMessage(e));
    }
  };

  return {
    toast,
    keys,
    origins,
    create,
    revoke,
    addOrigin,
    removeOrigin,
    name,
    setName,
    origin,
    setOrigin,
    secret,
    setSecret,
    run,
  };
}
