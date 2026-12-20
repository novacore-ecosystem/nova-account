"use client";

import { Suspense, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Eye, Pencil } from "lucide-react";
import {
  Badge,
  Button,
  ErrorState,
  LoadingState,
  PageHeader,
  RelativeTime,
  StatCard,
  StatCardRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
  useMemberAccessMutation,
  useMemberQuery,
  usePermissionsQuery,
  useRolesQuery,
} from "@/features/team/api/team.queries";
import { MemberAccessSummary } from "@/features/team/components/MembersPage/MemberAccessSummary";
import { MemberRolesEditor } from "@/features/team/components/MembersPage/MemberRolesEditor";
import { PermissionEditor } from "@/features/team/components/PermissionEditor";
import { useTenantQuery } from "@/features/tenant/api/tenant.queries";
import { useCan, useSessionUser } from "@/shared/auth";
import { Permissions } from "@/shared/authorization/permissions";
import { useToast } from "@/shared/toast";
import { ViewOnlyBadge } from "@/shared/ui";
import { useT } from "@/shared/i18n";

function MemberDetail({ id }: { id: string }) {
  const t = useT();
  const toast = useToast();
  const user = useSessionUser();
  const canManage = useCan()(Permissions.User.Manage);
  const editing = useSearchParams().get("mode") === "edit";
  const member = useMemberQuery(id);
  const rolesData = useRolesQuery().data;
  const roles = useMemo(() => rolesData ?? [], [rolesData]);
  const catalog = usePermissionsQuery().data ?? [];
  const tenant = useTenantQuery().data;
  const save = useMemberAccessMutation();

  const scope = useMemo(() => new Set(tenant?.scope ?? []), [tenant]);
  const held = useMemo(() => new Set(user.permissions), [user.permissions]);

  const data = member.data;
  const inherited = useMemo(
    () => {
      const map: Record<string, string> = {};
      for (const role of roles.filter(r => data?.roleIds.includes(r.id)))
        for (const key of role.permissions) map[key] ??= role.name;
      return map;
    },
    [roles, data?.roleIds]);

  if (member.isLoading) return <LoadingState />;
  if (member.isError || !data)
    return <ErrorState onRetry={() => void member.refetch()} />;

  const effective = new Set([
    ...Object.keys(inherited),
    ...data.extraPermissions,
  ]);
  const apply = async (
    change: Parameters<typeof save.mutateAsync>[0]["change"],
    done: string) => {
    await save.mutateAsync({ id, change, granter: user.permissions });
    toast.success(done);
  };

  return (
    <>
      <Link
        href="/members"
        className="mb-2 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> All members
      </Link>
      <PageHeader
        title={data.name}
        description={data.email}
        actions={
          <div className="flex items-center gap-2">
            {canManage ? null : <ViewOnlyBadge />}
            <Badge variant="secondary">{data.status}</Badge>
            {editing ? (
              <Link href={`/members/${id}`}>
                <Button size="sm" variant="outline">
                  <Eye className="size-4" /> View
                </Button>
              </Link>
            ) : (
              <Link href={`/members/${id}?mode=edit`}>
                <Button size="sm">
                  <Pencil className="size-4" /> Edit access
                </Button>
              </Link>
            )}
          </div>
        }
      />

      <Tabs
        defaultValue={editing ? "access" : "overview"}
        key={String(editing)}
      >
        <TabsList>
          <TabsTrigger value="overview">{t("team.tabOverview")}</TabsTrigger>
          <TabsTrigger value="access">{t("team.tabAccess")}</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-3 space-y-4">
          <StatCardRow>
            <StatCard label={t("team.colRoles")} value={data.roleIds.length} />
            <StatCard
              label={t("team.directPermissions")}
              value={data.extraPermissions.length}
            />
            <StatCard
              label={t("team.effectivePermissions")}
              value={effective.size}
            />
          </StatCardRow>
          <dl className="grid max-w-xl grid-cols-2 gap-4 rounded-lg border border-border bg-card p-4 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Last sign-in</dt>
              <dd>
                {data.lastSignInAt ? (
                  <RelativeTime date={data.lastSignInAt} />
                ) : (
                  "Never"
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Joined</dt>
              <dd>
                <RelativeTime date={data.createdAt} />
              </dd>
            </div>
          </dl>
        </TabsContent>

        <TabsContent value="access" className="mt-3 space-y-6">
          {editing ? (
            <>
              <section className="space-y-2">
                <h3 className="text-sm font-semibold">Roles</h3>
                <MemberRolesEditor
                  member={data}
                  roles={roles}
                  held={held}
                  readOnly={!canManage}
                  onSave={(grantRoleIds, revokeRoleIds) =>
                    apply(
                      { grantRoleIds, revokeRoleIds, grant: [], revoke: [] },
                      t("team.rolesUpdated"))
                  }
                />
              </section>
              <section className="space-y-2">
                <h3 className="text-sm font-semibold">Direct permissions</h3>
                <p className="text-xs text-muted-foreground">
                  {t("team.directHint")}
                </p>
                <PermissionEditor
                  catalog={catalog}
                  baseline={data.extraPermissions}
                  inherited={inherited}
                  scope={scope}
                  held={held}
                  readOnly={!canManage}
                  readOnlyReason={t("team.needsTeam")}
                  onSave={(_app, change) =>
                    apply(
                      {
                        grantRoleIds: [],
                        revokeRoleIds: [],
                        grant: change.grant,
                        revoke: change.revoke,
                      },
                      t("team.directUpdated"))
                  }
                />
              </section>
            </>
          ) : (
            <MemberAccessSummary member={data} />
          )}
        </TabsContent>
      </Tabs>
    </>
  );
}

export function MemberDetailPage({ id }: { id: string }) {
  const t = useT();
  return (
    <Suspense fallback={<LoadingState />}>
      <MemberDetail id={id} />
    </Suspense>
  );
}
