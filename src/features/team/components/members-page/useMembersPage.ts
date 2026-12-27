"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  useApproveMutation,
  useDisableMutation,
  useMembersQuery,
  useMemberStatsQuery,
  useRemoveMemberMutation,
  useResendMutation,
  useRolesQuery,
} from "@/features/team/api/team.queries";
import type { Member, MemberStatus } from "@/services/account/account.types";
import { useCan } from "@/shared/auth";
import { Permissions } from "@/shared/authorization/permissions";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";
import { useT } from "@/shared/i18n";

export function useMembersPage() {
  const t = useT();
  const router = useRouter();
  const toast = useToast();
  const can = useCan();
  const canInvite = can(Permissions.Account.Invite);
  const canApprove = can(Permissions.Account.Approve);
  const canDisable = can(Permissions.Account.Update);
  const canRemove = can(Permissions.User.Delete);
  const canManage = canInvite || canApprove || canDisable || canRemove;
  const roles = useRolesQuery().data ?? [];
  const stats = useMemberStatsQuery().data;
  const approve = useApproveMutation();
  const disable = useDisableMutation();
  const resend = useResendMutation();
  const remove = useRemoveMemberMutation();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<MemberStatus | "">("");
  const [roleId, setRoleId] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [inviting, setInviting] = useState(false);
  const [viewing, setViewing] = useState<Member | null>(null);
  const [removing, setRemoving] = useState<Member | null>(null);
  const members = useMembersQuery({
    search,
    status,
    roleId,
    pageNumber,
    pageSize,
  });
  const page = members.data;

  const filter = (apply: () => void) => {
    apply();
    setPageNumber(1);
  };

  const run = async (action: () => Promise<unknown>, done: string) => {
    try {
      await action();
      toast.success(done);
    } catch (error) {
      toast.error(t("team.error"), errorMessage(error));
    }
  };

  const roleName = (id: string) => roles.find(r => r.id === id)?.name ?? id;

  return {
    router,
    canManage,
    canInvite,
    canApprove,
    canDisable,
    canRemove,
    roles,
    stats,
    approve,
    disable,
    resend,
    remove,
    search,
    setSearch,
    status,
    setStatus,
    roleId,
    setRoleId,
    setPageNumber,
    pageSize,
    setPageSize,
    inviting,
    setInviting,
    viewing,
    setViewing,
    removing,
    setRemoving,
    members,
    page,
    filter,
    run,
    roleName,
  };
}
