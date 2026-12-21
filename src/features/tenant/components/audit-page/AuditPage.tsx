"use client";

import { useMemo, useState } from "react";
import {
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  PageHeader,
  RelativeTime,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { useAuditQuery } from "@/features/tenant/api/tenant.queries";
import { useT } from "@/shared/i18n";

export function AuditPage() {
  const t = useT();
  const query = useAuditQuery();
  const [search, setSearch] = useState("");
  const rows = useMemo(
    () => {
      const term = search.trim().toLowerCase();
      return (query.data ?? []).filter(
        e =>
          !term ||
        `${e.actor} ${e.action} ${e.target} ${e.detail}`
          .toLowerCase()
          .includes(term),
      );
    },
    [query.data, search]);

  return (
    <>
      <PageHeader
        title={t("tenant.auditTitle")}
        description={t("tenant.auditDescription")}
      />
      <Input
        aria-label={t("tenant.searchAudit")}
        placeholder={t("tenant.searchLog")}
        className="mb-4 max-w-xs"
        value={search}
        onChange={e => setSearch(e.target.value)}
      />
      {query.isLoading ? <LoadingState /> : null}
      {query.isError ? (
        <ErrorState onRetry={() => void query.refetch()} />
      ) : null}
      {query.data && rows.length === 0 ? (
        <EmptyState title={t("tenant.noEvents")} />
      ) : null}
      {rows.length > 0 ? (
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full min-w-[36rem] text-sm">
            <thead className="border-b border-border text-left text-xs text-muted-foreground">
              <tr>
                <th className="px-3 py-2 font-medium">{t("tenant.colWhen")}</th>
                <th className="px-3 py-2 font-medium">{t("tenant.colWho")}</th>
                <th className="px-3 py-2 font-medium">
                  {t("tenant.colAction")}
                </th>
                <th className="px-3 py-2 font-medium">
                  {t("tenant.colTarget")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map(e => (
                <tr key={e.id}>
                  <td className="px-3 py-2 text-muted-foreground">
                    <RelativeTime date={e.at} />
                  </td>
                  <td className="px-3 py-2">{e.actor}</td>
                  <td className="px-3 py-2 font-medium">{e.action}</td>
                  <td className="px-3 py-2">
                    {e.target}
                    {e.detail ? (
                      <span className="block text-xs text-muted-foreground">
                        {e.detail}
                      </span>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </>
  );
}
