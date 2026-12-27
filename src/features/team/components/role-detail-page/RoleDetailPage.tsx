"use client";

import Link from "next/link";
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

import { PermissionEditor } from "@/features/team/shared/components/permission-editor";
import { GuardedButton, ViewOnlyBadge } from "@/shared/ui";
import { useT } from "@/shared/i18n";
import { useRoleDetailPage } from "./useRoleDetailPage";

export function RoleDetailPage(props: { id: string }) {
  const t = useT();
  const { id } = props;
  const {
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
  } = useRoleDetailPage(props);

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
                allowed={canDelete && !isSystem}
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
              readOnly={!canAssign || isSystem}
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
