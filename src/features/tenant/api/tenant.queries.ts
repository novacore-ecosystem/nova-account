"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {
  SecuritySettings,
  UpgradeRequest,
} from "@/services/account/account.types";
import { getServices } from "@/services/registry";
import { keys } from "@/shared/lib/query/keys";

const tenant = () => getServices().tenant;

export function useTenantQuery() {
  return useQuery({
    queryKey: keys.tenant,
    queryFn: () => tenant().getTenant(),
  });
}

export function useSecurityQuery() {
  return useQuery({
    queryKey: keys.security,
    queryFn: () => tenant().getSecurity(),
  });
}

export function useAuditQuery() {
  return useQuery({
    queryKey: keys.audit,
    queryFn: () => tenant().listAudit(),
  });
}

export function useApiKeysQuery() {
  return useQuery({
    queryKey: keys.apiKeys,
    queryFn: () => tenant().listApiKeys(),
  });
}

export function useOriginsQuery() {
  return useQuery({
    queryKey: keys.origins,
    queryFn: () => tenant().listOrigins(),
  });
}

function useInvalidate(...list: (readonly string[])[]) {
  const client = useQueryClient();
  return () => {
    for (const key of [...list, keys.audit])
      void client.invalidateQueries({ queryKey: key });
  };
}

export function useUpgradeMutation() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (request: UpgradeRequest) => tenant().requestUpgrade(request),
    onSuccess: invalidate,
  });
}

export function useSaveSecurityMutation() {
  const invalidate = useInvalidate(keys.security);
  return useMutation({
    mutationFn: (settings: SecuritySettings) => tenant().saveSecurity(settings),
    onSuccess: invalidate,
  });
}

export function useCreateKeyMutation() {
  const invalidate = useInvalidate(keys.apiKeys);
  return useMutation({
    mutationFn: (name: string) => tenant().createApiKey(name),
    onSuccess: invalidate,
  });
}

export function useRevokeKeyMutation() {
  const invalidate = useInvalidate(keys.apiKeys);
  return useMutation({
    mutationFn: (id: string) => tenant().revokeApiKey(id),
    onSuccess: invalidate,
  });
}

export function useAddOriginMutation() {
  const invalidate = useInvalidate(keys.origins);
  return useMutation({
    mutationFn: (origin: string) => tenant().addOrigin(origin),
    onSuccess: invalidate,
  });
}

export function useRemoveOriginMutation() {
  const invalidate = useInvalidate(keys.origins);
  return useMutation({
    mutationFn: (id: string) => tenant().removeOrigin(id),
    onSuccess: invalidate,
  });
}
