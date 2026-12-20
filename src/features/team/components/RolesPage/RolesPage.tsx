"use client";

import { useEffect, useMemo, useState } from "react";
import { Lock, Plus, Trash2 } from "lucide-react";
import {
  Badge,
  Button,
  Checkbox,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  PageHeader,
  Textarea,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
  useDeleteRoleMutation,
  usePermissionsQuery,
  useRolesQuery,
  useSaveRoleMutation,
} from "@/features/team/api/team.queries";
import { useTenantQuery } from "@/features/tenant/api/tenant.queries";
import type { Role } from "@/services/account/account.types";
import { useCan, useSessionUser } from "@/shared/auth";
import { Permissions } from "@/shared/authorization/permissions";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";

const APP_LABEL: Record<string, string> = {
  account: "Account",
  wcm: "Website content",
  cs: "Customer support",
  "ai-studio": "AI Studio",
  oms: "Orders and stock",
};

const NEW_ROLE: Role = {
  id: "",
  name: "",
  description: "",
  permissions: [],
  isSystem: false,
};

export function RolesPage() {
  const toast = useToast();
  const user = useSessionUser();
  const canManage = useCan()(Permissions.Role.Manage);
  const roles = useRolesQuery();
  const catalog = usePermissionsQuery().data ?? [];
  const tenant = useTenantQuery().data;
  const save = useSaveRoleMutation();
  const remove = useDeleteRoleMutation();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Role>(NEW_ROLE);
  const [error, setError] = useState("");

  const list = roles.data ?? [];
  const selected = list.find(r => r.id === selectedId) ?? null;
  const creating = selectedId === "";

  useEffect(
    () => {
      if (selectedId === null && list[0]) setSelectedId(list[0].id);
    },
    [selectedId, list]);

  useEffect(
    () => {
      setDraft(selected ?? NEW_ROLE);
      setError("");
    },
    [selected, creating]);

  const scope = useMemo(() => new Set(tenant?.scope ?? []), [tenant]);
  const held = useMemo(() => new Set(user.permissions), [user.permissions]);

  const groups = useMemo(
    () => {
      const map = new Map<string, typeof catalog>();
      for (const p of catalog) map.set(p.app, [...(map.get(p.app) ?? []), p]);
      return [...map.entries()];
    },
    [catalog]);

  const toggle = (key: string) =>
    setDraft(d => ({
      ...d,
      permissions: d.permissions.includes(key)
        ? d.permissions.filter(k => k !== key)
        : [...d.permissions, key],
    }));

  const readOnly = !canManage || (selected?.isSystem ?? false);
  const dirty =
    JSON.stringify(draft) !== JSON.stringify(creating ? NEW_ROLE : selected);

  const submit = async () => {
    setError("");
    try {
      const saved = await save.mutateAsync({
        request: {
          id: creating ? null : draft.id,
          name: draft.name,
          description: draft.description,
          permissions: draft.permissions,
        },
        granter: user.permissions,
      });
      toast.success(`Saved ${saved.name}`);
      setSelectedId(saved.id);
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const reasonFor = (key: string): string | null => {
    if (!scope.has(key)) return "Not in your plan";
    if (!held.has(key)) return "You do not hold it";
    return null;
  };

  return (
    <>
      <PageHeader
        title="Roles & permissions"
        description="A role is a set of permissions. You can only grant permissions that your plan includes and that you hold yourself."
        actions={
          <Button
            size="sm"
            disabled={!canManage}
            onClick={() => setSelectedId("")}
          >
            <Plus className="size-4" /> New role
          </Button>
        }
      />
      {roles.isLoading ? <LoadingState /> : null}
      {roles.isError ? (
        <ErrorState onRetry={() => void roles.refetch()} />
      ) : null}

      {roles.data ? (
        <div className="grid gap-4 lg:grid-cols-[16rem_1fr]">
          <ul className="space-y-1.5">
            {list.map(r => (
              <li key={r.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(r.id)}
                  className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm ${
                    selectedId === r.id
                      ? "border-primary bg-primary/10"
                      : "border-border bg-card hover:bg-accent/40"
                  }`}
                >
                  <span className="min-w-0 flex-1 truncate font-medium">
                    {r.name}
                  </span>
                  {r.isSystem ? (
                    <Badge variant="secondary">System</Badge>
                  ) : null}
                </button>
              </li>
            ))}
            {creating ? (
              <li className="rounded-lg border border-primary bg-primary/10 px-3 py-2 text-sm">
                New role
              </li>
            ) : null}
          </ul>

          <section className="min-w-0 space-y-4">
            {selectedId === null ? (
              <EmptyState title="Select a role" />
            ) : (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="space-y-1 text-sm">
                    <span className="font-medium">Name</span>
                    <Input
                      value={draft.name}
                      disabled={readOnly}
                      onChange={e =>
                        setDraft(d => ({ ...d, name: e.target.value }))
                      }
                    />
                  </label>
                  <label className="space-y-1 text-sm">
                    <span className="font-medium">Description</span>
                    <Textarea
                      rows={1}
                      value={draft.description}
                      disabled={readOnly}
                      onChange={e =>
                        setDraft(d => ({ ...d, description: e.target.value }))
                      }
                    />
                  </label>
                </div>

                {groups.map(([app, items]) => (
                  <fieldset
                    key={app}
                    className="rounded-lg border border-border bg-card p-3"
                  >
                    <legend className="px-1 text-sm font-semibold">
                      {APP_LABEL[app] ?? app}
                    </legend>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {items.map(p => {
                        const reason = reasonFor(p.key);
                        const checked = draft.permissions.includes(p.key);
                        const blocked = reason !== null && !checked;
                        return (
                          <label
                            key={p.key}
                            className={`flex items-start gap-2 text-sm ${blocked ? "opacity-50" : ""}`}
                          >
                            <Checkbox
                              checked={checked}
                              disabled={readOnly || blocked}
                              onCheckedChange={() => toggle(p.key)}
                            />
                            <span>
                              <span className="font-medium">{p.label}</span>
                              <span className="block text-xs text-muted-foreground">
                                {reason ? (
                                  <span className="inline-flex items-center gap-1">
                                    <Lock className="size-3" /> {reason}
                                  </span>
                                ) : (
                                  p.description
                                )}
                              </span>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                ))}

                {error ? (
                  <p className="text-sm text-destructive">{error}</p>
                ) : null}
                {selected?.isSystem ? (
                  <p className="text-sm text-muted-foreground">
                    System roles cannot be edited.
                  </p>
                ) : null}

                {!readOnly ? (
                  <div className="flex items-center gap-2 border-t border-border pt-3">
                    <Button
                      onClick={submit}
                      disabled={!dirty || save.isPending}
                    >
                      {save.isPending ? "Saving..." : "Save role"}
                    </Button>
                    {!creating ? (
                      <Button
                        variant="outline"
                        onClick={async () => {
                          try {
                            await remove.mutateAsync(draft.id);
                            toast.success("Role deleted");
                            setSelectedId(null);
                          } catch (e) {
                            setError(errorMessage(e));
                          }
                        }}
                      >
                        <Trash2 className="size-4" /> Delete
                      </Button>
                    ) : null}
                  </div>
                ) : null}
              </>
            )}
          </section>
        </div>
      ) : null}
    </>
  );
}
