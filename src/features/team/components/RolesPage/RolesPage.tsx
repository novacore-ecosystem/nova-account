"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  PageHeader,
  Pagination,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { useRolePageQuery } from "@/features/team/api/team.queries";
import { useCan } from "@/shared/auth";
import { Permissions } from "@/shared/authorization/permissions";
import { ViewOnlyBadge } from "@/shared/ui";
import { useT } from "@/shared/i18n";

export function RolesPage() {
  const t = useT();
  const canManage = useCan()(Permissions.Role.Manage);
  const [search, setSearch] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const roles = useRolePageQuery({ search, pageNumber, pageSize });
  const page = roles.data;

  return (
    <>
      <PageHeader
        title={t("team.rolesTitle")}
        description={t("team.rolesDescription")}
        actions={
          <div className="flex items-center gap-2">
            {canManage ? null : <ViewOnlyBadge />}
            <Link href="/roles/new" tabIndex={-1}>
              <Button size="sm">
                <Plus className="size-4" /> New role
              </Button>
            </Link>
          </div>
        }
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Input
          aria-label={t("team.searchRoles")}
          placeholder={t("team.searchRolesPlaceholder")}
          className="max-w-xs"
          value={search}
          onChange={event => {
            setSearch(event.target.value);
            setPageNumber(1);
          }}
        />
        <span className="ml-auto text-sm text-muted-foreground">
          {page ? t("team.rolesCount", { count: page.total }) : ""}
        </span>
      </div>

      {roles.isLoading ? <LoadingState /> : null}
      {roles.isError ? (
        <ErrorState onRetry={() => void roles.refetch()} />
      ) : null}
      {page && page.items.length === 0 ? (
        <EmptyState
          title={t("team.noRoles")}
          description={t("team.tryOtherSearch")}
        />
      ) : null}

      {page && page.items.length > 0 ? (
        <div className="space-y-3">
          <div className="overflow-x-auto rounded-lg border border-border bg-card">
            <table className="w-full min-w-[40rem] text-sm">
              <thead className="border-b border-border text-left text-xs text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium">{t("team.colRole")}</th>
                  <th className="hidden px-3 py-2 font-medium md:table-cell">
                    {t("team.colDescription")}
                  </th>
                  <th className="px-3 py-2 text-right font-medium">
                    {t("team.colPermissions")}
                  </th>
                  <th className="px-3 py-2 text-right font-medium">
                    {t("team.colMembers")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {page.items.map(r => (
                  <tr key={r.id} className="hover:bg-accent/40">
                    <td className="px-3 py-2">
                      <Link
                        href={`/roles/${r.id}`}
                        className="flex items-center gap-2 font-medium hover:underline"
                      >
                        {r.name}
                        {r.isSystem ? (
                          <Badge variant="secondary">{t("team.system")}</Badge>
                        ) : null}
                      </Link>
                    </td>
                    <td className="hidden px-3 py-2 text-muted-foreground md:table-cell">
                      {r.description}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {r.permissionCount}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {r.memberCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            pageNumber={page.pageNumber}
            pageSize={page.pageSize}
            totalRows={page.total}
            onPaginationChange={state => {
              setPageNumber(state.pageSize === pageSize ? state.pageNumber : 1);
              setPageSize(state.pageSize);
            }}
          />
        </div>
      ) : null}
    </>
  );
}
