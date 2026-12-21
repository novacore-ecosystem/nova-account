"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Trash2 } from "lucide-react";
import {
  Badge,
  ErrorState,
  Input,
  LoadingState,
  PageHeader,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
  useDeleteRoleMutation,
  usePermissionsQuery,
  useRolePermissionsMutation,
  useRoleQuery,
  useSaveRoleInfoMutation,
} from "@/features/team/api/team.queries";
import { PermissionEditor } from "@/features/team/shared/components/permission-editor";
import { useTenantQuery } from "@/features/tenant/api/tenant.queries";
import { useCan, useSessionUser } from "@/shared/auth";
import { Permissions } from "@/shared/authorization/permissions";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";
import { GuardedButton, ViewOnlyBadge } from "@/shared/ui";
import { useT } from "@/shared/i18n";

export function RoleDetailPage({ id }: { id: string }) {
  const t = useT();
  const creating = id === "new";
  const router = useRouter();
  const toast = useToast();
  const user = useSessionUser();
  const canManage = useCan()(Permissions.Role.Manage);
  const role = useRoleQuery(id, !creating);
  const catalog = usePermissionsQuery().data ?? [];
  const tenant = useTenantQuery().data;
  const saveInfo = useSaveRoleInfoMutation();
  const savePermissions = useRolePermissionsMutation();
  const remove = useDeleteRoleMutation();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  useEffect(
    () => {
      setName(role.data?.name ?? "");
      setDescription(role.data?.description ?? "");
    },
    [role.data?.name, role.data?.description]);

  const scope = useMemo(() => new Set(tenant?.scope ?? []), [tenant]);
  const held = useMemo(() => new Set(user.permissions), [user.permissions]);

  const isSystem = role.data?.isSystem ?? false;
  const readOnly = !canManage || isSystem;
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

  if (!creating && role.isLoading) return <LoadingState />;
  if (!creating && role.isError)
    return <ErrorState onRetry={() => void role.refetch()} />;

  return (
    <>
      <Link
        href="/roles"
        className="mb-2 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> All roles
      </Link>
      <PageHeader
        title={creating ? t("team.newRole") : (role.data?.name ?? "Role")}
        description={creating ? t("team.nameFirst") : role.data?.description}
        actions={
          <div className="flex items-center gap-2">
            {isSystem ? (
              <Badge variant="secondary">{t("team.systemRole")}</Badge>
            ) : null}
            {canManage ? null : <ViewOnlyBadge />}
          </div>
        }
      />

      <Tabs defaultValue="info">
        <TabsList>
          <TabsTrigger value="info">{t("team.tabInfo")}</TabsTrigger>
          <TabsTrigger value="permissions" disabled={creating}>
            Permissions
            {role.data ? (
              <span className="ml-1.5 text-xs text-muted-foreground">
                {role.data.permissions.length}
              </span>
            ) : null}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="info" className="mt-3 max-w-xl space-y-4">
          <label className="block space-y-1 text-sm">
            <span className="font-medium">{t("team.roleName")}</span>
            <Input
              value={name}
              disabled={readOnly}
              onChange={event => setName(event.target.value)}
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Description</span>
            <Textarea
              rows={3}
              value={description}
              disabled={readOnly}
              onChange={event => setDescription(event.target.value)}
            />
          </label>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <div className="flex items-center gap-2 border-t border-border pt-3">
            <GuardedButton
              allowed={!readOnly}
              reason={readOnlyReason}
              disabled={!infoDirty || saveInfo.isPending}
              onClick={() => void submitInfo()}
            >
              {saveInfo.isPending
                ? "Saving..."
                : creating
                  ? t("team.createRole")
                  : t("team.saveInfo")}
            </GuardedButton>
            {creating ? null : (
              <GuardedButton
                variant="outline"
                allowed={!readOnly}
                reason={readOnlyReason}
                onClick={() => void deleteRole()}
              >
                <Trash2 className="size-4" /> Delete
              </GuardedButton>
            )}
          </div>
        </TabsContent>

        <TabsContent value="permissions" className="mt-3">
          {role.data ? (
            <PermissionEditor
              catalog={catalog}
              baseline={role.data.permissions}
              scope={scope}
              held={held}
              readOnly={readOnly}
              readOnlyReason={readOnlyReason}
              onSave={async (app, change) => {
                await savePermissions.mutateAsync({
                  id,
                  change,
                  granter: user.permissions,
                });
                toast.success(t("team.permissionsSaved", { app }));
              }}
            />
          ) : null}
        </TabsContent>
      </Tabs>
    </>
  );
}
