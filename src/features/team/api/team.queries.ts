"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {
  InviteRequest,
  SaveRoleRequest,
} from "@/services/account/account.types";
import { getServices } from "@/services/registry";
import { keys } from "@/shared/lib/query/keys";

const team = () => getServices().team;

export function useMembersQuery() {
  return useQuery({
    queryKey: keys.members,
    queryFn: () => team().listMembers(),
  });
}

export function useRolesQuery() {
  return useQuery({ queryKey: keys.roles, queryFn: () => team().listRoles() });
}

export function usePermissionsQuery() {
  return useQuery({
    queryKey: keys.permissions,
    queryFn: () => team().listPermissions(),
    staleTime: 5 * 60_000,
  });
}

function useTeamInvalidation() {
  const client = useQueryClient();
  return () => {
    for (const key of [keys.members, keys.roles, keys.audit])
      void client.invalidateQueries({ queryKey: key });
  };
}

export function useInviteMutation() {
  const invalidate = useTeamInvalidation();
  return useMutation({
    mutationFn: (request: InviteRequest) => team().invite(request),
    onSuccess: invalidate,
  });
}

export function useApproveMutation() {
  const invalidate = useTeamInvalidation();
  return useMutation({
    mutationFn: (id: string) => team().approve(id),
    onSuccess: invalidate,
  });
}

export function useDisableMutation() {
  const invalidate = useTeamInvalidation();
  return useMutation({
    mutationFn: (v: { id: string; disabled: boolean }) =>
      team().setDisabled(v.id, v.disabled),
    onSuccess: invalidate,
  });
}

export function useResendMutation() {
  const invalidate = useTeamInvalidation();
  return useMutation({
    mutationFn: (id: string) => team().resendInvite(id),
    onSuccess: invalidate,
  });
}

export function useMemberAccessMutation() {
  const invalidate = useTeamInvalidation();
  return useMutation({
    mutationFn: (v: {
      id: string;
      roleIds: string[];
      extraPermissions: string[];
      granter: string[];
    }) =>
      team().setMemberAccess(
        v.id,
        v.roleIds,
        v.extraPermissions,
        v.granter),
    onSuccess: invalidate,
  });
}

export function useRemoveMemberMutation() {
  const invalidate = useTeamInvalidation();
  return useMutation({
    mutationFn: (id: string) => team().remove(id),
    onSuccess: invalidate,
  });
}

export function useSaveRoleMutation() {
  const invalidate = useTeamInvalidation();
  return useMutation({
    mutationFn: (v: { request: SaveRoleRequest; granter: string[] }) =>
      team().saveRole(v.request, v.granter),
    onSuccess: invalidate,
  });
}

export function useDeleteRoleMutation() {
  const invalidate = useTeamInvalidation();
  return useMutation({
    mutationFn: (id: string) => team().deleteRole(id),
    onSuccess: invalidate,
  });
}
