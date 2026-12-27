"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import {
  useDeleteRoleMutation,
  usePermissionsQuery,
  useRolePermissionsMutation,
  useRoleQuery,
  useSaveRoleInfoMutation,
} from "@/features/team/api/team.queries";
import { useTenantQuery } from "@/features/tenant/api/tenant.queries";
import { useCan, useSessionUser } from "@/shared/auth";
import { Permissions } from "@/shared/authorization/permissions";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";
import { useT } from "@/shared/i18n";

export function useRoleDetailPage({ id }: { id: string }) {
  const t = useT();
  const creating = id === "new";
  const router = useRouter();
  const toast = useToast();
  const user = useSessionUser();
  const can = useCan();
  const canSave = can(creating
    ? Permissions.Role.Create
    : Permissions.Role.Update);
  const canDelete = can(Permissions.Role.Delete);
  const canAssign = can(Permissions.Role.AssignPermission);
  const canManage = canSave || canDelete || canAssign;
  const role = useRoleQuery(id, !creating);
  const catalog = usePermissionsQuery().data ?? [];
  const tenant = useTenantQuery().data;
  const saveInfo = useSaveRoleInfoMutation();
  const savePermissions = useRolePermissionsMutation();
  const remove = useDeleteRoleMutation();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setName(role.data?.name ?? "");
    setDescription(role.data?.description ?? "");
  }, [role.data?.name, role.data?.description]);

  const scope = useMemo(() => new Set(tenant?.scope ?? []), [tenant]);
  const held = useMemo(() => new Set(user.permissions), [user.permissions]);

  const isSystem = role.data?.isSystem ?? false;
  const readOnly = !canSave || isSystem;
  const readOnlyReason = isSystem
    ? t("team.systemNotEditable")
    : t("team.needsRoles");
  const infoDirty =
    creating ||
    name !== role.data?.name ||
    description !== role.data?.description;

  const submitInfo = async () => {
    setError("");
    try {
      const saved = await saveInfo.mutateAsync({
        id: creating ? null : id,
        name,
        description,
      });
      toast.success(creating ? `Created ${saved.name}` : `Saved ${saved.name}`);
      if (creating) router.replace(`/roles/${saved.id}`);
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const deleteRole = async () => {
    try {
      await remove.mutateAsync(id);
      toast.success(t("team.roleDeleted"));
      router.replace("/roles");
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return {
    creating,
    toast,
    user,
    canManage,
    role,
    catalog,
    saveInfo,
    savePermissions,
    name,
    setName,
    description,
    setDescription,
    error,
    scope,
    held,
    isSystem,
    readOnly,
    canDelete,
    canAssign,
    readOnlyReason,
    infoDirty,
    submitInfo,
    deleteRole,
  };
}
