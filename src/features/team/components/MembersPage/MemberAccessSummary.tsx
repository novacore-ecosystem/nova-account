"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { Badge, LoadingState } from "@novacore-ecosystem/frontend-next-shadcn";

import {
  usePermissionsQuery,
  useRolesQuery,
  useRoleQuery,
} from "@/features/team/api/team.queries";
import type {
  Member,
  PermissionDefinition,
} from "@/services/account/account.types";
import { useT } from "@/shared/i18n";

function PermissionChips({
  keys,
  catalog,
}: {
  keys: string[];
  catalog: PermissionDefinition[];
}) {
  const t = useT();

  if (keys.length === 0)
    return <p className="text-sm text-muted-foreground">{t("team.none")}</p>;

  return (
    <div className="flex flex-wrap gap-1.5">
      {keys.map(key => {
        const def = catalog.find(p => p.key === key);
        return (
          <Badge key={key} variant="secondary" title={key}>
            {def ? `${def.module}: ${def.label}` : key}
          </Badge>
        );
      })}
    </div>
  );
}

/** Permissions of a role load only when the row is opened */
function RoleRow({
  roleId,
  name,
  count,
  catalog,
}: {
  roleId: string;
  name: string;
  count: number;
  catalog: PermissionDefinition[];
}) {
  const [open, setOpen] = useState(false);
  const role = useRoleQuery(roleId, open);
  return (
    <li className="rounded-md border border-border">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(value => !value)}
        className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-accent/40"
      >
        <ChevronRight
          className={`size-4 shrink-0 transition-transform ${open ? "rotate-90" : ""}`}
        />
        <span className="min-w-0 flex-1 truncate font-medium">{name}</span>
        <Badge variant="secondary">{count} permissions</Badge>
      </button>
      {open ? (
        <div className="border-t border-border p-3">
          {role.isLoading ? <LoadingState /> : null}
          {role.data ? (
            <PermissionChips keys={role.data.permissions} catalog={catalog} />
          ) : null}
        </div>
      ) : null}
    </li>
  );
}

/** Read view of what a member can do: direct permissions and roles */
export function MemberAccessSummary({ member }: { member: Member }) {
  const t = useT();
  const catalog = usePermissionsQuery().data ?? [];
  const roles = useRolesQuery().data ?? [];
  const assigned = roles.filter(r => member.roleIds.includes(r.id));

  return (
    <div className="space-y-5">
      <section className="space-y-2">
        <h3 className="text-sm font-semibold">
          Direct permissions ({member.extraPermissions.length})
        </h3>
        <PermissionChips keys={member.extraPermissions} catalog={catalog} />
      </section>
      <section className="space-y-2">
        <h3 className="text-sm font-semibold">Roles ({assigned.length})</h3>
        {assigned.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("team.noRole")}</p>
        ) : (
          <ul className="space-y-1.5">
            {assigned.map(r => (
              <RoleRow
                key={r.id}
                roleId={r.id}
                name={r.name}
                count={r.permissions.length}
                catalog={catalog}
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
