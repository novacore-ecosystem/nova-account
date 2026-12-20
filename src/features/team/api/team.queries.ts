"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import type {
  AccessChange,
  InviteRequest,
  MemberQuery,
  PageQuery,
  PermissionChange,
  SaveRoleInfoRequest,
} from "@/services/account/account.types";
import { getServices } from "@/services/registry";
import { keys } from "@/shared/lib/query/keys";

const team = () => getServices().team;

export function useMembersQuery(query: MemberQuery) {
  return useQuery({
    queryKey: [...keys.members, "page", query],
    queryFn: () => team().searchMembers(query),
    placeholderData: keepPreviousData,
  });
}

export function useMemberQuery(id: string) {
  return useQuery({
    queryKey: [...keys.members, "one", id],
    queryFn: () => team().getMember(id),
  });
}

export function useMemberStatsQuery() {
  return useQuery({
    queryKey: [...keys.members, "stats"],
    queryFn: () => team().getMemberStats(),
  });
}

export function useRolesQuery() {
  return useQuery({ queryKey: keys.roles, queryFn: () => team().listRoles() });
}

export function useRolePageQuery(query: PageQuery) {
  return useQuery({
    queryKey: [...keys.roles, "page", query],
    queryFn: () => team().searchRoles(query),
    placeholderData: keepPreviousData,
  });
}

/** Loads the permission keys of one role; pass `enabled` false until needed */
export function useRoleQuery(id: string, enabled = true) {
  return useQuery({
    queryKey: [...keys.roles, "one", id],
    queryFn: () => team().getRole(id),
    enabled: enabled && id !== "",
  });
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
    mutationFn: (v: { id: string; change: AccessChange; granter: string[] }) =>
      team().changeMemberAccess(v.id, v.change, v.granter),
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

export function useSaveRoleInfoMutation() {
  const invalidate = useTeamInvalidation();
  return useMutation({
    mutationFn: (request: SaveRoleInfoRequest) => team().saveRoleInfo(request),
    onSuccess: invalidate,
  });
}

export function useRolePermissionsMutation() {
  const invalidate = useTeamInvalidation();
  return useMutation({
    mutationFn: (v: {
      id: string;
      change: PermissionChange;
      granter: string[];
    }) => team().changeRolePermissions(v.id, v.change, v.granter),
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
